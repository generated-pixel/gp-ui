import { Component, ChangeDetectionStrategy, computed, inject } from '@angular/core';
import {
  GpA11yService,
  GP_A11Y_PROFILES,
  GpA11yColorBlindFilter,
  GpA11yContrastMode,
  GpA11yCursorMode,
  GpA11ySaturation,
  GpA11yTextAlign,
  GpA11yWidgetPosition
} from '@generatedpixel/gp-a11y';
import { GpButton, GpBadge } from 'gp-ui';
import { DocCode } from '../../shared/doc-code';
import { DocApiTable, DocApiProperty } from '../../shared/doc-api-table';
import { A11yDemoStateService } from './a11y-demo-state.service';

@Component({
  selector: 'app-accessibility-demo',
  imports: [GpButton, GpBadge, DocCode, DocApiTable],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="doc-section">
      <div class="doc-section-title">
        <span>&#64;generatedpixel/gp-a11y — Native Accessibility Widget &amp; Suite</span>
        <gp-badge value="NEW v1.4.0" severity="success" size="sm" />
      </div>
      <p class="doc-section-desc">
        First-party, zero-third-party-script alternative to overlay tools like accessiBe — engineered natively on
        <code>&#64;generatedpixel/gp-ui-theme</code> CSS tokens and Angular Signals. Click the floating accessibility
        button in the corner (default <code>bottom-left</code> in this demo) or press <kbd>Alt+A</kbd> to open
        <code>&lt;gp-a11y-widget&gt;</code> anywhere in the app.
      </p>

      <div class="doc-demo-box">
        <gp-button label="Open Accessibility Widget (Alt+A)" severity="primary" (onClickEvent)="a11y.openPanel()" />
        <gp-button
          label="Reset All Adjustments"
          variant="outlined"
          severity="danger"
          (onClickEvent)="a11y.resetAll()"
        />
        <span>
          Active adjustments: <strong>{{ a11y.activeCount() }}</strong>
        </span>
      </div>
    </div>

    <!-- 1. Widget Configuration Options -->
    <div class="doc-section">
      <h2 class="doc-section-title">1. &lt;gp-a11y-widget&gt; Live Configuration</h2>
      <p class="doc-section-desc">
        Configure the floating widget's corner position, trigger visibility, and <code>Alt+A</code> shortcut live.
      </p>
      <div class="doc-demo-box">
        <strong>Position:</strong>
        @for (pos of positions; track pos) {
          <gp-button
            [label]="pos"
            size="sm"
            [severity]="demoState.position() === pos ? 'primary' : 'secondary'"
            [variant]="demoState.position() === pos ? 'filled' : 'outlined'"
            (onClickEvent)="demoState.position.set(pos)"
          />
        }
      </div>
      <div class="doc-demo-box">
        <gp-button
          [label]="'Show Floating Trigger: ' + (demoState.showTrigger() ? 'ON' : 'OFF')"
          size="sm"
          [severity]="demoState.showTrigger() ? 'primary' : 'secondary'"
          [variant]="demoState.showTrigger() ? 'filled' : 'outlined'"
          (onClickEvent)="demoState.showTrigger.update(v => !v)"
        />
        <gp-button
          [label]="'Alt+A Shortcut: ' + (demoState.enableShortcut() ? 'ON' : 'OFF')"
          size="sm"
          [severity]="demoState.enableShortcut() ? 'primary' : 'secondary'"
          [variant]="demoState.enableShortcut() ? 'filled' : 'outlined'"
          (onClickEvent)="demoState.enableShortcut.update(v => !v)"
        />
      </div>
    </div>

    <!-- 2. One-Click Accessibility Profiles -->
    <div class="doc-section">
      <h2 class="doc-section-title">2. One-Click Accessibility Profiles</h2>
      <p class="doc-section-desc">
        Each profile applies a curated bundle of adjustments simultaneously. Click an active profile again to reset.
      </p>
      <div class="doc-demo-box" style="align-items: stretch">
        @for (profile of profiles; track profile.id) {
          <gp-button
            [label]="profile.label"
            [title]="profile.description"
            [severity]="a11y.activeProfile() === profile.id ? 'primary' : 'secondary'"
            [variant]="a11y.activeProfile() === profile.id ? 'filled' : 'outlined'"
            (onClickEvent)="a11y.toggleProfile(profile.id)"
          />
        }
      </div>
    </div>

    <!-- 3. Content & Typography Adjustments -->
    <div class="doc-section">
      <h2 class="doc-section-title">3. Content &amp; Typography Adjustments</h2>
      <div class="doc-demo-box">
        <span>Text Size: <strong>{{ Math.round(a11y.preferences().fontScale * 100) }}%</strong></span>
        <gp-button label="−" size="sm" variant="outlined" ariaLabel="Decrease text size" (onClickEvent)="a11y.stepFontScale(-0.1)" />
        <gp-button label="+" size="sm" variant="outlined" ariaLabel="Increase text size" (onClickEvent)="a11y.stepFontScale(0.1)" />

        <span>Line Height: <strong>{{ Math.round(a11y.preferences().lineHeightScale * 100) }}%</strong></span>
        <gp-button label="−" size="sm" variant="outlined" ariaLabel="Decrease line height" (onClickEvent)="a11y.stepLineHeight(-0.15)" />
        <gp-button label="+" size="sm" variant="outlined" ariaLabel="Increase line height" (onClickEvent)="a11y.stepLineHeight(0.15)" />

        <span>Letter Spacing: <strong>{{ a11y.preferences().letterSpacing }}em</strong></span>
        <gp-button label="−" size="sm" variant="outlined" ariaLabel="Decrease letter spacing" (onClickEvent)="a11y.stepLetterSpacing(-0.025)" />
        <gp-button label="+" size="sm" variant="outlined" ariaLabel="Increase letter spacing" (onClickEvent)="a11y.stepLetterSpacing(0.025)" />

        <span>Word Spacing: <strong>{{ a11y.preferences().wordSpacing }}em</strong></span>
        <gp-button label="−" size="sm" variant="outlined" ariaLabel="Decrease word spacing" (onClickEvent)="a11y.stepWordSpacing(-0.05)" />
        <gp-button label="+" size="sm" variant="outlined" ariaLabel="Increase word spacing" (onClickEvent)="a11y.stepWordSpacing(0.05)" />
      </div>

      <div class="doc-demo-box">
        <gp-button
          label="Dyslexia Font"
          size="sm"
          [severity]="a11y.preferences().dyslexiaFont ? 'primary' : 'secondary'"
          [variant]="a11y.preferences().dyslexiaFont ? 'filled' : 'outlined'"
          (onClickEvent)="a11y.update('dyslexiaFont', !a11y.preferences().dyslexiaFont)"
        />
        <gp-button
          label="Highlight Links"
          size="sm"
          [severity]="a11y.preferences().highlightLinks ? 'primary' : 'secondary'"
          [variant]="a11y.preferences().highlightLinks ? 'filled' : 'outlined'"
          (onClickEvent)="a11y.update('highlightLinks', !a11y.preferences().highlightLinks)"
        />
        <gp-button
          label="Highlight Headings"
          size="sm"
          [severity]="a11y.preferences().highlightHeadings ? 'primary' : 'secondary'"
          [variant]="a11y.preferences().highlightHeadings ? 'filled' : 'outlined'"
          (onClickEvent)="a11y.update('highlightHeadings', !a11y.preferences().highlightHeadings)"
        />
        <gp-button
          label="Hide Images"
          size="sm"
          [severity]="a11y.preferences().hideImages ? 'primary' : 'secondary'"
          [variant]="a11y.preferences().hideImages ? 'filled' : 'outlined'"
          (onClickEvent)="a11y.update('hideImages', !a11y.preferences().hideImages)"
        />
      </div>

      <div class="doc-demo-box">
        <strong>Text Alignment:</strong>
        @for (a of alignments; track a.value) {
          <gp-button
            [label]="a.label"
            size="sm"
            [severity]="a11y.preferences().textAlign === a.value ? 'primary' : 'secondary'"
            [variant]="a11y.preferences().textAlign === a.value ? 'filled' : 'outlined'"
            (onClickEvent)="a11y.update('textAlign', a.value)"
          />
        }
      </div>
    </div>

    <!-- 4. Color, Contrast & Color-Blindness Filters -->
    <div class="doc-section">
      <h2 class="doc-section-title">4. Color, Contrast &amp; Color-Blindness Filters</h2>
      <div class="doc-demo-box">
        <strong>Contrast:</strong>
        @for (mode of contrastModes; track mode.value) {
          <gp-button
            [label]="mode.label"
            size="sm"
            [severity]="a11y.preferences().contrastMode === mode.value ? 'primary' : 'secondary'"
            [variant]="a11y.preferences().contrastMode === mode.value ? 'filled' : 'outlined'"
            (onClickEvent)="a11y.update('contrastMode', mode.value)"
          />
        }
      </div>
      <div class="doc-demo-box">
        <strong>Color-Blindness Filter:</strong>
        @for (f of colorBlindFilters; track f.value) {
          <gp-button
            [label]="f.label"
            size="sm"
            [severity]="a11y.preferences().colorBlindFilter === f.value ? 'primary' : 'secondary'"
            [variant]="a11y.preferences().colorBlindFilter === f.value ? 'filled' : 'outlined'"
            (onClickEvent)="a11y.update('colorBlindFilter', f.value)"
          />
        }
      </div>
      <div class="doc-demo-box">
        <strong>Saturation:</strong>
        @for (s of saturations; track s.value) {
          <gp-button
            [label]="s.label"
            size="sm"
            [severity]="a11y.preferences().saturation === s.value ? 'primary' : 'secondary'"
            [variant]="a11y.preferences().saturation === s.value ? 'filled' : 'outlined'"
            (onClickEvent)="a11y.update('saturation', s.value)"
          />
        }
      </div>
    </div>

    <!-- 5. Orientation, Motor & Reading Aids -->
    <div class="doc-section">
      <h2 class="doc-section-title">5. Orientation, Motor &amp; Reading Aids</h2>
      <div class="doc-demo-box">
        <gp-button
          label="Pause Animations"
          size="sm"
          [severity]="a11y.preferences().pauseAnimations ? 'primary' : 'secondary'"
          [variant]="a11y.preferences().pauseAnimations ? 'filled' : 'outlined'"
          (onClickEvent)="a11y.update('pauseAnimations', !a11y.preferences().pauseAnimations)"
        />
        <gp-button
          label="Enhanced Focus Ring"
          size="sm"
          [severity]="a11y.preferences().enhancedFocus ? 'primary' : 'secondary'"
          [variant]="a11y.preferences().enhancedFocus ? 'filled' : 'outlined'"
          (onClickEvent)="a11y.update('enhancedFocus', !a11y.preferences().enhancedFocus)"
        />
        <gp-button
          label="Reading Guide"
          size="sm"
          [severity]="a11y.preferences().readingGuide ? 'primary' : 'secondary'"
          [variant]="a11y.preferences().readingGuide ? 'filled' : 'outlined'"
          (onClickEvent)="a11y.update('readingGuide', !a11y.preferences().readingGuide)"
        />
        <gp-button
          label="Reading Mask"
          size="sm"
          [severity]="a11y.preferences().readingMask ? 'primary' : 'secondary'"
          [variant]="a11y.preferences().readingMask ? 'filled' : 'outlined'"
          (onClickEvent)="a11y.update('readingMask', !a11y.preferences().readingMask)"
        />
      </div>
      <div class="doc-demo-box">
        <strong>Cursor Size:</strong>
        @for (c of cursors; track c.value) {
          <gp-button
            [label]="c.label"
            size="sm"
            [severity]="a11y.preferences().largeCursor === c.value ? 'primary' : 'secondary'"
            [variant]="a11y.preferences().largeCursor === c.value ? 'filled' : 'outlined'"
            (onClickEvent)="a11y.update('largeCursor', c.value)"
          />
        }
      </div>
    </div>

    <!-- 6. Live Preferences JSON & Setup -->
    <div class="doc-section">
      <h2 class="doc-section-title">6. Live Preferences State &amp; Setup</h2>
      <doc-code [code]="livePrefsJson()" language="json" />
      <div style="margin-top: 1rem">
        <doc-code [code]="installSnippet" language="typescript" />
      </div>
    </div>

    <!-- 7. API Reference -->
    <div class="doc-section">
      <doc-api-table title="<gp-a11y-widget> Inputs" [properties]="widgetApi" />
      <doc-api-table title="provideGpA11y(config) Options" [properties]="configApi" />
    </div>
  `
})
export class AccessibilityDemoPage {
  protected readonly Math = Math;
  protected readonly a11y = inject(GpA11yService);
  protected readonly demoState = inject(A11yDemoStateService);
  protected readonly profiles = GP_A11Y_PROFILES;

  protected readonly positions: GpA11yWidgetPosition[] = ['bottom-left', 'bottom-right', 'top-left', 'top-right'];

  protected readonly contrastModes: { value: GpA11yContrastMode; label: string }[] = [
    { value: 'default', label: 'Default' },
    { value: 'high-contrast', label: 'High Contrast' },
    { value: 'dark-contrast', label: 'Dark Contrast' },
    { value: 'light-contrast', label: 'Light Contrast' },
    { value: 'monochrome', label: 'Monochrome' },
    { value: 'invert', label: 'Invert Colors' }
  ];

  protected readonly colorBlindFilters: { value: GpA11yColorBlindFilter; label: string }[] = [
    { value: 'none', label: 'None' },
    { value: 'protanopia', label: 'Protanopia' },
    { value: 'deuteranopia', label: 'Deuteranopia' },
    { value: 'tritanopia', label: 'Tritanopia' }
  ];

  protected readonly saturations: { value: GpA11ySaturation; label: string }[] = [
    { value: 'default', label: 'Normal' },
    { value: 'low', label: 'Low' },
    { value: 'high', label: 'High' }
  ];

  protected readonly cursors: { value: GpA11yCursorMode; label: string }[] = [
    { value: 'default', label: 'Default' },
    { value: 'black', label: 'Big Black' },
    { value: 'white', label: 'Big White' }
  ];

  protected readonly alignments: { value: GpA11yTextAlign; label: string }[] = [
    { value: 'default', label: 'Default' },
    { value: 'left', label: 'Left' },
    { value: 'center', label: 'Center' },
    { value: 'right', label: 'Right' }
  ];

  protected readonly livePrefsJson = computed(() => JSON.stringify(this.a11y.preferences(), null, 2));

  protected readonly widgetApi: DocApiProperty[] = [
    {
      name: 'position',
      type: "'bottom-right' | 'bottom-left' | 'top-right' | 'top-left'",
      default: "'bottom-right'",
      description: 'Corner where the floating trigger button and dialog panel anchor.'
    },
    {
      name: 'heading',
      type: 'string',
      default: "'Accessibility Controls'",
      description: 'Title displayed in the accessibility dialog header.'
    },
    {
      name: 'triggerLabel',
      type: 'string',
      default: "'Accessibility adjustments (Alt+A)'",
      description: 'Accessible aria-label for the floating trigger button.'
    },
    {
      name: 'enableShortcut',
      type: 'boolean',
      default: 'true',
      description: 'Enables the Alt+A keyboard shortcut to toggle the accessibility menu.'
    },
    {
      name: 'showTrigger',
      type: 'boolean',
      default: 'true',
      description: 'Renders the floating trigger button. Set to false to trigger purely via GpA11yService.'
    }
  ];

  protected readonly configApi: DocApiProperty[] = [
    {
      name: 'storageKey',
      type: 'string | null',
      default: "'gp-a11y-preferences-v1'",
      description: 'LocalStorage persistence key. Pass null to disable persistence.'
    },
    {
      name: 'storage',
      type: 'GpA11yStorageAdapter',
      default: 'window.localStorage',
      description: 'Optional custom storage adapter (sessionStorage, user profile API, etc.).'
    },
    {
      name: 'organizationName',
      type: 'string',
      default: 'undefined',
      description: 'Organization or application name shown in the Accessibility Statement.'
    },
    {
      name: 'contactEmail',
      type: 'string',
      default: 'undefined',
      description: 'Support email linked inside the Accessibility Statement.'
    },
    {
      name: 'statementUrl',
      type: 'string',
      default: 'undefined',
      description: 'Optional external URL for your full Accessibility Statement.'
    },
    {
      name: 'defaults',
      type: 'Partial<GpA11yPreferences>',
      default: 'GP_A11Y_DEFAULT_PREFERENCES',
      description: 'Initial preference overrides merged before saved user preferences.'
    }
  ];

  protected readonly installSnippet = `// app.config.ts
import { provideGpA11y } from '@generatedpixel/gp-a11y';

export const appConfig = {
  providers: [
    provideGpA11y({
      organizationName: 'Generated Pixel',
      contactEmail: 'hello@generatedpixel.dev'
    })
  ]
};

// styles.scss
@import '@generatedpixel/gp-a11y/styles.css';

// app.html
<gp-a11y-skip-links />
<gp-a11y-widget position="bottom-left" />`;
}
