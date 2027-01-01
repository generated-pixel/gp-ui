import { Component, ChangeDetectionStrategy, ViewEncapsulation, signal, inject, input } from '@angular/core';
import { GpThemeService, GpUiThemeDensity, GpUiThemeMode } from '../../../services/theme.service';
import { GpDirectionService } from '../../../config/gp-config.service';
import { GpOverlayStackService } from '../../../overlay/overlay-stack.service';
import { GpCommandPaletteService } from '../command-palette/command-palette.service';
import { GpIcon } from '../../../icons/icon';

/**
 * Unified floating developer panel for inspecting and toggling gp-ui theme, density, RTL,
 * overlay stack, and registered commands at runtime. Toggle via button or Ctrl+Shift+G.
 */
@Component({
  selector: 'gp-devtools',
  imports: [GpIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './devtools.html',
  styleUrl: './devtools.scss',
  host: {
    '(document:keydown)': 'onKeydown($event)'
  }
})
export class GpDevTools {
  protected readonly themeService = inject(GpThemeService);
  protected readonly directionService = inject(GpDirectionService);
  protected readonly overlayStack = inject(GpOverlayStackService);
  protected readonly commandPalette = inject(GpCommandPaletteService);

  public enabled = input<boolean>(true);
  public open = signal<boolean>(false);

  protected readonly modes: GpUiThemeMode[] = ['light', 'dark', 'system'];
  protected readonly densities: GpUiThemeDensity[] = ['compact', 'comfortable', 'spacious'];

  public toggle(): void {
    this.open.update((v) => !v);
  }

  public setMode(mode: GpUiThemeMode): void {
    this.themeService.setMode(mode);
  }

  public setDensity(density: GpUiThemeDensity): void {
    this.themeService.setDensity(density);
  }

  public toggleDirection(): void {
    this.directionService.toggle();
  }

  public onKeydown(event: KeyboardEvent): void {
    if (!this.enabled()) {
      return;
    }
    if (event.key === 'Escape' && this.open()) {
      event.preventDefault();
      this.open.set(false);
      return;
    }
    if ((event.ctrlKey || event.metaKey) && event.shiftKey && event.key.toLowerCase() === 'g') {
      event.preventDefault();
      this.toggle();
    }
  }
}
