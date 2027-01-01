import {
  Injectable,
  InjectionToken,
  Provider,
  computed,
  effect,
  inject,
  signal
} from '@angular/core';
import { DOCUMENT } from '@angular/common';
import {
  GP_A11Y_DEFAULT_PREFERENCES,
  GP_A11Y_PROFILES,
  GpA11yConfig,
  GpA11yPreferences,
  GpA11yProfileId,
  GpA11yStorageAdapter
} from '../models/a11y.models';

export const GP_A11Y_CONFIG = new InjectionToken<GpA11yConfig>('GP_A11Y_CONFIG');

/**
 * Configures `@generatedpixel/gp-a11y` at the application root.
 */
export function provideGpA11y(config: GpA11yConfig = {}): Provider[] {
  return [{ provide: GP_A11Y_CONFIG, useValue: config }];
}

const DEFAULT_STORAGE_KEY = 'gp-a11y-preferences-v1';

/**
 * SSR-safe reactive Angular Signal service managing native token-driven accessibility
 * adjustments without destructive third-party DOM overlays.
 */
@Injectable({ providedIn: 'root' })
export class GpA11yService {
  private readonly doc = inject(DOCUMENT, { optional: true });
  public readonly config = inject(GP_A11Y_CONFIG, { optional: true }) ?? {};

  private readonly baseDefaults: GpA11yPreferences = {
    ...GP_A11Y_DEFAULT_PREFERENCES,
    ...(this.config.defaults ?? {})
  };

  public readonly preferences = signal<GpA11yPreferences>(this.loadInitialPreferences());
  public readonly activeProfile = signal<GpA11yProfileId | null>(null);
  public readonly panelOpen = signal<boolean>(false);
  public readonly lastAnnouncement = signal<string>('');

  /** Count of preferences currently modified from their default values. */
  public readonly activeCount = computed<number>(() => {
    const prefs = this.preferences();
    const defs = this.baseDefaults;
    let count = 0;
    (Object.keys(defs) as (keyof GpA11yPreferences)[]).forEach((key) => {
      if (prefs[key] !== defs[key]) {
        count++;
      }
    });
    return count;
  });

  public readonly hasActiveAdjustments = computed<boolean>(() => this.activeCount() > 0);

  constructor() {
    effect(() => {
      const prefs = this.preferences();
      this.applyToDocument(prefs);
      this.persistPreferences(prefs);
    });
  }

  public openPanel(): void {
    this.panelOpen.set(true);
    this.announce('Accessibility menu opened.');
  }

  public closePanel(): void {
    this.panelOpen.set(false);
    this.announce('Accessibility menu closed.');
  }

  public togglePanel(): void {
    if (this.panelOpen()) {
      this.closePanel();
    } else {
      this.openPanel();
    }
  }

  public update<K extends keyof GpA11yPreferences>(key: K, value: GpA11yPreferences[K], label?: string): void {
    this.activeProfile.set(null);
    this.preferences.update((prev) => ({ ...prev, [key]: value }));
    if (label) {
      this.announce(label);
    }
  }

  public patch(partial: Partial<GpA11yPreferences>, announcement?: string): void {
    this.preferences.update((prev) => ({ ...prev, ...partial }));
    if (announcement) {
      this.announce(announcement);
    }
  }

  public toggleProfile(profileId: GpA11yProfileId): void {
    if (this.activeProfile() === profileId) {
      this.resetAll();
      return;
    }
    const profile = GP_A11Y_PROFILES.find((p) => p.id === profileId);
    if (!profile) {
      return;
    }
    this.activeProfile.set(profileId);
    this.preferences.set({ ...this.baseDefaults, ...profile.patch });
    this.announce(`${profile.label} accessibility profile enabled.`);
  }

  public stepFontScale(delta: number): void {
    const next = Math.round(Math.min(2, Math.max(0.85, this.preferences().fontScale + delta)) * 100) / 100;
    this.update('fontScale', next, `Text size set to ${Math.round(next * 100)} percent.`);
  }

  public stepLineHeight(delta: number): void {
    const next = Math.round(Math.min(2, Math.max(1, this.preferences().lineHeightScale + delta)) * 100) / 100;
    this.update('lineHeightScale', next, `Line height set to ${Math.round(next * 100)} percent.`);
  }

  public stepLetterSpacing(delta: number): void {
    const next = Math.round(Math.min(0.15, Math.max(0, this.preferences().letterSpacing + delta)) * 1000) / 1000;
    this.update('letterSpacing', next, `Letter spacing set to ${next}em.`);
  }

