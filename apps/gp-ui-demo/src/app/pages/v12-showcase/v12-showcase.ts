import { Component, ChangeDetectionStrategy, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import {
  GpButton,
  GpContainer,
  GpRow,
  GpCol,
  GpStack,
  GpBentoGrid,
  GpBentoItem,
  GpOtpInput,
  GpSegmentedControl,
  GpSegmentedOption,
  GpKbd,
  GpCopyButton,
  GpCodeBlock,
  GpSparkline,
  GpTable,
  GpColumn,
  GpTag
} from 'gp-ui';
import { GpThemeManager, GpThemeDensity, GpRadiusPreset } from 'gp-ui-theme';

@Component({
  selector: 'app-v12-showcase',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    FormsModule,
    RouterModule,
    GpButton,
    GpContainer,
    GpRow,
    GpCol,
    GpStack,
    GpBentoGrid,
    GpBentoItem,
    GpOtpInput,
    GpSegmentedControl,
    GpKbd,
    GpCopyButton,
    GpCodeBlock,
    GpSparkline,
    GpTable,
    GpColumn,
    GpTag
  ],
  templateUrl: './v12-showcase.html',
  styleUrl: './v12-showcase.scss'
})
export class V12ShowcasePage {
  // Next-Gen Theming controls
  protected seedColor = signal<string>('#0d9488');
  protected radiusPreset = signal<GpRadiusPreset>('rounded');
  protected density = signal<GpThemeDensity>(GpThemeManager.getDensity());

  protected densityOptions: GpSegmentedOption<GpThemeDensity>[] = [
    { label: 'Compact', value: 'compact' },
    { label: 'Comfortable', value: 'comfortable' },
    { label: 'Spacious', value: 'spacious' }
  ];

  protected radiusOptions: GpSegmentedOption<GpRadiusPreset>[] = [
    { label: 'Sharp', value: 'sharp' },
    { label: 'Rounded', value: 'rounded' },
    { label: 'Pill', value: 'pill' }
  ];

  // Form components state
  protected otpCode = signal<string>('4829');
  protected otpCompleted = signal<string>('');
  protected timeframe = signal<string>('week');
  protected timeframeOptions: GpSegmentedOption<string>[] = [
    { label: 'Day', value: 'day' },
    { label: 'Week', value: 'week', badge: 'Live' },
    { label: 'Month', value: 'month' },
    { label: 'Quarter', value: 'quarter' }
  ];

  // Sparkline datasets
  protected revenueTrend = [18, 24, 21, 32, 39, 36, 48, 54, 62];
  protected latencyTrend = [44, 38, 41, 33, 29, 31, 25, 22, 19];
  protected deploysTrend = [4, 7, 5, 9, 12, 8, 14, 11, 16];

  // Code snippet
  protected sampleCode = `import { provideGpTheme } from '@generatedpixel/gp-ui';
import { GpThemeManager } from '@generatedpixel/gp-ui-theme';

// Generate an accessible Light + Dark theme from any brand color
GpThemeManager.createSeedTheme({
  id: 'brand-custom',
  name: 'Brand Custom',
  seedColor: '#0d9488',
  radiusPreset: 'rounded'
});

// Provide signal-driven theme state across your Angular 22 app
export const appConfig = {
  providers: [
    provideGpTheme({
      defaultTheme: 'obsidian',
      defaultMode: 'system',
      defaultDensity: 'comfortable',
      manager: GpThemeManager
    })
  ]
};`;

  // Upgraded Table sample data
  protected teamRows = [
    { id: 'USR-01', name: 'Ava Martinez', role: 'Staff Engineer', team: 'Platform', region: 'US-East', status: 'Active' },
    { id: 'USR-02', name: 'Liam Chen', role: 'Design Systems', team: 'UI Core', region: 'EU-West', status: 'Active' },
    { id: 'USR-03', name: 'Noah Patel', role: 'Frontend Lead', team: 'Grid', region: 'AP-South', status: 'Away' },
    { id: 'USR-04', name: 'Sofia Rossi', role: 'Security Eng', team: 'Rules', region: 'EU-Central', status: 'Active' }
  ];

  protected applyDensity(next: GpThemeDensity): void {
    this.density.set(next);
    GpThemeManager.setDensity(next, true);
  }

  protected applyPreset(themeId: string): void {
    GpThemeManager.setTheme(themeId, true);
  }

  protected applySeedTheme(): void {
    GpThemeManager.createSeedTheme(
      {
        id: 'live-oklch-seed',
        name: 'Live OKLCH Seed',
        seedColor: this.seedColor(),
        radiusPreset: this.radiusPreset()
      },
      true
    );
  }

  protected onOtpComplete(code: string): void {
    this.otpCompleted.set(code);
  }
}
