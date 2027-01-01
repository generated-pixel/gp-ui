import { Component, signal, computed, effect } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  GpButton,
  GpButtonGroup,
  GpToggleButton,
  GpInputText,
  GpTextarea,
  GpPassword,
  GpInputNumber,
  GpCheckbox,
  GpRadioButton,
  GpSwitch,
  GpSlider,
  GpRating,
  GpSelect,
  GpBadge,
  GpTag,
  GpProgressBar,
  GpMessage,
  GpAvatar,
  GpAvatarGroup,
  GpChip,
  GpTabs,
  GpTabPanel,
  GpCard,
  GpDivider,
  GpAccordion,
  GpAccordionTab,
  GpTable,
  GpColumn,
  GpStatCard,
  GpSparkline,
  GpSegmentedControl,
  GpSegmentedOption,
  GpOtpInput
} from 'gp-ui';
import {
  GpThemeManager,
  GpThemeDefinition,
  GpThemeDensity,
  GpRadiusPreset,
  builtInThemes,
  defaultTheme,
  generateColorScale,
  autoTuneContrast,
  evaluateContrast,
  themeToCss,
  themeToTypeScript,
  themeToJson,
  deltaThemeFromLegacy,
  deltaThemeToCss,
  deepMerge
} from 'gp-ui-theme';
import { GpIcon } from 'gp-ui-icons';
import { DocCode } from '../../shared/doc-code';

export type StudioTab = 'quick' | 'palette' | 'advanced' | 'export';
export type ExamplePageView = 'dashboard' | 'settings' | 'auth' | 'components';
export type ExportFormat = 'delta' | 'angular' | 'css' | 'typescript' | 'json';

@Component({
  selector: 'app-theme-editor',
  imports: [
    FormsModule,
    GpButton,
    GpButtonGroup,
    GpToggleButton,
    GpInputText,
    GpTextarea,
    GpPassword,
    GpInputNumber,
    GpCheckbox,
    GpRadioButton,
    GpSwitch,
    GpSlider,
    GpRating,
    GpSelect,
    GpBadge,
    GpTag,
    GpProgressBar,
    GpMessage,
    GpAvatar,
    GpAvatarGroup,
    GpChip,
    GpTabs,
    GpTabPanel,
    GpCard,
    GpDivider,
    GpAccordion,
    GpAccordionTab,
    GpTable,
    GpColumn,
    GpStatCard,
    GpSparkline,
    GpSegmentedControl,
    GpOtpInput,
    GpIcon,
    DocCode
  ],
  templateUrl: './theme-editor.html',
  styleUrl: './theme-editor.scss'
})
export class ThemeEditor {
  public readonly builtInPresets = builtInThemes;
  public readonly quickPresets = GpThemeManager.getAvailableThemes().slice(0, 8);

  public selectedPresetId = signal<string>('default');
  public activeTab = signal<StudioTab>('quick');
  public examplePage = signal<ExamplePageView>('dashboard');
  public editMode = signal<'light' | 'dark'>(GpThemeManager.getMode() === 'light' ? 'light' : 'dark');
  public density = signal<GpThemeDensity>(GpThemeManager.getDensity());
  public radiusPreset = signal<GpRadiusPreset>('rounded');
  public exportFormat = signal<ExportFormat>('delta');
  public copied = signal<boolean>(false);

  public theme = signal<GpThemeDefinition>(this.cloneTheme(defaultTheme));
  public primaryBaseColor = signal<string>(defaultTheme.primitives.colors['primary']?.[500] ?? '#4f46e5');

  public readonly examplePageOptions: GpSegmentedOption<ExamplePageView>[] = [
    { label: 'SaaS Dashboard', value: 'dashboard' },
    { label: 'Settings & Forms', value: 'settings' },
    { label: 'Auth & 2FA', value: 'auth' },
    { label: 'Components', value: 'components' }
  ];

  public readonly radiusOptions: GpSegmentedOption<GpRadiusPreset>[] = [
    { label: 'Sharp', value: 'sharp' },
    { label: 'Rounded', value: 'rounded' },
    { label: 'Pill', value: 'pill' }
  ];

