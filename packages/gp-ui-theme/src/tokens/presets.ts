/**
 * Built-in Theme Presets for gp-ui
 * Built by extending the foundational baseTheme with specific palette and aesthetic overrides.
 */
import { GpThemeDefinition } from './types';
import { baseTheme } from './base-theme';
import { extendTheme } from './compiler';
import { defaultPrimitives } from './primitives';

export const defaultTheme: GpThemeDefinition = baseTheme;

export const oceanTheme: GpThemeDefinition = extendTheme({
  id: 'ocean',
  name: 'Ocean (Azure & Cyan)',
  description: 'Vibrant oceanic palette with refreshing cyan and deep azure hues.',
  light: {
    semantic: {
      primaryScale: defaultPrimitives.colors.cyan,
      primary: {
        main: '#0891b2',
        text: '#ffffff',
        hover: '#0e7490',
        active: '#155e75',
        light: '#ecfeff',
        border: '#a5f3fc'
      },
      secondary: {
        main: '#475569',
        text: '#ffffff',
        hover: '#334155',
        active: '#1e293b',
        light: '#f1f5f9'
      },
      contrast: {
        main: '#082f49',
        text: '#ffffff',
        hover: '#0c4a6e'
      },
      surfaces: {
        ground: '#f0f9ff',
        section: '#e0f2fe',
        card: '#ffffff',
        overlay: '#ffffff',
        hover: '#f0fdfa',
        active: '#ccfbf1',
        border: '#bae6fd',
        divider: '#e0f2fe'
      },
      text: {
        primary: '#0c4a6e',
        secondary: '#0369a1',
        muted: '#64748b',
        disabled: '#cbd5e1'
      },
      focus: {
        ring: '0 0 0 3px rgba(6, 182, 212, 0.3)',
        ringDanger: '0 0 0 3px rgba(225, 29, 72, 0.3)'
      },
      mask: {
        bg: 'rgba(8, 47, 73, 0.5)'
      }
    }
  },
  dark: {
    semantic: {
      primaryScale: {
        50: '#083344',
        100: '#164e63',
        200: '#155e75',
        300: '#0e7490',
        400: '#0891b2',
        500: '#06b6d4',
        600: '#22d3ee',
        700: '#67e8f9',
        800: '#a5f3fc',
        900: '#cffafe',
        950: '#ecfeff'
      },
      primary: {
        main: '#22d3ee',
        text: '#083344',
        hover: '#67e8f9',
        active: '#a5f3fc',
        light: 'rgba(6, 182, 212, 0.18)',
        border: 'rgba(6, 182, 212, 0.4)'
      },
      contrast: {
        main: '#f0f9ff',
        text: '#083344',
        hover: '#ffffff'
      },
      surfaces: {
        ground: '#03131e',
        section: '#072235',
        card: '#0b2d46',
        overlay: '#0b2d46',
        hover: '#123e5f',
        active: '#194f78',
        border: '#154569',
        divider: '#154569'
      },
      text: {
        primary: '#f0f9ff',
        secondary: '#7dd3fc',
        muted: '#38bdf8',
        disabled: '#475569'
      },
      focus: {
        ring: '0 0 0 3px rgba(34, 211, 238, 0.35)',
        ringDanger: '0 0 0 3px rgba(251, 113, 133, 0.35)'
      },
      mask: {
        bg: 'rgba(2, 10, 16, 0.8)'
      }
    }
  }
});

export const emeraldTheme: GpThemeDefinition = extendTheme({
  id: 'emerald',
  name: 'Emerald (Forest & Mint)',
  description: 'Natural forest green tones with crisp mint highlights.',
  light: {
    semantic: {
      primaryScale: defaultPrimitives.colors.emerald,
      primary: {
        main: '#059669',
        text: '#ffffff',
        hover: '#047857',
        active: '#065f46',
        light: '#ecfdf5',
        border: '#a7f3d0'
      },
      contrast: {
        main: '#064e3b',
        text: '#ffffff',
        hover: '#065f46'
      },
      surfaces: {
        ground: '#f6fbf8',
        section: '#e6f4ed',
        card: '#ffffff',
        overlay: '#ffffff',
        hover: '#f0fdf4',
        active: '#dcfce7',
        border: '#d1fae5',
        divider: '#e6f4ed'
      },
      text: {
        primary: '#064e3b',
        secondary: '#047857',
        muted: '#6b7280',
        disabled: '#d1d5db'
      },
      focus: {
        ring: '0 0 0 3px rgba(16, 185, 129, 0.28)',
        ringDanger: '0 0 0 3px rgba(220, 38, 38, 0.28)'
      },
      mask: {
        bg: 'rgba(6, 78, 59, 0.45)'
      }
    }
  },
  dark: {
    semantic: {
      primaryScale: {
        50: '#022c22',
        100: '#064e3b',
        200: '#065f46',
        300: '#047857',
        400: '#059669',
        500: '#10b981',
        600: '#34d399',
        700: '#6ee7b7',
        800: '#a7f3d0',
        900: '#d1fae5',
        950: '#ecfdf5'
      },
      primary: {
        main: '#34d399',
        text: '#022c22',
        hover: '#6ee7b7',
        active: '#a7f3d0',
        light: 'rgba(16, 185, 129, 0.18)',
        border: 'rgba(16, 185, 129, 0.4)'
      },
      contrast: {
        main: '#ecfdf5',
        text: '#022c22',
        hover: '#ffffff'
      },
      surfaces: {
        ground: '#021a14',
        section: '#052a21',
        card: '#0b3d30',
        overlay: '#0b3d30',
        hover: '#125443',
        active: '#176954',
        border: '#145948',
        divider: '#145948'
      },
      text: {
        primary: '#ecfdf5',
        secondary: '#a7f3d0',
        muted: '#6ee7b7',
        disabled: '#4b5563'
      },
      focus: {
        ring: '0 0 0 3px rgba(52, 211, 153, 0.35)',
        ringDanger: '0 0 0 3px rgba(248, 113, 113, 0.35)'
      },
      mask: {
        bg: 'rgba(2, 26, 20, 0.8)'
      }
    }
  }
});

