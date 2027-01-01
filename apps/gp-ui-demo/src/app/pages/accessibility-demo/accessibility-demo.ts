import { Component, ChangeDetectionStrategy, inject } from '@angular/core';
import { GpA11yService, GP_A11Y_PROFILES } from '@generatedpixel/gp-a11y';
import { GpButton, GpBadge } from 'gp-ui';
import { DocCode } from '../../shared/doc-code';

@Component({
  selector: 'app-accessibility-demo',
  imports: [GpButton, GpBadge, DocCode],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="doc-section">
      <div class="doc-section-title">
        <span>&#64;generatedpixel/gp-a11y — Native Accessibility Suite</span>
        <gp-badge value="NEW v1.4.0" severity="success" size="sm" />
      </div>
      <p class="doc-section-desc">
        Our first-party, zero-third-party-script alternative to overlay tools like accessiBe — engineered directly on
        <code>&#64;generatedpixel/gp-ui-theme</code> CSS tokens and Angular Signals. Click the floating accessibility
        button in the bottom-right corner (or press <kbd>Alt+A</kbd>) to try it live across the entire demo site!
      </p>

      <div class="doc-demo-box">
        <gp-button label="Open Accessibility Widget (Alt+A)" severity="primary" (onClickEvent)="a11y.openPanel()" />
        <gp-button label="Reset All Adjustments" variant="outlined" severity="secondary" (onClickEvent)="a11y.resetAll()" />
        <span>Active adjustments: <strong>{{ a11y.activeCount() }}</strong></span>
      </div>

      <h3>One-Click Accessibility Profiles</h3>
      <div class="doc-demo-box">
        @for (profile of profiles; track profile.id) {
          <gp-button
            [label]="profile.label"
            [severity]="a11y.activeProfile() === profile.id ? 'primary' : 'secondary'"
            [variant]="a11y.activeProfile() === profile.id ? 'filled' : 'outlined'"
            (onClickEvent)="a11y.toggleProfile(profile.id)"
          />
        }
      </div>

      <doc-code [code]="installSnippet" language="typescript" />
    </div>
  `
})
export class AccessibilityDemoPage {
  protected readonly a11y = inject(GpA11yService);
  protected readonly profiles = GP_A11Y_PROFILES;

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

// app.html
<gp-a11y-skip-links />
<gp-a11y-widget position="bottom-right" />`;
}
