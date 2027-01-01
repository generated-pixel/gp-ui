import {
  Component,
  ChangeDetectionStrategy,
  ViewEncapsulation,
  input,
  model,
  output,
  signal,
  computed,
  inject,
  effect
} from '@angular/core';
import { GpBase } from '../../../base/gp-base';
import { GpPlatformService } from '../../../services/platform.service';

export type GpCatMood = 'walk' | 'sit' | 'nap' | 'zoomies' | 'purr' | 'pounce';

export interface GpCatRainbowParticle {
  id: number;
  color: string;
  dx: number;
  dy: number;
  rot: number;
  kind: 'beam' | 'sparkle' | 'heart';
}

const PRIDE_COLORS = [
  '#e40303', // Red
  '#ff8c00', // Orange
  '#ffed00', // Yellow
  '#008026', // Green
  '#004dff', // Blue
  '#750787', // Violet
  '#5bcefa', // Trans Blue
  '#f5a9b8'  // Trans Pink
];

const DEFAULT_CAT_QUIPS = [
  'Gemma purrs! 🏳️‍🌈♥',
  'Mrrrow! Gemma approves! 🌈',
  'If Gemma fits, Gemma sits.',
  '*Gemma knocks your dialog off the table*',
  'Soft pixels, warm purrs. 🏳️‍⚧️',
  'Pawsitively fabulous! ✨',
  '3am rainbow zoomies initiated 💨',
  'Built by Generated Pixel 🌈'
];

const KONAMI_SEQUENCE = [
  'ArrowUp',
  'ArrowUp',
  'ArrowDown',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'ArrowLeft',
  'ArrowRight',
  'b',
  'a'
];

/**
 * Playful `<gp-easter-egg>` roaming pixel-cat companion for `@generatedpixel/gp-ui`.
 * Activates via `[active]="true"`, Konami code (`↑↑↓↓←→←→BA`), or typing a `[secretWord]` (default: `'meow'`).
 * Walks, naps, gets zoomies, chases the cursor, purrs when petted, and drops playful quips.
 */
@Component({
  selector: 'gp-easter-egg',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './easter-egg.html',
  styleUrl: './easter-egg.scss',
  host: {
    '(document:keydown)': 'onDocumentKeydown($event)',
    '(document:mousemove)': 'onDocumentMousemove($event)'
  }
})
export class GpEasterEgg extends GpBase {
  private readonly platform = inject(GpPlatformService);

  /** Whether the cat is currently visible and roaming */
  public active = model<boolean>(false);

  /** Optional custom sprite image URL (defaults to built-in crisp pixel-art tuxedo cat SVG) */
  public spriteSrc = input<string>('');

  /** Secret typed word that summons/toggles the cat (case-insensitive). Default: `'meow'`. */
  public secretWord = input<string>('meow');

  /** Enable Konami code (`↑↑↓↓←→←→BA`) activation. Default: `true`. */
  public konamiCode = input<boolean>(true);

  /** Allow the cat to playfully chase the user's cursor. Default: `true`. */
  public chaseCursor = input<boolean>(true);

  /** Custom quips shown in speech bubbles when petted or doing cat things */
  public quips = input<string[]>(DEFAULT_CAT_QUIPS);

  /** Sprite size in pixels. Default: `64`. */
  public catSize = input<number>(64);

  /** Emitted when the cat is petted */
  public petted = output<number>();

  /** Emitted when the cat's mood/activity changes */
  public moodChanged = output<GpCatMood>();

  public readonly mood = signal<GpCatMood>('sit');
  public readonly x = signal<number>(120);
  public readonly facing = signal<'left' | 'right'>('right');
  public readonly purrCount = signal<number>(0);
  public readonly bubbleText = signal<string>('');
  public readonly hearts = signal<number[]>([]);
  public readonly rainbows = signal<GpCatRainbowParticle[]>([]);

  protected readonly isMoving = computed(() => this.mood() === 'walk' || this.mood() === 'zoomies' || this.mood() === 'pounce');

  private keyBuffer: string[] = [];
  private typedBuffer = '';
  private targetX = 320;
  private cursorX: number | null = null;
  private behaviorTimer: ReturnType<typeof setInterval> | null = null;
  private moveTimer: ReturnType<typeof setInterval> | null = null;
  private bubbleTimer: ReturnType<typeof setTimeout> | null = null;
  private heartSeq = 0;

  constructor() {
    super();
    effect(() => {
      if (this.active()) {
        this.startCatLife();
      } else {
        this.stopCatLife();
      }
    });
  }

  public override onDestroy(): void {
    this.stopCatLife();
  }

  /** Summon Gemma immediately */
  public summon(quip = 'Mrrrow! Gemma has arrived 🐾'): void {
    this.active.set(true);
    this.showBubble(quip);
  }

  /** Dismiss the cat */
  public dismiss(): void {
    this.active.set(false);
  }

  /** Pet Gemma: keeps her still, increments purr count, shoots Pride rainbows + hearts, and shows a quip */
  public pet(event?: Event): void {
    event?.stopPropagation();
    const next = this.purrCount() + 1;
    this.purrCount.set(next);
    this.targetX = this.x();
    this.setMood('purr');

    // Reset behavior timer so Gemma stays still while being petted
    if (this.behaviorTimer && this.platform.isBrowser) {
      clearInterval(this.behaviorTimer);
      this.behaviorTimer = setInterval(() => {
        this.doCatThing();
      }, 4500);
    }

    const list = this.quips().length > 0 ? this.quips() : DEFAULT_CAT_QUIPS;
    const msg = list[(next - 1) % list.length];
    this.showBubble(msg);

    const id = ++this.heartSeq;
    this.hearts.update((h) => [...h.slice(-5), id]);
    setTimeout(() => {
      this.hearts.update((h) => h.filter((item) => item !== id));
    }, 900);

    this.shootRainbows();
    this.petted.emit(next);
  }