export const sunsetTheme: GpThemeDefinition = extendTheme({
  id: 'sunset',
  name: 'Sunset (Amber & Coral)',
  description: 'Warm golden sunset tones with energetic amber & coral accents.',
  light: {
    semantic: {
      primaryScale: defaultPrimitives.colors.amber,
      primary: {
        main: '#d97706',
        text: '#ffffff',
        hover: '#b45309',
        active: '#92400e',
        light: '#fffbeb',
        border: '#fde68a'
      },
      contrast: {
        main: '#451a03',
        text: '#ffffff',
        hover: '#78350f'
      },
      surfaces: {
        ground: '#fffdfa',
        section: '#fef8ee',
        card: '#ffffff',
        overlay: '#ffffff',
        hover: '#fff7ed',
        active: '#ffedd5',
        border: '#fed7aa',
        divider: '#fef8ee'
      },
      text: {
        primary: '#451a03',
        secondary: '#92400e',
        muted: '#a8a29e',
        disabled: '#d6d3d1'
      },
      focus: {
        ring: '0 0 0 3px rgba(245, 158, 11, 0.3)',
        ringDanger: '0 0 0 3px rgba(220, 38, 38, 0.3)'
      },
      mask: {
        bg: 'rgba(69, 26, 3, 0.45)'
      }
    }
  },
  dark: {
    semantic: {
      primaryScale: {
        50: '#451a03',
        100: '#78350f',
        200: '#92400e',
        300: '#b45309',
        400: '#d97706',
        500: '#f59e0b',
        600: '#fbbf24',
        700: '#fcd34d',
        800: '#fde68a',
        900: '#fef3c7',
        950: '#fffbeb'
      },
      primary: {
        main: '#fbbf24',
        text: '#451a03',
        hover: '#fcd34d',
        active: '#fde68a',
        light: 'rgba(245, 158, 11, 0.18)',
        border: 'rgba(245, 158, 11, 0.4)'
      },
      contrast: {
        main: '#fffbeb',
        text: '#451a03',
        hover: '#ffffff'
      },
      surfaces: {
        ground: '#1c0f06',
        section: '#2e170a',
        card: '#3f2212',
        overlay: '#3f2212',
        hover: '#542f1b',
        active: '#6c3c23',
        border: '#5a341e',
        divider: '#5a341e'
      },
      text: {
        primary: '#fffbeb',
        secondary: '#fde68a',
        muted: '#fcd34d',
        disabled: '#78716c'
      },
      focus: {
        ring: '0 0 0 3px rgba(251, 191, 36, 0.35)',
        ringDanger: '0 0 0 3px rgba(248, 113, 113, 0.35)'
      },
      mask: {
        bg: 'rgba(28, 15, 6, 0.8)'
      }
    }
  }
});

export const amethystTheme: GpThemeDefinition = extendTheme({
  id: 'amethyst',
  name: 'Amethyst (Royal Violet)',
  description: 'Sophisticated luxury royal violet & lavender accents.',
  light: {
    semantic: {
      primaryScale: defaultPrimitives.colors.violet,
      primary: {
        main: '#9333ea',
        text: '#ffffff',
        hover: '#7e22ce',
        active: '#6b21a8',
        light: '#faf5ff',
        border: '#e9d5ff'
      },
      contrast: {
        main: '#3b0764',
        text: '#ffffff',
        hover: '#581c87'
      },
      surfaces: {
        ground: '#faf7fd',
        section: '#f3ecfb',
        card: '#ffffff',
        overlay: '#ffffff',
        hover: '#faf5ff',
        active: '#f3e8ff',
        border: '#e9d5ff',
        divider: '#f3ecfb'
      },
      text: {
        primary: '#3b0764',
        secondary: '#7e22ce',
        muted: '#a855f7',
        disabled: '#cbd5e1'
      },
      focus: {
        ring: '0 0 0 3px rgba(168, 85, 247, 0.28)',
        ringDanger: '0 0 0 3px rgba(239, 68, 68, 0.28)'
      },
      mask: {
        bg: 'rgba(59, 7, 100, 0.45)'
      }
    }
  },
  dark: {
    semantic: {
      primaryScale: {
        50: '#3b0764',
        100: '#581c87',
        200: '#6b21a8',
        300: '#7e22ce',
        400: '#9333ea',
        500: '#a855f7',
        600: '#c084fc',
        700: '#d8b4fe',
        800: '#e9d5ff',
        900: '#f3e8ff',
        950: '#faf5ff'
      },
      primary: {
        main: '#c084fc',
        text: '#3b0764',
        hover: '#d8b4fe',
        active: '#e9d5ff',
        light: 'rgba(168, 85, 247, 0.18)',
        border: 'rgba(168, 85, 247, 0.4)'
      },
      contrast: {
        main: '#faf5ff',
        text: '#3b0764',
        hover: '#ffffff'
      },
      surfaces: {
        ground: '#140824',
        section: '#220e3a',
        card: '#2e144f',
        overlay: '#2e144f',
        hover: '#401d6d',
        active: '#53268c',
        border: '#441f73',
        divider: '#441f73'
      },
      text: {
        primary: '#faf5ff',
        secondary: '#e9d5ff',
        muted: '#c084fc',
        disabled: '#64748b'
      },
      focus: {
        ring: '0 0 0 3px rgba(192, 132, 252, 0.35)',
        ringDanger: '0 0 0 3px rgba(248, 113, 113, 0.35)'
      },
      mask: {
        bg: 'rgba(20, 8, 36, 0.8)'
      }
    }
  }
});