  public readonly densityOptions: GpSegmentedOption<GpThemeDensity>[] = [
    { label: 'Compact', value: 'compact' },
    { label: 'Comfortable', value: 'comfortable' },
    { label: 'Spacious', value: 'spacious' }
  ];

  public readonly fontOptions = [
    { label: 'Inter (Default Sans)', value: "'Inter', system-ui, -apple-system, sans-serif" },
    { label: 'Plus Jakarta Sans', value: "'Plus Jakarta Sans', system-ui, sans-serif" },
    { label: 'DM Sans', value: "'DM Sans', system-ui, sans-serif" },
    { label: 'Poppins (Geometric)', value: "'Poppins', system-ui, sans-serif" },
    { label: 'Roboto', value: "'Roboto', system-ui, sans-serif" },
    { label: 'Outfit', value: "'Outfit', system-ui, sans-serif" },
    { label: 'Space Grotesk', value: "'Space Grotesk', system-ui, sans-serif" },
    { label: 'System UI Native', value: "system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif" },
    { label: 'Merriweather (Serif)', value: "'Merriweather', Georgia, serif" },
    { label: 'Playfair Display (Serif)', value: "'Playfair Display', Georgia, serif" },
    { label: 'JetBrains Mono', value: "'JetBrains Mono', ui-monospace, monospace" },
    { label: 'Fira Code (Mono)', value: "'Fira Code', ui-monospace, monospace" }
  ];

  public customFontInput = signal<string>('');

  public readonly brandSwatches = [
    { name: 'Indigo', hex: '#4f46e5' },
    { name: 'Sky', hex: '#0284c7' },
    { name: 'Teal', hex: '#0d9488' },
    { name: 'Emerald', hex: '#059669' },
    { name: 'Amber', hex: '#d97706' },
    { name: 'Orange', hex: '#ea580c' },
    { name: 'Rose', hex: '#e11d48' },
    { name: 'Violet', hex: '#7c3aed' },
    { name: 'Fuchsia', hex: '#c026d3' },
    { name: 'Slate', hex: '#475569' }
  ];

  public readonly scaleKeys = [50, 100, 200, 300, 400, 500, 600, 700, 800, 900, 950] as const;

  // --- EXAMPLE PAGE SAMPLE DATA ---
  public readonly revenueSparkline = [18, 24, 21, 32, 39, 36, 48, 54, 62];
  public readonly latencySparkline = [44, 38, 41, 33, 29, 31, 25, 22, 19];
  public readonly recentOrders = [
    { id: 'ORD-4821', customer: 'Ava Martinez', plan: 'Enterprise', amount: '$2,400', status: 'Paid' },
    { id: 'ORD-4820', customer: 'Liam Chen', plan: 'Team Pro', amount: '$480', status: 'Paid' },
    { id: 'ORD-4819', customer: 'Noah Patel', plan: 'Starter', amount: '$96', status: 'Pending' },
    { id: 'ORD-4818', customer: 'Sofia Rossi', plan: 'Enterprise', amount: '$2,400', status: 'Paid' }
  ];

  public readonly roleOptions = [
    { label: 'Workspace Owner', value: 'owner' },
    { label: 'Engineering Lead', value: 'lead' },
    { label: 'Design Systems', value: 'design' }
  ];

  // Interactive form state for example pages
  public settingsName = 'Ava Martinez';
  public settingsEmail = 'ava@generatedpixel.dev';
  public settingsRole = 'lead';
  public settingsBio = 'Building accessible, signal-driven Angular design systems.';
  public settingsPlan = 'pro';
  public settingsEmailAlerts = true;
  public settingsWeeklyDigest = false;
  public settingsBudgetCap = 72;
  public authEmail = 'alex@company.com';
  public authRemember = true;
  public authOtp = '4829';
  public compToggle = true;
  public compRating = 4;

  // --- COMPUTED ---
  public themeName = computed(() => this.theme().name);
  public themeId = computed(() => this.theme().id);