  /** Shoots a Pride + Trans spectrum rainbow burst from the cat */
  public shootRainbows(): void {
    const batch: GpCatRainbowParticle[] = PRIDE_COLORS.map((color, idx) => {
      const spread = -155 + (idx / (PRIDE_COLORS.length - 1)) * 130;
      const rad = (spread * Math.PI) / 180;
      const dist = 54 + (idx % 3) * 18;
      return {
        id: ++this.heartSeq,
        color,
        dx: Math.round(Math.cos(rad) * dist),
        dy: Math.round(Math.sin(rad) * dist) - 18,
        rot: Math.round(spread + 90),
        kind: idx % 3 === 0 ? 'beam' : idx % 3 === 1 ? 'sparkle' : 'heart'
      };
    });

    const ids = new Set(batch.map((p) => p.id));
    this.rainbows.update((prev) => [...prev.slice(-16), ...batch]);
    setTimeout(() => {
      this.rainbows.update((prev) => prev.filter((p) => !ids.has(p.id)));
    }, 950);
  }

  /** Trigger a random cat activity immediately */
  public doCatThing(): void {
    const win = this.platform.window;
    const maxW = Math.max(240, (win?.innerWidth ?? 1024) - this.catSize() - 24);
    const reducedMotion = this.platform.prefersReducedMotion();

    if (reducedMotion) {
      const calmMoods: GpCatMood[] = ['sit', 'nap', 'purr'];
      const pick = calmMoods[Math.floor(Math.random() * calmMoods.length)];
      this.setMood(pick);
      if (pick === 'nap') {
        this.showBubble('Zzz...');
      }
      return;
    }

    const roll = Math.random();
    if (roll < 0.35) {
      this.targetX = 24 + Math.random() * (maxW - 24);
      this.setMood('walk');
    } else if (roll < 0.55) {
      this.setMood('sit');
    } else if (roll < 0.72) {
      this.setMood('nap');
      this.showBubble('Zzz...');
    } else if (roll < 0.88 && this.chaseCursor() && this.cursorX !== null) {
      this.targetX = Math.max(24, Math.min(maxW, this.cursorX - this.catSize() / 2));
      this.setMood('pounce');
      this.showBubble('👀 *stalks cursor*');
    } else {
      this.targetX = this.x() > maxW / 2 ? 24 : maxW;
      this.setMood('zoomies');
      this.showBubble('ZOOMIES!! 💨');
    }
  }

  protected onDocumentKeydown(event: KeyboardEvent): void {
    if (!this.platform.isBrowser) {
      return;
    }
    const target = event.target as HTMLElement | null;
    if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
      return;
    }

    if (this.konamiCode()) {
      this.keyBuffer.push(event.key.length === 1 ? event.key.toLowerCase() : event.key);
      if (this.keyBuffer.length > KONAMI_SEQUENCE.length) {
        this.keyBuffer.shift();
      }
      if (
        this.keyBuffer.length === KONAMI_SEQUENCE.length &&
        KONAMI_SEQUENCE.every((k, i) => this.keyBuffer[i] === k)
      ) {
        this.keyBuffer = [];
        if (this.active()) {
          this.dismiss();
        } else {
          this.summon('Konami Cat unlocked! 🐾');
        }
        return;
      }
    }

    const secret = this.secretWord().trim().toLowerCase();
    if (secret && event.key.length === 1 && /^[a-z0-9]$/i.test(event.key)) {
      this.typedBuffer = (this.typedBuffer + event.key.toLowerCase()).slice(-secret.length);
      if (this.typedBuffer === secret) {
        this.typedBuffer = '';
        if (this.active()) {
          this.pet();
        } else {
          this.summon();
        }
      }
    }
  }

  protected onDocumentMousemove(event: MouseEvent): void {
    if (this.active() && this.chaseCursor()) {
      this.cursorX = event.clientX;
    }
  }

  private setMood(next: GpCatMood): void {
    if (this.mood() !== next) {
      this.mood.set(next);
      this.moodChanged.emit(next);
    }
  }

  private showBubble(text: string): void {
    this.bubbleText.set(text);
    if (this.bubbleTimer) {
      clearTimeout(this.bubbleTimer);
    }
    this.bubbleTimer = setTimeout(() => {
      this.bubbleText.set('');
      this.bubbleTimer = null;
    }, 3200);
  }

  private startCatLife(): void {
    if (!this.platform.isBrowser || this.behaviorTimer) {
      return;
    }

    this.behaviorTimer = setInterval(() => {
      this.doCatThing();
    }, 4500);

    this.moveTimer = setInterval(() => {
      const m = this.mood();
      if (m !== 'walk' && m !== 'zoomies' && m !== 'pounce') {
        return;
      }
      const current = this.x();
      const diff = this.targetX - current;
      const speed = m === 'zoomies' ? 14 : m === 'pounce' ? 9 : 4;

      if (Math.abs(diff) <= speed) {
        this.x.set(this.targetX);
        this.setMood('sit');
        return;
      }

      this.facing.set(diff > 0 ? 'right' : 'left');
      this.x.set(current + Math.sign(diff) * speed);
    }, 40);
  }

  private stopCatLife(): void {
    if (this.behaviorTimer) {
      clearInterval(this.behaviorTimer);
      this.behaviorTimer = null;
    }
    if (this.moveTimer) {
      clearInterval(this.moveTimer);
      this.moveTimer = null;
    }
    if (this.bubbleTimer) {
      clearTimeout(this.bubbleTimer);
      this.bubbleTimer = null;
    }
  }
}