export const roseTheme: GpThemeDefinition = extendTheme({
  id: 'rose',
  name: 'Rose (Ruby & Rose)',
  description: 'Modern and energetic pink ruby with refined rose accents.',
  light: {
    semantic: {
      primaryScale: defaultPrimitives.colors.rose,
      primary: {
        main: '#e11d48',
        text: '#ffffff',
        hover: '#be123c',
        active: '#9f1239',
        light: '#fff1f2',
        border: '#fecdd3'
      },
      contrast: {
        main: '#4c0519',
        text: '#ffffff',
        hover: '#881337'
      },
      surfaces: {
        ground: '#fffafa',
        section: '#fef1f3',
        card: '#ffffff',
        overlay: '#ffffff',
        hover: '#fff1f2',
        active: '#ffe4e6',
        border: '#fecdd3',
        divider: '#fef1f3'
      },
      text: {
        primary: '#4c0519',
        secondary: '#9f1239',
        muted: '#f43f5e',
        disabled: '#cbd5e1'
      },
      focus: {
        ring: '0 0 0 3px rgba(244, 63, 94, 0.28)',
        ringDanger: '0 0 0 3px rgba(159, 18, 57, 0.28)'
      },
      mask: {
        bg: 'rgba(76, 5, 25, 0.45)'
      }
    }
  },
  dark: {
    semantic: {
      primaryScale: {
        50: '#4c0519',
        100: '#881337',
        200: '#9f1239',
        300: '#be123c',
        400: '#e11d48',
        500: '#f43f5e',
        600: '#fb7185',
        700: '#fda4af',
        800: '#fecdd3',
        900: '#ffe4e6',
        950: '#fff1f2'
      },
      primary: {
        main: '#fb7185',
        text: '#4c0519',
        hover: '#fda4af',
        active: '#fecdd3',
        light: 'rgba(244, 63, 94, 0.18)',
        border: 'rgba(244, 63, 94, 0.4)'
      },
      contrast: {
        main: '#fff1f2',
        text: '#4c0519',
        hover: '#ffffff'
      },
      surfaces: {
        ground: '#1c050c',
        section: '#2e0915',
        card: '#420f1f',
        overlay: '#420f1f',
        hover: '#58162b',
        active: '#6e1d37',
        border: '#5d192f',
        divider: '#5d192f'
      },
      text: {
        primary: '#fff1f2',
        secondary: '#fecdd3',
        muted: '#fb7185',
        disabled: '#64748b'
      },
      focus: {
        ring: '0 0 0 3px rgba(251, 113, 133, 0.35)',
        ringDanger: '0 0 0 3px rgba(252, 165, 165, 0.35)'
      },
      mask: {
        bg: 'rgba(28, 5, 12, 0.8)'
      }
    }
  }
});

export const nordTheme: GpThemeDefinition = extendTheme({
  id: 'nord',
  name: 'Nord (Arctic & Frost)',
  description: 'Arctic ice tones with cool muted polar slate surfaces.',
  light: {
    semantic: {
      primaryScale: defaultPrimitives.colors.teal,
      primary: {
        main: '#0d9488',
        text: '#ffffff',
        hover: '#0f766e',
        active: '#115e59',
        light: '#f0fdfa',
        border: '#99f6e4'
      },
      contrast: {
        main: '#2e3440',
        text: '#eceff4',
        hover: '#3b4252'
      },
      surfaces: {
        ground: '#eceff4',
        section: '#e5e9f0',
        card: '#ffffff',
        overlay: '#ffffff',
        hover: '#e5e9f0',
        active: '#d8dee9',
        border: '#d8dee9',
        divider: '#e5e9f0'
      },
      text: {
        primary: '#2e3440',
        secondary: '#4c566a',
        muted: '#88c0d0',
        disabled: '#d8dee9'
      },
      focus: {
        ring: '0 0 0 3px rgba(13, 148, 136, 0.28)',
        ringDanger: '0 0 0 3px rgba(191, 97, 106, 0.28)'
      },
      mask: {
        bg: 'rgba(46, 52, 64, 0.45)'
      }
    }
  },
  dark: {
    semantic: {
      primaryScale: {
        50: '#042f2e',
        100: '#134e4a',
        200: '#115e59',
        300: '#0f766e',
        400: '#0d9488',
        500: '#14b8a6',
        600: '#2dd4bf',
        700: '#5eead4',
        800: '#99f6e4',
        900: '#ccfbf1',
        950: '#f0fdfa'
      },
      primary: {
        main: '#88c0d0',
        text: '#2e3440',
        hover: '#81a1c1',
        active: '#8fbcbb',
        light: 'rgba(136, 192, 208, 0.18)',
        border: 'rgba(136, 192, 208, 0.4)'
      },
      contrast: {
        main: '#eceff4',
        text: '#2e3440',
        hover: '#ffffff'
      },
      surfaces: {
        ground: '#242933',
        section: '#2e3440',
        card: '#3b4252',
        overlay: '#3b4252',
        hover: '#434c5e',
        active: '#4c566a',
        border: '#4c566a',
        divider: '#4c566a'
      },
      text: {
        primary: '#eceff4',
        secondary: '#d8dee9',
        muted: '#88c0d0',
        disabled: '#4c566a'
      },
      focus: {
        ring: '0 0 0 3px rgba(136, 192, 208, 0.35)',
        ringDanger: '0 0 0 3px rgba(191, 97, 106, 0.35)'
      },
      mask: {
        bg: 'rgba(36, 41, 51, 0.8)'
      }
    }
  }
});