  public activeModeSemantics = computed(() => {
    const t = this.theme();
    return this.editMode() === 'dark' ? t.dark.semantic : t.light.semantic;
  });

  public primaryContrast = computed(() => {
    const sem = this.activeModeSemantics();
    const bg = this.resolveToken(sem.primary.main);
    const fg = this.resolveToken(sem.primary.text);
    return evaluateContrast(fg, bg);
  });

  public surfaceTextContrast = computed(() => {
    const sem = this.activeModeSemantics();
    const bg = this.resolveToken(sem.surfaces.card);
    const fg = this.resolveToken(sem.text.primary);
    return evaluateContrast(fg, bg);
  });

  public primaryRamp = computed(() => {
    const c = this.theme().primitives.colors;
    return c['primary'] ?? c.indigo;
  });

  public currentExportCode = computed(() => {
    const t = this.theme();
    switch (this.exportFormat()) {
      case 'delta':
        return deltaThemeToCss(deltaThemeFromLegacy(t, 'extended'));
      case 'angular':
        return `import { provideGpUI, withGpTheme } from '@generatedpixel/gp-ui';
import { GpThemeManager } from '@generatedpixel/gp-ui-theme';

// 1. Import base + your exported delta stylesheet in styles.css:
// @import '@generatedpixel/gp-ui-theme/base.css';
// @import './themes/${t.id}.css';

// 2. Bootstrap in app.config.ts:
export const appConfig = {
  providers: [
    provideGpUI(
      withGpTheme({
        defaultTheme: '${t.id}',
        defaultMode: '${this.editMode()}',
        defaultDensity: '${this.density()}',
        manager: GpThemeManager
      })
    )
  ]
};`;
      case 'css':
        return themeToCss(t);
      case 'typescript':
        return themeToTypeScript(t);
      case 'json':
        return themeToJson(t);
    }
  });

  public exportLanguage = computed(() => {
    const fmt = this.exportFormat();
    if (fmt === 'delta' || fmt === 'css') {
      return 'css';
    }
    if (fmt === 'json') {
      return 'json';
    }
    return 'typescript';
  });

  constructor() {
    effect(() => {
      const current = this.theme();
      GpThemeManager.registerTheme(current);
      GpThemeManager.setTheme(current.id, false);
    });

    effect(() => {
      GpThemeManager.setMode(this.editMode(), false);
    });
  }

  public onPresetSelect(presetId: string): void {
    this.selectedPresetId.set(presetId);
    const found = this.builtInPresets.find((t) => t.id === presetId) ?? defaultTheme;
    const cloned = this.cloneTheme(found);
    this.theme.set(cloned);
    const primaryScale = cloned.primitives.colors['primary'] ?? cloned.primitives.colors.indigo;
    this.primaryBaseColor.set(primaryScale[500]);
  }

