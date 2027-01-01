import {
  Component,
  ChangeDetectionStrategy,
  ViewEncapsulation,
  input,
  output,
  signal,
  inject,
  DestroyRef
} from '@angular/core';
import { GpBase } from '../../../base/gp-base';
import { GpIcon } from '../../../icons/icon';
import { GpClipboardService } from '../../../services/clipboard.service';
import { GpLiveAnnouncerService } from '../../../services/live-announcer.service';

@Component({
  selector: 'gp-copy-button',
  imports: [GpIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `
    <button
      type="button"
      class="gp-copy-btn"
      [class.gp-copy-btn--copied]="copiedState()"
      [class.gp-copy-btn--sm]="size() === 'sm'"
      [class.gp-copy-btn--icon-only]="!label()"
      [disabled]="disabled()"
      [attr.aria-label]="ariaLabel() || (copiedState() ? copiedLabel() : label() || 'Copy to clipboard')"
      (click)="copy()"
    >
      <gp-icon [name]="copiedState() ? 'check' : 'copy'" [size]="size() === 'sm' ? '13px' : '15px'" />
      @if (label()) {
        <span>{{ copiedState() ? copiedLabel() : label() }}</span>
      }
    </button>
  `,
  styleUrl: './copy-button.scss'
})
export class GpCopyButton extends GpBase {
  private readonly clipboard = inject(GpClipboardService);
  private readonly liveAnnouncer = inject(GpLiveAnnouncerService);
  private readonly destroyRef = inject(DestroyRef);
  private resetTimer: ReturnType<typeof setTimeout> | null = null;

  /** Text value to copy to clipboard when clicked. */
  public value = input.required<string>();

  /** Optional button text label (omit for icon-only button). */
  public label = input<string>('');

  /** Feedback label displayed while copied. Default: 'Copied'. */
  public copiedLabel = input<string>('Copied');

  /** Feedback duration in milliseconds. Default: 1800. */
  public duration = input<number>(1800);

  /** Button size preset. */
  public size = input<'sm' | 'md'>('md');

  /** Emitted after text is copied. */
  public copied = output<string>();

  protected copiedState = signal<boolean>(false);

  constructor() {
    super();
    this.destroyRef.onDestroy(() => {
      if (this.resetTimer) {
        clearTimeout(this.resetTimer);
      }
    });
  }

  public async copy(): Promise<void> {
    if (this.disabled()) {
      return;
    }
    const text = this.value();
    await this.clipboard.copy(text);
    this.copiedState.set(true);
    this.liveAnnouncer.announce(this.copiedLabel());
    this.copied.emit(text);

    if (this.resetTimer) {
      clearTimeout(this.resetTimer);
    }
    this.resetTimer = setTimeout(() => {
      this.copiedState.set(false);
    }, this.duration());
  }
}
