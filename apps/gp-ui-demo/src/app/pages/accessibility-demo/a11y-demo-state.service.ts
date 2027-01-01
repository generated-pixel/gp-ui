import { Injectable, signal } from '@angular/core';
import { GpA11yWidgetPosition } from '@generatedpixel/gp-a11y';

/**
 * Shared demo state allowing the /accessibility playground to live-configure
 * the global <gp-a11y-widget> mounted in App.
 */
@Injectable({ providedIn: 'root' })
export class A11yDemoStateService {
  public readonly position = signal<GpA11yWidgetPosition>('bottom-left');
  public readonly heading = signal<string>('Accessibility Controls');
  public readonly enableShortcut = signal<boolean>(true);
  public readonly showTrigger = signal<boolean>(true);
}