  public onThemeNameChange(name: string): void {
    const id =
      name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '') || 'custom-theme';
    this.theme.update((t) => ({ ...t, name, id }));
  }

  public onPrimaryHexChange(hex: string): void {
    if (!/^#[0-9a-fA-F]{6}$/.test(hex)) {
      return;
    }
    this.primaryBaseColor.set(hex);
    const scale = generateColorScale(hex);
    this.theme.update((t) => {
      const next = this.cloneTheme(t);
      next.primitives.colors['primary'] = scale;
      next.light.semantic.primary.main = scale[600];
      next.light.semantic.primary.hover = scale[700];
      next.light.semantic.primary.active = scale[800];
      next.light.semantic.primary.text = autoTuneContrast(scale[600], 4.5);
      next.dark.semantic.primary.main = scale[400];
      next.dark.semantic.primary.hover = scale[300];
      next.dark.semantic.primary.active = scale[500];
      next.dark.semantic.primary.text = autoTuneContrast(scale[400], 4.5);
      return next;
    });
  }

  public randomizeBrand(): void {
    const hue = Math.floor(Math.random() * 360);
    const hex = this.hslToHex(hue, 74, 50);
    this.onPrimaryHexChange(hex);
  }

  public setRadiusPreset(preset: GpRadiusPreset): void {
    this.radiusPreset.set(preset);
    const radii =
      preset === 'sharp'
        ? { sm: '0.125rem', md: '0.25rem', lg: '0.375rem', xl: '0.5rem' }
        : preset === 'pill'
          ? { sm: '0.5rem', md: '0.875rem', lg: '1.25rem', xl: '1.75rem' }
          : { sm: '0.25rem', md: '0.5rem', lg: '0.75rem', xl: '1rem' };

    this.theme.update((t) => {
      const next = this.cloneTheme(t);
      next.primitives.borderRadius = { ...next.primitives.borderRadius, ...radii };
      return next;
    });
  }

  public setDensity(next: GpThemeDensity): void {
    this.density.set(next);
    GpThemeManager.setDensity(next, false);
  }

  public setFontFamily(font: string): void {
    const trimmed = (font || '').trim();
    if (!trimmed) {
      return;
    }
    this.customFontInput.set(trimmed);
    this.theme.update((t) => {
      const next = this.cloneTheme(t);
      next.primitives.typography.fontFamily.sans = trimmed;
      return next;
    });
  }

  public applyCustomFont(): void {
    const raw = this.customFontInput().trim();
    if (!raw) {
      return;
    }
    const stack = raw.includes(',') ? raw : `'${raw}', system-ui, sans-serif`;
    this.setFontFamily(stack);
  }

  public updateSurfaceColor(key: 'ground' | 'card' | 'border', value: string): void {
    const mode = this.editMode();
    this.theme.update((t) => {
      const next = this.cloneTheme(t);
      next[mode].semantic.surfaces[key] = value;
      return next;
    });
  }

  public updateTextColor(key: 'primary' | 'secondary', value: string): void {
    const mode = this.editMode();
    this.theme.update((t) => {
      const next = this.cloneTheme(t);
      next[mode].semantic.text[key] = value;
      return next;
    });
  }

  public autoFixContrast(): void {
    const mode = this.editMode();
    this.theme.update((t) => {
      const next = this.cloneTheme(t);
      const sem = next[mode].semantic;
      const primaryBg = this.resolveToken(sem.primary.main);
      sem.primary.text = autoTuneContrast(primaryBg, 4.5);
      const cardBg = this.resolveToken(sem.surfaces.card);
      sem.text.primary = autoTuneContrast(cardBg, 7.0);
      return next;
    });
  }

  public resetToPreset(): void {
    this.onPresetSelect(this.selectedPresetId());
    this.setRadiusPreset('rounded');
    this.setDensity('comfortable');
  }

  public copyToClipboard(): void {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(this.currentExportCode());
      this.copied.set(true);
      setTimeout(() => this.copied.set(false), 2000);
    }
  }

  public downloadExportFile(): void {
    const fmt = this.exportFormat();
    const ext = fmt === 'delta' || fmt === 'css' ? 'css' : fmt === 'json' ? 'json' : 'ts';
    const blob = new Blob([this.currentExportCode()], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${this.themeId()}.${ext}`;
    a.click();
    URL.revokeObjectURL(url);
  }

  public resolveToken(val: string): string {
    if (!val || !val.startsWith('{')) {
      return val || '#6366f1';
    }
    const path = val.slice(1, -1).split('.');
    let cursor: any = this.theme();
    for (const part of path) {
      cursor = cursor?.[part];
    }
    return typeof cursor === 'string' ? cursor : '#6366f1';
  }

  private cloneTheme(t: GpThemeDefinition): GpThemeDefinition {
    return deepMerge({} as GpThemeDefinition, t);
  }

  private hslToHex(h: number, s: number, l: number): string {
    l /= 100;
    const a = (s * Math.min(l, 1 - l)) / 100;
    const f = (n: number) => {
      const k = (n + h / 30) % 12;
      const color = l - a * Math.max(Math.min(k - 3, 9 - k, 1), -1);
      return Math.round(255 * color)
        .toString(16)
        .padStart(2, '0');
    };
    return `#${f(0)}${f(8)}${f(4)}`;
  }
}