export const cyberpunkTheme: GpThemeDefinition = extendTheme({
  id: 'cyberpunk',
  name: 'Cyberpunk (Neon Amber & Cyan)',
  description: 'High-contrast tech palette with luminous neon amber and cyan in obsidian space.',
  primitives: {
    typography: {
      fontFamily: {
        sans: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace'
      }
    },
    borderRadius: {
      base: '4px',
      sm: '2px',
      md: '6px',
      lg: '8px'
    }
  },
  light: {
    semantic: {
      primaryScale: defaultPrimitives.colors.cyberpunk,
      primary: {
        main: '#ca8a04',
        text: '#000000',
        hover: '#a16207',
        active: '#854d0e',
        light: '#fef9c3',
        border: '#facc15'
      },
      contrast: {
        main: '#0f172a',
        text: '#facc15',
        hover: '#1e293b'
      },
      surfaces: {
        ground: '#f8fafc',
        section: '#f1f5f9',
        card: '#ffffff',
        overlay: '#ffffff',
        hover: '#fef9c3',
        active: '#fef08a',
        border: '#e2e8f0',
        divider: '#e2e8f0'
      },
      text: {
        primary: '#0f172a',
        secondary: '#475569',
        muted: '#94a3b8',
        disabled: '#cbd5e1'
      },
      focus: {
        ring: '0 0 0 3px rgba(234, 179, 8, 0.4)',
        ringDanger: '0 0 0 3px rgba(244, 63, 94, 0.4)'
      },
      mask: {
        bg: 'rgba(15, 23, 42, 0.5)'
      }
    }
  },
  dark: {
    semantic: {
      primaryScale: {
        50: '#422006',
        100: '#713f12',
        200: '#854d0e',
        300: '#a16207',
        400: '#ca8a04',
        500: '#eab308',
        600: '#facc15',
        700: '#fde047',
        800: '#fef08a',
        900: '#fef9c3',
        950: '#fefce8'
      },
      primary: {
        main: '#facc15',
        text: '#050505',
        hover: '#fde047',
        active: '#fef08a',
        light: 'rgba(250, 204, 21, 0.2)',
        border: 'rgba(250, 204, 21, 0.5)'
      },
      secondary: {
        main: '#00f0ff',
        text: '#050505',
        hover: '#70f7ff',
        active: '#00c8d6',
        light: 'rgba(0, 240, 255, 0.2)'
      },
      contrast: {
        main: '#00f0ff',
        text: '#050505',
        hover: '#ffffff'
      },
      surfaces: {
        ground: '#07070a',
        section: '#0e0e14',
        card: '#151520',
        overlay: '#151520',
        hover: '#222233',
        active: '#2f2f47',
        border: '#28283c',
        divider: '#28283c'
      },
      text: {
        primary: '#fefce8',
        secondary: '#00f0ff',
        muted: '#ca8a04',
        disabled: '#475569'
      },
      focus: {
        ring: '0 0 0 3px rgba(250, 204, 21, 0.4)',
        ringDanger: '0 0 0 3px rgba(255, 0, 85, 0.4)'
      },
      mask: {
        bg: 'rgba(5, 5, 8, 0.85)'
      },
      scrollbar: {
        thumb: '#facc15',
        thumbHover: '#00f0ff',
        track: 'rgba(5, 5, 8, 0.5)',
        size: '6px',
        radius: '0px'
      }
    }
  }
});

