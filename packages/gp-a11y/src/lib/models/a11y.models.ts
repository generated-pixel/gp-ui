export type GpA11yContrastMode =
  | 'default'
  | 'high-contrast'
  | 'dark-contrast'
  | 'light-contrast'
  | 'monochrome'
  | 'invert';

export type GpA11yColorBlindFilter = 'none' | 'protanopia' | 'deuteranopia' | 'tritanopia';
export type GpA11ySaturation = 'default' | 'low' | 'high';
export type GpA11yCursorMode = 'default' | 'black' | 'white';
export type GpA11yTextAlign = 'default' | 'left' | 'center' | 'right';
export type GpA11yWidgetPosition = 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';

export type GpA11yProfileId =
  | 'seizureSafe'
  | 'visionImpaired'
  | 'adhdFriendly'
  | 'cognitiveDisability'
  | 'keyboardNavigation'
  | 'screenReader';

export interface GpA11yPreferences {
  // Content Adjustments
  fontScale: number; // 0.85 to 2.0 (1 = 100%)
  lineHeightScale: number; // 1.0 to 2.0
  letterSpacing: number; // 0 to 0.15 (em)
  wordSpacing: number; // 0 to 0.25 (em)
  dyslexiaFont: boolean;
  textAlign: GpA11yTextAlign;
  highlightLinks: boolean;
  highlightHeadings: boolean;
  hideImages: boolean;

  // Color & Contrast
  contrastMode: GpA11yContrastMode;
  colorBlindFilter: GpA11yColorBlindFilter;
  saturation: GpA11ySaturation;

  // Orientation & Motor
  pauseAnimations: boolean;
  enhancedFocus: boolean;
  largeCursor: GpA11yCursorMode;
  readingGuide: boolean;
  readingMask: boolean;
  verboseAnnouncements: boolean;
}

export interface GpA11yProfileDefinition {
  id: GpA11yProfileId;
  label: string;
  description: string;
  patch: Partial<GpA11yPreferences>;
}

export interface GpA11yStorageAdapter {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface GpA11yConfig {
  /** LocalStorage key for persisting preferences. Set to `null` to disable persistence. */
  storageKey?: string | null;
  /** Optional custom storage adapter (defaults to `window.localStorage`). */
  storage?: GpA11yStorageAdapter;
  /** Optional URL to the host application's accessibility statement. */
  statementUrl?: string;
  /** Optional accessibility contact email shown in the statement modal. */
  contactEmail?: string;
  /** Optional organization/application name shown in the statement modal. */
  organizationName?: string;
  /** Initial preference overrides merged over defaults before loading saved state. */
  defaults?: Partial<GpA11yPreferences>;
}

export const GP_A11Y_DEFAULT_PREFERENCES: Readonly<GpA11yPreferences> = Object.freeze({
  fontScale: 1,
  lineHeightScale: 1,
  letterSpacing: 0,
  wordSpacing: 0,
  dyslexiaFont: false,
  textAlign: 'default',
  highlightLinks: false,
  highlightHeadings: false,
  hideImages: false,
  contrastMode: 'default',
  colorBlindFilter: 'none',
  saturation: 'default',
  pauseAnimations: false,
  enhancedFocus: false,
  largeCursor: 'default',
  readingGuide: false,
  readingMask: false,
  verboseAnnouncements: false
});

export const GP_A11Y_PROFILES: readonly GpA11yProfileDefinition[] = [
  {
    id: 'seizureSafe',
    label: 'Seizure Safe',
    description: 'Pauses all animations and reduces color saturation to eliminate flashing triggers.',
    patch: {
      pauseAnimations: true,
      saturation: 'low'
    }
  },
  {
    id: 'visionImpaired',
    label: 'Vision Impaired',
    description: 'Enlarges text, enables high contrast, enhances focus rings, and activates a large cursor.',
    patch: {
      fontScale: 1.2,
      contrastMode: 'high-contrast',
      enhancedFocus: true,
      largeCursor: 'black',
      highlightLinks: true
    }
  },
  {
    id: 'adhdFriendly',
    label: 'ADHD Friendly',
    description: 'Reduces distractions with a focused reading mask, reading guide, and paused motion.',
    patch: {
      readingMask: true,
      readingGuide: true,
      pauseAnimations: true,
      saturation: 'low'
    }
  },
  {
    id: 'cognitiveDisability',
    label: 'Cognitive & Dyslexia',
    description: 'Applies dyslexia-friendly typography, generous spacing, and highlights links & headings.',
    patch: {
      dyslexiaFont: true,
      lineHeightScale: 1.5,
      letterSpacing: 0.05,
      wordSpacing: 0.1,
      highlightLinks: true,
      highlightHeadings: true
    }
  },
  {
    id: 'keyboardNavigation',
    label: 'Keyboard Navigation',
    description: 'Maximizes focus indicator visibility and highlights interactive links and headings.',
    patch: {
      enhancedFocus: true,
      highlightLinks: true,
      highlightHeadings: true
    }
  },
  {
    id: 'screenReader',
    label: 'Screen Reader Assist',
    description: 'Enables live ARIA announcements for setting changes and pauses decorative motion.',
    patch: {
      verboseAnnouncements: true,
      pauseAnimations: true,
      enhancedFocus: true
    }
  }
];