  public stepWordSpacing(delta: number): void {
    const next = Math.round(Math.min(0.25, Math.max(0, this.preferences().wordSpacing + delta)) * 1000) / 1000;
    this.update('wordSpacing', next, `Word spacing set to ${next}em.`);
  }

  public resetAll(): void {
    this.activeProfile.set(null);
    this.preferences.set({ ...this.baseDefaults });
    this.clearPersistedPreferences();
    this.announce('All accessibility settings reset to defaults.');
  }

  public announce(message: string): void {
    this.lastAnnouncement.set(message);
  }

  private getStorage(): GpA11yStorageAdapter | null {
    if (this.config.storageKey === null) {
      return null;
    }
    if (this.config.storage) {
      return this.config.storage;
    }
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
    return null;
  }

  private getStorageKey(): string {
    return this.config.storageKey || DEFAULT_STORAGE_KEY;
  }

  private loadInitialPreferences(): GpA11yPreferences {
    const storage = this.getStorage();
    if (!storage) {
      return { ...this.baseDefaults };
    }
    try {
      const raw = storage.getItem(this.getStorageKey());
      if (!raw) {
        return { ...this.baseDefaults };
      }
      const parsed = JSON.parse(raw) as Partial<GpA11yPreferences>;
      if (!parsed || typeof parsed !== 'object') {
        return { ...this.baseDefaults };
      }
      return { ...this.baseDefaults, ...parsed };
    } catch {
      return { ...this.baseDefaults };
    }
  }

  private persistPreferences(prefs: GpA11yPreferences): void {
    const storage = this.getStorage();
    if (!storage) {
      return;
    }
    try {
      storage.setItem(this.getStorageKey(), JSON.stringify(prefs));
    } catch {
      // Ignore quota / private browsing errors
    }
  }

  private clearPersistedPreferences(): void {
    const storage = this.getStorage();
    if (!storage) {
      return;
    }
    try {
      storage.removeItem(this.getStorageKey());
    } catch {
      // Ignore storage errors
    }
  }

  private applyToDocument(prefs: GpA11yPreferences): void {
    const root = this.doc?.documentElement;
    if (!root) {
      return;
    }

    const setOrRemoveAttr = (name: string, active: boolean, value = 'true'): void => {
      if (active) {
        root.setAttribute(name, value);
      } else {
        root.removeAttribute(name);
      }
    };

    const setOrRemoveVar = (name: string, active: boolean, value: string): void => {
      if (active) {
        root.style.setProperty(name, value);
      } else {
        root.style.removeProperty(name);
      }
    };

    setOrRemoveVar('--gp-a11y-font-scale', prefs.fontScale !== 1, String(prefs.fontScale));
    setOrRemoveAttr('data-gp-a11y-font-scaled', prefs.fontScale !== 1);

    setOrRemoveVar('--gp-a11y-line-height', prefs.lineHeightScale !== 1, String(prefs.lineHeightScale));
    setOrRemoveAttr('data-gp-a11y-line-height', prefs.lineHeightScale !== 1);

    setOrRemoveVar('--gp-a11y-letter-spacing', prefs.letterSpacing > 0, `${prefs.letterSpacing}em`);
    setOrRemoveAttr('data-gp-a11y-letter-spacing', prefs.letterSpacing > 0);

    setOrRemoveVar('--gp-a11y-word-spacing', prefs.wordSpacing > 0, `${prefs.wordSpacing}em`);
    setOrRemoveAttr('data-gp-a11y-word-spacing', prefs.wordSpacing > 0);

    setOrRemoveAttr('data-gp-a11y-dyslexia', prefs.dyslexiaFont);
    setOrRemoveAttr('data-gp-a11y-align', prefs.textAlign !== 'default', prefs.textAlign);
    setOrRemoveAttr('data-gp-a11y-highlight-links', prefs.highlightLinks);
    setOrRemoveAttr('data-gp-a11y-highlight-headings', prefs.highlightHeadings);
    setOrRemoveAttr('data-gp-a11y-hide-images', prefs.hideImages);

    setOrRemoveAttr('data-gp-a11y-contrast', prefs.contrastMode !== 'default', prefs.contrastMode);
    setOrRemoveAttr('data-gp-a11y-colorblind', prefs.colorBlindFilter !== 'none', prefs.colorBlindFilter);
    setOrRemoveAttr('data-gp-a11y-saturation', prefs.saturation !== 'default', prefs.saturation);

    setOrRemoveAttr('data-gp-a11y-pause-motion', prefs.pauseAnimations);
    setOrRemoveAttr('data-gp-a11y-enhanced-focus', prefs.enhancedFocus);
    setOrRemoveAttr('data-gp-a11y-cursor', prefs.largeCursor !== 'default', prefs.largeCursor);
  }
}