export const highContrastDarkTheme: GpThemeDefinition = extendTheme({
  id: 'high-contrast-dark',
  name: 'High Contrast Dark (WCAG AAA)',
  description:
    'Maximum contrast dark mode compliant with WCAG 2.2 AAA with vibrant yellow accent and distinct white borders.',
  primitives: {
    borderRadius: {
      base: '4px',
      sm: '2px',
      md: '4px',
      lg: '6px'
    }
  },
  light: {
    semantic: {
      primaryScale: defaultPrimitives.colors.amber,
      primary: {
        main: '#000000',
        text: '#ffffff',
        hover: '#1a1a1a',
        active: '#333333',
        light: '#f5f5f5',
        border: '#000000'
      },
      contrast: {
        main: '#000000',
        text: '#ffffff',
        hover: '#1a1a1a'
      },
      surfaces: {
        ground: '#ffffff',
        section: '#f0f0f0',
        card: '#ffffff',
        overlay: '#ffffff',
        hover: '#eaeaea',
        active: '#dddddd',
        border: '#000000',
        divider: '#000000'
      },
      text: {
        primary: '#000000',
        secondary: '#1a1a1a',
        muted: '#404040',
        disabled: '#757575'
      },
      focus: {
        ring: '0 0 0 3px #000000',
        ringDanger: '0 0 0 3px #cc0000'
      },
      mask: {
        bg: 'rgba(0, 0, 0, 0.75)'
      }
    }
  },
  dark: {
    semantic: {
      primaryScale: {
        50: '#332b00',
        100: '#665700',
        200: '#998200',
        300: '#ccae00',
        400: '#ffda00',
        500: '#ffff00',
        600: '#ffff33',
        700: '#ffff66',
        800: '#ffff99',
        900: '#ffffcc',
        950: '#ffffe6'
      },
      primary: {
        main: '#ffff00',
        text: '#000000',
        hover: '#ffff66',
        active: '#cccc00',
        light: 'rgba(255, 255, 0, 0.25)',
        border: '#ffff00'
      },
      secondary: {
        main: '#00ffff',
        text: '#000000',
        hover: '#66ffff',
        active: '#00cccc',
        light: 'rgba(0, 255, 255, 0.25)'
      },
      contrast: {
        main: '#ffffff',
        text: '#000000',
        hover: '#ffffcc'
      },
      surfaces: {
        ground: '#000000',
        section: '#0d0d0d',
        card: '#121212',
        overlay: '#1a1a1a',
        hover: '#262626',
        active: '#333333',
        border: '#ffffff',
        divider: '#ffffff'
      },
      text: {
        primary: '#ffffff',
        secondary: '#f0f0f0',
        muted: '#cccccc',
        disabled: '#8c8c8c'
      },
      focus: {
        ring: '0 0 0 3px #ffff00',
        ringDanger: '0 0 0 3px #ff3333'
      },
      mask: {
        bg: 'rgba(0, 0, 0, 0.9)'
      },
      scrollbar: {
        thumb: '#ffff00',
        thumbHover: '#ffffff',
        track: '#000000',
        size: '12px',
        radius: '2px'
      }
    }
  }
});

export const highContrastLightTheme: GpThemeDefinition = extendTheme({
  id: 'high-contrast-light',
  name: 'High Contrast Light (WCAG AAA)',
  description: 'Maximum contrast light mode with solid pure black text and borders against pure white surfaces.',
  primitives: {
    borderRadius: {
      base: '4px',
      sm: '2px',
      md: '4px',
      lg: '6px'
    }
  },
  light: {
    semantic: {
      primaryScale: defaultPrimitives.colors.slate,
      primary: {
        main: '#000000',
        text: '#ffffff',
        hover: '#222222',
        active: '#444444',
        light: '#f5f5f5',
        border: '#000000'
      },
      contrast: {
        main: '#000000',
        text: '#ffffff',
        hover: '#222222'
      },
      surfaces: {
        ground: '#ffffff',
        section: '#f8f8f8',
        card: '#ffffff',
        overlay: '#ffffff',
        hover: '#f0f0f0',
        active: '#e4e4e4',
        border: '#000000',
        divider: '#000000'
      },
      text: {
        primary: '#000000',
        secondary: '#111111',
        muted: '#333333',
        disabled: '#757575'
      },
      focus: {
        ring: '0 0 0 3px #000000',
        ringDanger: '0 0 0 3px #cc0000'
      },
      mask: {
        bg: 'rgba(0, 0, 0, 0.7)'
      },
      scrollbar: {
        thumb: '#000000',
        thumbHover: '#333333',
        track: '#ffffff',
        size: '12px',
        radius: '2px'
      }
    }
  },
  dark: {
    semantic: {
      primaryScale: {
        50: '#333333',
        100: '#555555',
        200: '#777777',
        300: '#999999',
        400: '#bbbbbb',
        500: '#dddddd',
        600: '#eeeeee',
        700: '#f5f5f5',
        800: '#fafafa',
        900: '#ffffff',
        950: '#ffffff'
      },
      primary: {
        main: '#ffffff',
        text: '#000000',
        hover: '#eeeeee',
        active: '#cccccc',
        light: 'rgba(255, 255, 255, 0.25)',
        border: '#ffffff'
      },
      contrast: {
        main: '#ffffff',
        text: '#000000',
        hover: '#f0f0f0'
      },
      surfaces: {
        ground: '#000000',
        section: '#101010',
        card: '#181818',
        overlay: '#181818',
        hover: '#282828',
        active: '#383838',
        border: '#ffffff',
        divider: '#ffffff'
      },
      text: {
        primary: '#ffffff',
        secondary: '#f0f0f0',
        muted: '#cccccc',
        disabled: '#888888'
      },
      focus: {
        ring: '0 0 0 3px #ffffff',
        ringDanger: '0 0 0 3px #ff3333'
      },
      mask: {
        bg: 'rgba(0, 0, 0, 0.85)'
      },
      scrollbar: {
        thumb: '#ffffff',
        thumbHover: '#e0e0e0',
        track: '#000000',
        size: '12px',
        radius: '2px'
      }
    }
  }
});

