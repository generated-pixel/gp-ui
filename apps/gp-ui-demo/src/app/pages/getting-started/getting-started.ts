import { Component, signal, computed } from '@angular/core';
import { RouterModule } from '@angular/router';
import { GpButton, GpSegmentedControl, GpSegmentedOption, GpTag, GpIcon, GP_UI_VERSION } from 'gp-ui';
import { DocCode } from '../../shared/doc-code';

interface GpPackageItem {
  name: string;
  npmName: string;
  description: string;
  category: string;
  icon: string;
  isDev?: boolean;
  demoRoute?: string;
  demoLabel?: string;
  tags: string[];
}

@Component({
  selector: 'app-getting-started',
  imports: [RouterModule, GpButton, GpSegmentedControl, GpTag, GpIcon, DocCode],
  templateUrl: './getting-started.html',
  styleUrl: './getting-started.scss'
})
export class GettingStarted {
  protected readonly version = GP_UI_VERSION;
  public readonly selectedPm = signal<'npm' | 'pnpm' | 'yarn' | 'bun'>('npm');

  public readonly pmOptions: GpSegmentedOption<'npm' | 'pnpm' | 'yarn' | 'bun'>[] = [
    { label: 'npm', value: 'npm' },
    { label: 'pnpm', value: 'pnpm' },
    { label: 'yarn', value: 'yarn' },
    { label: 'bun', value: 'bun' }
  ];

  public readonly fullSuiteCmd = computed(() => {
    switch (this.selectedPm()) {
      case 'pnpm':
        return 'pnpm add @generatedpixel/gp-ui @generatedpixel/gp-ui-theme @generatedpixel/gp-ui-icons @generatedpixel/gp-rules @generatedpixel/gp-grid\npnpm add -D @generatedpixel/gp-css';
      case 'yarn':
        return 'yarn add @generatedpixel/gp-ui @generatedpixel/gp-ui-theme @generatedpixel/gp-ui-icons @generatedpixel/gp-rules @generatedpixel/gp-grid\nyarn add -D @generatedpixel/gp-css';
      case 'bun':
        return 'bun add @generatedpixel/gp-ui @generatedpixel/gp-ui-theme @generatedpixel/gp-ui-icons @generatedpixel/gp-rules @generatedpixel/gp-grid\nbun add -d @generatedpixel/gp-css';
      default:
        return 'npm install @generatedpixel/gp-ui @generatedpixel/gp-ui-theme @generatedpixel/gp-ui-icons @generatedpixel/gp-rules @generatedpixel/gp-grid\nnpm install --save-dev @generatedpixel/gp-css';
    }
  });

  public readonly coreUiCmd = computed(() => {
    switch (this.selectedPm()) {
      case 'pnpm':
        return 'pnpm add @generatedpixel/gp-ui @generatedpixel/gp-ui-theme @generatedpixel/gp-ui-icons';
      case 'yarn':
        return 'yarn add @generatedpixel/gp-ui @generatedpixel/gp-ui-theme @generatedpixel/gp-ui-icons';
      case 'bun':
        return 'bun add @generatedpixel/gp-ui @generatedpixel/gp-ui-theme @generatedpixel/gp-ui-icons';
      default:
        return 'npm install @generatedpixel/gp-ui @generatedpixel/gp-ui-theme @generatedpixel/gp-ui-icons';
    }
  });

  public getInstallCmd(pkg: string, isDev = false): string {
    const pm = this.selectedPm();
    if (pm === 'pnpm') {
      return isDev ? `pnpm add -D ${pkg}` : `pnpm add ${pkg}`;
    }
    if (pm === 'yarn') {
      return isDev ? `yarn add -D ${pkg}` : `yarn add ${pkg}`;
    }
    if (pm === 'bun') {
      return isDev ? `bun add -d ${pkg}` : `bun add ${pkg}`;
    }
    return isDev ? `npm install --save-dev ${pkg}` : `npm install ${pkg}`;
  }

