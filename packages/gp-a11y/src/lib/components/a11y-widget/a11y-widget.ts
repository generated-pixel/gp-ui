import {
  Component,
  ChangeDetectionStrategy,
  ViewEncapsulation,
  ElementRef,
  inject,
  input,
  signal,
  viewChild
} from '@angular/core';
import { GpButton, GpSegmentedControl, GpSegmentedOption } from '@generatedpixel/gp-ui';
import {
  GP_A11Y_PROFILES,
  GpA11yColorBlindFilter,
  GpA11yContrastMode,
  GpA11yCursorMode,
  GpA11ySaturation,
  GpA11yTextAlign,
  GpA11yWidgetPosition
} from '../../models/a11y.models';
import { GpA11yService } from '../../services/a11y.service';
import { GpA11yReadingGuide } from '../reading-guide/reading-guide';
import { GpA11yReadingMask } from '../reading-mask/reading-mask';

export type GpA11yWidgetTab = 'profiles' | 'content' | 'color' | 'orientation';

/**
 * First-party, token-native Accessibility Widget (`<gp-a11y-widget>`).
 * Drop into any Angular root template to provide one-click accessibility profiles,
 * typography & spacing controls, contrast & color-blindness filters, reading aids,
 * and an accessibility statement dialog. Toggle via button or `Alt+A`.
 */
@Component({
  selector: 'gp-a11y-widget',
  imports: [GpButton, GpSegmentedControl, GpA11yReadingGuide, GpA11yReadingMask],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './a11y-widget.html',
  styleUrl: './a11y-widget.scss',
  host: {
    '(document:keydown)': 'onDocumentKeydown($event)'
  }
})
export class GpA11yWidget {
  protected readonly Math = Math;
  protected readonly a11y = inject(GpA11yService);

  /** Floating trigger button corner position. */
  public readonly position = input<GpA11yWidgetPosition>('bottom-right');
  /** Accessible label for the floating trigger button. */
  public readonly triggerLabel = input<string>('Accessibility adjustments (Alt+A)');
  /** Optional custom heading inside the accessibility menu. */
  public readonly heading = input<string>('Accessibility Controls');
  /** Enable Alt+A keyboard shortcut to open/close the widget. */
  public readonly enableShortcut = input<boolean>(true);
  /** Show the floating trigger button (set false to control solely via `GpA11yService`). */
  public readonly showTrigger = input<boolean>(true);

  protected readonly triggerRef = viewChild<ElementRef<HTMLButtonElement>>('triggerBtn');
  protected readonly activeTab = signal<GpA11yWidgetTab>('profiles');
  protected readonly statementOpen = signal<boolean>(false);

  protected readonly profiles = GP_A11Y_PROFILES;

  protected readonly tabOptions: GpSegmentedOption<GpA11yWidgetTab>[] = [
    { label: 'Profiles', value: 'profiles' },
    { label: 'Content', value: 'content' },
    { label: 'Color', value: 'color' },
    { label: 'Orientation', value: 'orientation' }
  ];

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

  protected readonly saturations: GpSegmentedOption<GpA11ySaturation>[] = [
    { value: 'default', label: 'Normal' },
    { value: 'low', label: 'Low' },
    { value: 'high', label: 'High' }
  ];

  protected readonly cursors: GpSegmentedOption<GpA11yCursorMode>[] = [
    { value: 'default', label: 'Default' },
    { value: 'black', label: 'Big Black' },
    { value: 'white', label: 'Big White' }
  ];

  protected readonly alignments: GpSegmentedOption<GpA11yTextAlign>[] = [
    { value: 'default', label: 'Default' },
    { value: 'left', label: 'Left' },
    { value: 'center', label: 'Center' },
    { value: 'right', label: 'Right' }
  ];

  protected setTab(tab: GpA11yWidgetTab): void {
    this.activeTab.set(tab);
  }

  protected closePanel(): void {
    this.statementOpen.set(false);
    this.a11y.closePanel();
    this.triggerRef()?.nativeElement?.focus();
  }

  protected toggleStatement(): void {
    this.statementOpen.update((v) => !v);
  }

  protected onDocumentKeydown(event: KeyboardEvent): void {
    if (event.key === 'Escape') {
      if (this.statementOpen()) {
        event.preventDefault();
        this.statementOpen.set(false);
        return;
      }
      if (this.a11y.panelOpen()) {
        event.preventDefault();
        this.closePanel();
        return;
      }
    }

    if (this.enableShortcut() && event.altKey && !event.ctrlKey && !event.metaKey && event.key.toLowerCase() === 'a') {
      event.preventDefault();
      this.a11y.togglePanel();
    }
  }
}