export const prideTheme: GpThemeDefinition = extendTheme({
  id: 'pride',
  name: 'Pride (LGBTQ+)',
  description:
    'Radiant LGBTQ+ and Transgender Pride palette used across Generated Pixel sites — electric orchid, trans blue, and trans pink.',
  primitives: {
    borderRadius: {
      base: '8px',
      sm: '4px',
      md: '8px',
      lg: '12px',
      full: '9999px'
    }
  },
  light: {
    semantic: {
      primaryScale: {
        50: '#faf5ff',
        100: '#f3e8ff',
        200: '#e9d5ff',
        300: '#d8b4fe',
        400: '#c084fc',
        500: '#a855f7',
        600: '#9333ea',
        700: '#7e22ce',
        800: '#6b21a8',
        900: '#581c87',
        950: '#22103a'
      },
      primary: {
        main: '#9333ea',
        text: '#ffffff',
        hover: '#7e22ce',
        active: '#6b21a8',
        light: '#f3e8ff',
        border: '#ec4899'
      },
      secondary: {
        main: '#5bcefa',
        text: '#140d24',
        hover: '#38bdf8',
        active: '#0284c7',
        light: '#e0f7ff'
      },
      contrast: {
        main: '#22103a',
        text: '#ffffff',
        hover: '#523873'
      },
      surfaces: {
        ground: '#fff8fc',
        section: '#fdf2ff',
        card: '#ffffff',
        overlay: '#ffffff',
        hover: '#fdf2ff',
        active: '#fce7f3',
        border: '#e2c5f0',
        divider: '#f3e0fb'
      },
      text: {
        primary: '#22103a',
        secondary: '#523873',
        muted: '#78589e',
        disabled: '#b59fd1'
      },
      shadows: {
        sm: '3px 3px 0 rgba(91, 206, 250, 0.55)',
        md: '5px 5px 0 rgba(244, 114, 182, 0.5)',
        lg: '7px 7px 0 rgba(168, 85, 247, 0.45)',
        xl: '10px 10px 0 rgba(147, 51, 234, 0.35)'
      },
      focus: {
        ring: '0 0 0 3px rgba(147, 51, 234, 0.35)',
        ringDanger: '0 0 0 3px rgba(239, 68, 68, 0.35)'
      },
      mask: {
        bg: 'rgba(34, 16, 58, 0.45)'
      },
      scrollbar: {
        thumb: '#9333ea',
        thumbHover: '#7e22ce',
        track: '#fdf2ff',
        size: '8px',
        radius: '9999px'
      }
    }
  },
  dark: {
    semantic: {
      primaryScale: {
        50: '#140d24',
        100: '#1e1436',
        200: '#291b4a',
        300: '#3c256b',
        400: '#581c87',
        500: '#a855f7',
        600: '#c084fc',
        700: '#5bcefa',
        800: '#f5a9b8',
        900: '#f2d9ff',
        950: '#ffffff'
      },
      primary: {
        main: '#5bcefa',
        text: '#140d24',
        hover: '#f5a9b8',
        active: '#ffffff',
        light: '#2f1a4d',
        border: '#f5a9b8'
      },
      secondary: {
        main: '#f5a9b8',
        text: '#140d24',
        hover: '#f9c2ce',
        active: '#fce7f3',
        light: 'rgba(245, 169, 184, 0.2)'
      },
      contrast: {
        main: '#ffffff',
        text: '#140d24',
        hover: '#f2d9ff'
      },
      surfaces: {
        ground: '#140d24',
        section: '#1e1436',
        card: '#1e1436',
        overlay: '#291b4a',
        hover: '#291b4a',
        active: '#3b2469',
        border: 'rgba(245, 169, 184, 0.45)',
        divider: 'rgba(245, 169, 184, 0.25)'
      },
      text: {
        primary: '#ffffff',
        secondary: '#f2d9ff',
        muted: '#7dd3fc',
        disabled: '#786299'
      },
      shadows: {
        sm: '3px 3px 0 rgba(91, 206, 250, 0.55)',
        md: '5px 5px 0 rgba(244, 114, 182, 0.55)',
        lg: '7px 7px 0 rgba(192, 132, 252, 0.55)',
        xl: '10px 10px 0 rgba(192, 132, 252, 0.45)'
      },
      focus: {
        ring: '0 0 0 3px rgba(91, 206, 250, 0.45)',
        ringDanger: '0 0 0 3px rgba(251, 113, 133, 0.4)'
      },
      mask: {
        bg: 'rgba(20, 13, 36, 0.85)'
      },
      scrollbar: {
        thumb: '#5bcefa',
        thumbHover: '#f5a9b8',
        track: '#1e1436',
        size: '8px',
        radius: '9999px'
      }
    }
  }
});

/**
 * Prism — Signature Generated Pixel Pride-spectrum theme with amber gold & teal accents.
 */
