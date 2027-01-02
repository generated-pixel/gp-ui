import {
  EnvironmentProviders,
  Provider,
  makeEnvironmentProviders,
  provideEnvironmentInitializer,
  inject
} from '@angular/core';
import { GpConfig, GpDirection, GpDirectionService, GpTranslationService } from './gp-config.service';
import { printGpConsoleCat } from './gp-console-cat';
import { GpTranslation } from './gp-translation.interface';
import { GpAppendToTarget } from '../overlay/append-to.interface';
import { GpIconRegistry } from '../icons/icon-registry.service';
import { GP_THEME_CONFIG, GpThemeProviderConfig, GpThemeService } from '../services/theme.service';

export interface GpUIFeature {
  readonly kind: string;
  readonly providers: (Provider | EnvironmentProviders)[];
}

export interface GpConfigOptions {
  ripple?: boolean;
  /** Default DOM container for overlays, dropdowns, and dialogs ('body', 'self', CSS selector, or element). */
  overlayAppendTo?: GpAppendToTarget;
  zIndex?: Partial<{
    modal: number;
    overlay: number;
    menu: number;
    tooltip: number;
    toast: number;
  }>;
}

/**
 * Unified bootstrap provider for the @generatedpixel/gp-ui ecosystem.
 * Composes theme, icons, translations, direction, and global config in one call.
 */
export function provideGpUI(...features: GpUIFeature[]): EnvironmentProviders {
  return makeEnvironmentProviders([
    provideEnvironmentInitializer(() => {
      printGpConsoleCat();
    }),
    ...features.flatMap((f) => f.providers)
  ]);
}

export function withGpTheme(config: GpThemeProviderConfig): GpUIFeature {
  return {
    kind: 'theme',
    providers: [
      { provide: GP_THEME_CONFIG, useValue: config },
      provideEnvironmentInitializer(() => {
        inject(GpThemeService);
      })
    ]
  };
}

export function withGpConfig(options: GpConfigOptions): GpUIFeature {
  return {
    kind: 'config',
    providers: [
      provideEnvironmentInitializer(() => {
        const cfg = inject(GpConfig);
        if (options.ripple !== undefined) {
          cfg.ripple.set(options.ripple);
        }
        if (options.overlayAppendTo !== undefined) {
          cfg.overlayAppendTo.set(options.overlayAppendTo);
        }
        if (options.zIndex) {
          cfg.zIndex.update((prev) => ({ ...prev, ...options.zIndex }));
        }
      })
    ]
  };
}

export function withGpTranslations(
  translation: Partial<GpTranslation>,
  namespaces?: Record<string, Record<string, any>>
): GpUIFeature {
  return {
    kind: 'translations',
    providers: [
      provideEnvironmentInitializer(() => {
        const svc = inject(GpTranslationService);
        svc.setTranslation(translation);
        if (namespaces) {
          for (const [ns, entries] of Object.entries(namespaces)) {
            svc.setNamespaceTranslations(ns, entries);
          }
        }
      })
    ]
  };
}

export function withGpIcons(icons: Record<string, string>): GpUIFeature {
  return {
    kind: 'icons',
    providers: [
      provideEnvironmentInitializer(() => {
        const registry = inject(GpIconRegistry);
        for (const [name, svg] of Object.entries(icons)) {
          registry.register(name, svg);
        }
      })
    ]
  };
}

export function withGpDirection(direction: GpDirection): GpUIFeature {
  return {
    kind: 'direction',
    providers: [
      provideEnvironmentInitializer(() => {
        inject(GpDirectionService).setDirection(direction);
      })
    ]
  };
}