  public readonly packages: GpPackageItem[] = [
    {
      name: 'Core UI Components',
      npmName: '@generatedpixel/gp-ui',
      description:
        '93 enterprise-grade standalone Angular 22.3 UI components built 100% with native Signals, provideGpUI() bootstrap, GpPlatformService (SSR), GpOverlayStackService, and secondary /testing & /data entrypoints.',
      category: 'UI Library',
      icon: 'layers',
      isDev: false,
      demoRoute: '/component/button',
      demoLabel: 'Browse 93 Components',
      tags: ['93 Components', '100% Signals', 'SSR Safe', 'Testing Harnesses']
    },
    {
      name: 'Design Tokens & Theming',
      npmName: '@generatedpixel/gp-ui-theme',
      description:
        'CSS-first OKLCH & light-dark() delta theming (~1–2 KB/theme) with 5 core + 11 extended presets, unified @layer gp.* cascade, SSR zero-FOUC bootstrap, and @generatedpixel/components bridge.',
      category: 'Design System',
      icon: 'palette',
      isDev: false,
      demoRoute: '/theming',
      demoLabel: 'Theming Studio',
      tags: ['16 Delta Themes', 'OKLCH & light-dark()', 'Zero-FOUC SSR', 'WCAG AAA']
    },
    {
      name: 'High-Performance Utility CSS Engine',
      npmName: '@generatedpixel/gp-css',
      description:
        'Zero-runtime utility CSS engine v2 with @theme, color-mix(), @container, incremental file caching, and PostCSS/Vite/esbuild/theme-manifest plugins.',
      category: 'Build Tool',
      icon: 'code',
      isDev: true,
      demoRoute: '/gp-css',
      demoLabel: 'gp-css Documentation',
      tags: ['v2 @theme', 'PostCSS / Vite / esbuild', 'Incremental Cache', 'Token Sync']
    },
    {
      name: 'Vector Icon Registry',
      npmName: '@generatedpixel/gp-ui-icons',
      description:
        'Single-registry, reactive, SVG-sanitized icon system with 177 strictly typed (GpIconName) icons and opt-in minimal bundles via provideGpIcons(..., { includeDefaults: false }).',
      category: 'Icons',
      icon: 'sparkles',
      isDev: false,
      demoRoute: '/component/icon',
      demoLabel: 'Icon Components',
      tags: ['177 Typed Icons', 'Single Registry', 'SVG Sanitized', 'Minimal Bundles']
    },
    {
      name: 'Dynamic Business Rules Engine',
      npmName: '@generatedpixel/gp-rules',
      description:
        'CSP-safe reactive business logic engine with headless /core entrypoint, topological dependsOn execution, LRU token cache, Decision Tables, gp-ui bridges, and schema-driven Rule Builder.',
      category: 'Logic Engine',
      icon: 'sliders',
      isDev: false,
      demoRoute: '/rules',
      demoLabel: 'Rules Engine & Simulator',
      tags: ['Headless /core', 'Decision Tables', 'Schema Builder', 'gp-ui Bridges']
    },
    {
      name: 'Dashboard Grid & Widgets',
      npmName: '@generatedpixel/gp-grid',
      description:
        'Multi-device (Desktop/Tablet/Mobile) drag-and-drop dashboard studio with v3 JSON persistence, widget catalog, coarse-pointer touch resizing, and diff-aware modal options.',
      category: 'Layout & Data',
      icon: 'grid',
      isDev: false,
      demoRoute: '/grid',
      demoLabel: 'Dashboard Grid Demo',
      tags: ['Multi-Device v3', 'Widget Catalog', 'Touch Resizing', 'External Persistence']
    },
    {
      name: 'BI, Reporting & Analytics (v1.4.0 Preview)',
      npmName: '@generatedpixel/gp-analytics',
      description:
        'Modular Angular 22.3 BI, Reporting, Pivot Grid, and Dashboard Analytics Suite built on gp-ui, gp-grid, and gp-rules (releasing in v1.4.0; live preview available now).',
      category: 'Coming in v1.4.0',
      icon: 'bar-chart',
      isDev: false,
      demoRoute: '/analytics',
      demoLabel: 'Try v1.4.0 Preview',
      tags: ['Coming in v1.4.0', 'Pivot Grid', 'Semantic Datasets', 'Formula Measures']
    }
  ];

  signalsExampleCode = `import { Component, signal, computed } from '@angular/core';
import { GpInputText, GpButton, GpSelect } from '@generatedpixel/gp-ui';

@Component({
  selector: 'app-user-profile',
  imports: [GpInputText, GpButton, GpSelect],
  template: \`
    <!-- Two-way Signal Model Binding -->
    <gp-input-text label="Username" [(value)]="username" placeholder="Enter username..." />

    <!-- Signal Inputs & Computed State -->
    <gp-button
      label="Submit"
      [disabled]="isSubmitDisabled()"
      severity="primary"
      (onClickEvent)="onSubmit()"
    />
  \`
})
export class UserProfile {
  // Define writable signals
  username = signal('');

  // Define computed signals reacting to input changes
  isSubmitDisabled = computed(() => this.username().trim().length === 0);

  onSubmit(): void {
    console.log('Submitted username:', this.username());
  }
}`;

  themeCode = `// In styles.scss:
// Import all preset themes (Default, Ocean, Emerald, Sunset, Amethyst, Rose, Nord, Cyberpunk)
@import '@generatedpixel/gp-ui-theme/src/index.css';

// Or import specific theme stylesheets:
// @import '@generatedpixel/gp-ui-theme/src/themes/ocean.css';
// @import '@generatedpixel/gp-ui-theme/src/themes/emerald.css';

// Switch theme and mode dynamically in TypeScript:
import { GpThemeManager } from '@generatedpixel/gp-ui-theme';

GpThemeManager.setTheme('ocean'); // 'default' | 'ocean' | 'emerald' | 'sunset' | 'amethyst' | 'rose' | 'nord' | 'cyberpunk'
GpThemeManager.setMode('dark');   // 'light' | 'dark' | 'system'
GpThemeManager.toggleMode();      // Toggles between light and dark mode`;

  usageCode = `import { Component } from '@angular/core';
import { GpButton, GpInputText, GpTable } from '@generatedpixel/gp-ui';

@Component({
  selector: 'app-my-view',
  imports: [GpButton, GpInputText, GpTable],
  template: \`
    <gp-button label="Save Changes" severity="primary" (onClickEvent)="onSave()" />
  \`
})
export class MyView {
  onSave(): void {
    console.log('Saved!');
  }
}`;
}