export const prismTheme: GpThemeDefinition = extendTheme({
  id: 'prism',
  name: 'Prism (GP Spectrum)',
  description:
    'Signature Generated Pixel Pride-spectrum glassmorphism palette with midnight slate, warm amber gold, and luminous teal.',
  primitives: {
    borderRadius: {
      base: '8px',
      sm: '4px',
      md: '10px',
      lg: '14px',
      full: '9999px'
    }
  },
  light: {
    semantic: {
      primaryScale: {
        50: '#fffbeb',
        100: '#fef3c7',
        200: '#fde68a',
        300: '#fcd34d',
        400: '#fbbf24',
        500: '#f59e0b',
        600: '#d97706',
        700: '#c27803',
        800: '#a16207',
        900: '#78350f',
        950: '#451a03'
      },
      primary: {
        main: '#c27803',
        text: '#ffffff',
        hover: '#a16207',
        active: '#854d0e',
        light: '#fef3c7',
        border: '#fcd34d'
      },
      secondary: {
        main: '#0d9488',
        text: '#ffffff',
        hover: '#0f766e',
        active: '#115e59',
        light: '#ccfbf1'
      },
      contrast: {
        main: '#111428',
        text: '#ffffff',
        hover: '#1e293b'
      },
      surfaces: {
        ground: '#f6f7fb',
        section: '#eef1fa',
        card: '#ffffff',
        overlay: '#ffffff',
        hover: '#eef1fa',
        active: '#e2e8f0',
        border: 'rgba(15, 23, 42, 0.12)',
        divider: 'rgba(15, 23, 42, 0.08)'
      },
      text: {
        primary: '#111428',
        secondary: '#334155',
        muted: '#64748b',
        disabled: '#94a3b8'
      },
      focus: {
        ring: '0 0 0 3px rgba(194, 120, 3, 0.3)',
        ringDanger: '0 0 0 3px rgba(239, 68, 68, 0.3)'
      },
      mask: {
        bg: 'rgba(17, 20, 40, 0.45)'
      },
      scrollbar: {
        thumb: '#c27803',
        thumbHover: '#a16207',
        track: '#eef1fa',
        size: '8px',
        radius: '9999px'
      }
    }
  },
  dark: {
    semantic: {
      primaryScale: {
        50: '#070913',
        100: '#0d1124',
        200: '#11162e',
        300: '#161c3a',
        400: '#78350f',
        500: '#d97706',
        600: '#f5b74f',
        700: '#ffd175',
        800: '#fde68a',
        900: '#fef3c7',
        950: '#fffbeb'
      },
      primary: {
        main: '#f5b74f',
        text: '#070913',
        hover: '#ffd175',
        active: '#fde68a',
        light: 'rgba(245, 183, 79, 0.18)',
        border: 'rgba(245, 183, 79, 0.42)'
      },
      secondary: {
        main: '#2dd4bf',
        text: '#070913',
        hover: '#5eead4',
        active: '#99f6e4',
        light: 'rgba(45, 212, 191, 0.18)'
      },
      contrast: {
        main: '#f8f8fc',
        text: '#070913',
        hover: '#ffffff'
      },
      surfaces: {
        ground: '#070913',
        section: '#0d1124',
        card: '#11162e',
        overlay: '#161c3a',
        hover: '#1b2247',
        active: '#242d5c',
        border: 'rgba(255, 255, 255, 0.12)',
        divider: 'rgba(255, 255, 255, 0.08)'
      },
      text: {
        primary: '#f8f8fc',
        secondary: '#cbd5e1',
        muted: '#94a3b8',
        disabled: '#64748b'
      },
      focus: {
        ring: '0 0 0 3px rgba(245, 183, 79, 0.35)',
        ringDanger: '0 0 0 3px rgba(248, 113, 113, 0.35)'
      },
      mask: {
        bg: 'rgba(7, 9, 19, 0.85)'
      },
      scrollbar: {
        thumb: '#f5b74f',
        thumbHover: '#ffd175',
        track: '#0d1124',
        size: '8px',
        radius: '9999px'
      }
    }
  }
});

/**
 * Obsidian — Linear-inspired high-craft neutral monochrome with crisp indigo-violet accent.
 */
export const obsidianTheme: GpThemeDefinition = extendTheme({
  id: 'obsidian',
  name: 'Obsidian (Crisp Monochrome)',
  description: 'High-craft minimalist monochrome palette with razor-sharp contrast and subtle violet-indigo accents.',
  primitives: {
    borderRadius: {
      none: '0px',
      xs: '3px',
      sm: '5px',
      base: '6px',
      md: '8px',
      lg: '10px',
      xl: '14px',
      full: '9999px'
    }
  },
  light: {
    semantic: {
      primary: {
        main: '#18181b',
        text: '#ffffff',
        hover: '#27272a',
        active: '#09090b',
        light: '#f4f4f5',
        border: '#d4d4d8'
      },
      surfaces: {
        ground: '#fafafa',
        section: '#f4f4f5',
        card: '#ffffff',
        overlay: '#ffffff',
        hover: '#f4f4f5',
        active: '#e4e4e7',
        border: '#e4e4e7',
        divider: '#f4f4f5'
      },
      text: {
        primary: '#09090b',
        secondary: '#52525b',
        muted: '#71717a',
        disabled: '#a1a1aa'
      },
      focus: {
        ring: '0 0 0 3px rgba(99, 102, 241, 0.28)',
        ringDanger: '0 0 0 3px rgba(225, 29, 72, 0.28)'
      }
    }
  },
  dark: {
    semantic: {
      primary: {
        main: '#818cf8',
        text: '#09090b',
        hover: '#a5b4fc',
        active: '#c7d2fe',
        light: 'rgba(129, 140, 248, 0.16)',
        border: 'rgba(129, 140, 248, 0.36)'
      },
      surfaces: {
        ground: '#09090b',
        section: '#111114',
        card: '#18181b',
        overlay: '#1f1f23',
        hover: '#27272a',
        active: '#323238',
        border: '#27272a',
        divider: '#1f1f23'
      },
      text: {
        primary: '#fafafa',
        secondary: '#a1a1aa',
        muted: '#71717a',
        disabled: '#52525b'
      },
      focus: {
        ring: '0 0 0 3px rgba(129, 140, 248, 0.35)',
        ringDanger: '0 0 0 3px rgba(251, 113, 133, 0.35)'
      }
    }
  }
});

/**
 * Slate Corporate — Refined cool slate & royal blue built for dense enterprise B2B applications.
 */
export const slateCorporateTheme: GpThemeDefinition = extendTheme({
  id: 'slate',
  name: 'Slate Corporate',
  description: 'Refined cool slate surfaces with authoritative royal blue accents for data-dense enterprise workspaces.',
  light: {
    semantic: {
      primary: {
        main: '#1d4ed8',
        text: '#ffffff',
        hover: '#1e40af',
        active: '#1e3a8a',
        light: '#eff6ff',
        border: '#bfdbfe'
      },
      surfaces: {
        ground: '#f8fafc',
        section: '#f1f5f9',
        card: '#ffffff',
        overlay: '#ffffff',
        hover: '#f1f5f9',
        active: '#e2e8f0',
        border: '#cbd5e1',
        divider: '#e2e8f0'
      },
      text: {
        primary: '#0f172a',
        secondary: '#475569',
        muted: '#64748b',
        disabled: '#94a3b8'
      },
      focus: {
        ring: '0 0 0 3px rgba(29, 78, 216, 0.25)',
        ringDanger: '0 0 0 3px rgba(220, 38, 38, 0.25)'
      }
    }
  },
  dark: {
    semantic: {
      primary: {
        main: '#60a5fa',
        text: '#0f172a',
        hover: '#93c5fd',
        active: '#bfdbfe',
        light: 'rgba(96, 165, 250, 0.16)',
        border: 'rgba(96, 165, 250, 0.36)'
      },
      surfaces: {
        ground: '#0b1120',
        section: '#0f172a',
        card: '#1e293b',
        overlay: '#243247',
        hover: '#2c3b52',
        active: '#334155',
        border: '#334155',
        divider: '#1e293b'
      },
      text: {
        primary: '#f8fafc',
        secondary: '#cbd5e1',
        muted: '#94a3b8',
        disabled: '#64748b'
      },
      focus: {
        ring: '0 0 0 3px rgba(96, 165, 250, 0.35)',
        ringDanger: '0 0 0 3px rgba(248, 113, 113, 0.35)'
      }
    }
  }
});

/**
 * Warm Sand — Calm editorial warm stone & terracotta surfaces.
 */
export const warmSandTheme: GpThemeDefinition = extendTheme({
  id: 'sand',
  name: 'Warm Sand (Editorial)',
  description: 'Calm editorial palette pairing warm stone neutrals with rich terracotta accents.',
  light: {
    semantic: {
      primary: {
        main: '#c2410c',
        text: '#ffffff',
        hover: '#9a3412',
        active: '#7c2d12',
        light: '#fff7ed',
        border: '#fed7aa'
      },
      surfaces: {
        ground: '#faf8f5',
        section: '#f3efe8',
        card: '#ffffff',
        overlay: '#ffffff',
        hover: '#f5f0e6',
        active: '#eae2d3',
        border: '#e5ddd0',
        divider: '#efe9de'
      },
      text: {
        primary: '#1c1917',
        secondary: '#57534e',
        muted: '#78716c',
        disabled: '#a8a29e'
      },
      focus: {
        ring: '0 0 0 3px rgba(194, 65, 12, 0.25)',
        ringDanger: '0 0 0 3px rgba(220, 38, 38, 0.25)'
      }
    }
  },
  dark: {
    semantic: {
      primary: {
        main: '#fb923c',
        text: '#1c1917',
        hover: '#fdba74',
        active: '#fed7aa',
        light: 'rgba(251, 146, 60, 0.16)',
        border: 'rgba(251, 146, 60, 0.36)'
      },
      surfaces: {
        ground: '#141210',
        section: '#1c1917',
        card: '#25211e',
        overlay: '#2d2824',
        hover: '#352f2a',
        active: '#443c36',
        border: '#3a332d',
        divider: '#292524'
      },
      text: {
        primary: '#fafaf9',
        secondary: '#d6d3d1',
        muted: '#a8a29e',
        disabled: '#78716c'
      },
      focus: {
        ring: '0 0 0 3px rgba(251, 146, 60, 0.35)',
        ringDanger: '0 0 0 3px rgba(248, 113, 113, 0.35)'
      }
    }
  }
});

export const highContrastTheme: GpThemeDefinition = {
  ...highContrastLightTheme,
  id: 'high-contrast',
  name: 'High Contrast (WCAG AAA)',
  description: 'Maximum accessibility contrast theme meeting WCAG AAA guidelines in both light and dark modes.',
  dark: highContrastDarkTheme.dark
};

export const builtInThemes: GpThemeDefinition[] = [
  defaultTheme,
  prismTheme,
  prideTheme,
  obsidianTheme,
  highContrastTheme,
  slateCorporateTheme,
  warmSandTheme,
  oceanTheme,
  emeraldTheme,
  sunsetTheme,
  amethystTheme,
  roseTheme,
  nordTheme,
  cyberpunkTheme,
  highContrastDarkTheme,
  highContrastLightTheme
];
