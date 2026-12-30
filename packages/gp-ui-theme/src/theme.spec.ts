import {
  GpThemeManager,
  baseTheme,
  extendTheme,
  modeTokensToCssVars,
  themeToCss,
  exportToW3C,
  defaultTheme,
  oceanTheme,
  emeraldTheme,
  sunsetTheme,
  amethystTheme,
  roseTheme,
  nordTheme,
  cyberpunkTheme,
  prideTheme,
  prismTheme,
  coreDeltaThemes,
  prideDeltaTheme,
  deltaThemeToCss,
  createDeltaSeedTheme,
  getThemeBootstrapScript,
  GP_CANONICAL_TOKENS,
  defaultPrimitives
} from './index';

describe('TypeScript & JSON Theme Architecture', () => {
  beforeEach(() => {
    GpThemeManager.resetCustomTokens();
  });

  describe('baseTheme structure', () => {
    it('should have complete primitives defined', () => {
      expect(baseTheme.primitives).toBeDefined();
      expect(baseTheme.primitives.colors.indigo[500]).toBe('#6366f1');
      expect(baseTheme.primitives.typography.fontSize.base).toBe('1rem');
      expect(baseTheme.primitives.borderRadius.base).toBe('6px');
      expect(baseTheme.primitives.transitions.duration.normal).toBe('150ms');
    });

    it('should have complete light and dark semantic tokens', () => {
      expect(baseTheme.light.semantic.primary.main).toBe('#4f46e5');
      expect(baseTheme.light.semantic.surfaces.ground).toBe('#f8fafc');
      expect(baseTheme.light.semantic.text.primary).toBe('#1e293b');

      expect(baseTheme.dark.semantic.primary.main).toBe('#818cf8');
      expect(baseTheme.dark.semantic.surfaces.ground).toBe('#0b0f19');
      expect(baseTheme.dark.semantic.text.primary).toBe('#f8fafc');
    });

    it('should have component styles for light and dark', () => {
      expect(baseTheme.light.components?.button?.height).toBe('2.5rem');
      expect(baseTheme.light.components?.input?.bg).toBe('#ffffff');

      expect(baseTheme.dark.components?.button?.height).toBe('2.5rem');
      expect(baseTheme.dark.components?.input?.bg).toBe('#0f172a');
    });
  });

  describe('extendTheme', () => {
    it('should create a new theme by overriding only specific tokens and inheriting the rest', () => {
      const customTheme = extendTheme({
        id: 'gold-custom',
        name: 'Gold Custom',
        light: {
          semantic: {
            primary: {
              main: '#eab308',
              text: '#000000',
              hover: '#ca8a04',
              active: '#a16207',
              light: '#fef9c3'
            }
          }
        },
        dark: {
          semantic: {
            primary: {
              main: '#fde047',
              text: '#000000',
              hover: '#fef08a',
              active: '#fef9c3',
              light: 'rgba(234, 179, 8, 0.2)'
            }
          }
        }
      });

      expect(customTheme.id).toBe('gold-custom');
      expect(customTheme.name).toBe('Gold Custom');
      // Overridden tokens
      expect(customTheme.light.semantic.primary.main).toBe('#eab308');
      expect(customTheme.dark.semantic.primary.main).toBe('#fde047');
      // Inherited tokens from baseTheme
      expect(customTheme.light.semantic.surfaces.ground).toBe(baseTheme.light.semantic.surfaces.ground);
      expect(customTheme.dark.semantic.surfaces.ground).toBe(baseTheme.dark.semantic.surfaces.ground);
      expect(customTheme.primitives.typography.fontSize.base).toBe('1rem');
      expect(customTheme.light.components?.button?.height).toBe('2.5rem');
    });
  });

  describe('CSS Compiler', () => {
    it('should convert theme tokens to CSS variable map', () => {
      const lightVars = modeTokensToCssVars(defaultTheme, 'light');
      expect(lightVars['--gp-primary']).toBe('#4f46e5');
      expect(lightVars['--gp-surface-ground']).toBe('#f8fafc');
      expect(lightVars['--gp-text-color']).toBe('#1e293b');
      expect(lightVars['--gp-button-height']).toBe('2.5rem');
      expect(lightVars['--gp-input-bg']).toBe('#ffffff');
      expect(lightVars['--gp-autocomplete-dropdown-width']).toBe('2.25rem');
      expect(lightVars['--gp-autocomplete-dropdown-background']).toBe('#f1f5f9');
      expect(lightVars['--gp-dialog-header-font-size']).toBe('1.25rem');
      expect(lightVars['--gp-table-header-background']).toBe('#f8fafc');

      const darkVars = modeTokensToCssVars(defaultTheme, 'dark');
      expect(darkVars['--gp-primary']).toBe('#818cf8');
      expect(darkVars['--gp-surface-ground']).toBe('#0b0f19');
      expect(darkVars['--gp-text-color']).toBe('#f8fafc');
      expect(darkVars['--gp-input-bg']).toBe('#0f172a');
      expect(darkVars['--gp-autocomplete-dropdown-background']).toBe('#1e293b');
      expect(darkVars['--gp-dialog-background']).toBe('#1e293b');
      expect(darkVars['--gp-table-header-background']).toBe('#111827');
    });

    it('should provide inherited component token defaults for every component family', () => {
      const vars = modeTokensToCssVars(defaultTheme, 'light');

      expect(vars['--gp-input-number-button-background']).toBe('transparent');
      expect(vars['--gp-input-number-button-width']).toBe('1.75rem');
      expect(vars['--gp-date-picker-panel-background']).toBe('#ffffff');
      expect(vars['--gp-date-picker-selected-background']).toBe('#4f46e5');
      expect(vars['--gp-menu-background']).toBe('#ffffff');
      expect(vars['--gp-tree-background']).toBe('#ffffff');
      expect(vars['--gp-progress-bar-background']).toBe('#ffffff');
      expect(vars['--gp-image-background']).toBe('#ffffff');
      expect(vars['--gp-dialog-border-radius']).toBe('8px');

      const customTheme = extendTheme({
        id: 'component-token-test',
        name: 'Component Token Test',
        light: {
          components: {
            menu: { background: '#111827' },
            inputNumber: { buttonWidth: '2rem' },
            datePicker: { selectedBackground: '#be123c' }
          }
        }
      });
      const customVars = modeTokensToCssVars(customTheme, 'light');

      expect(customVars['--gp-menu-background']).toBe('#111827');
      expect(customVars['--gp-menu-border-radius']).toBe('6px');
      expect(customVars['--gp-input-number-button-width']).toBe('2rem');
      expect(customVars['--gp-date-picker-selected-background']).toBe('#be123c');
      expect(customVars['--gp-date-picker-panel-shadow']).toBe(baseTheme.light.semantic.shadows.lg);
    });

    it('should generate complete CSS rules with selector scoping and dark mode media queries', () => {
      const css = themeToCss(oceanTheme);
      expect(css).toContain('data-gp-theme="ocean"');
      expect(css).toContain('data-gp-mode="light"');
      expect(css).toContain('data-gp-mode="dark"');
      expect(css).toContain('@media (prefers-color-scheme: dark)');
      expect(css).toContain('--gp-primary: #0891b2;');
      expect(css).toContain('--gp-primary: #22d3ee;');
    });
  });

  describe('Theme Presets', () => {
    it('should include all 8 built-in themes created via extendTheme', () => {
      const presets = [
        defaultTheme,
        oceanTheme,
        emeraldTheme,
        sunsetTheme,
        amethystTheme,
        roseTheme,
        nordTheme,
        cyberpunkTheme
      ];

      expect(presets.length).toBe(8);
      presets.forEach((p) => {
        expect(p.id).toBeDefined();
        expect(p.name).toBeDefined();
        expect(p.light.semantic.primary.main).toBeDefined();
        expect(p.dark.semantic.primary.main).toBeDefined();
        expect(p.light.semantic.surfaces.ground).toBeDefined();
        expect(p.dark.semantic.surfaces.ground).toBeDefined();
      });
    });
  });

  describe('GpThemeManager Integration', () => {
    it('should return complete theme definition objects', () => {
      GpThemeManager.initSystemTheme();
      const def = GpThemeManager.getThemeDefinition('ocean');
      expect(def.id).toBe('ocean');
      expect(def.light.semantic.primary.main).toBe('#0891b2');
    });

    it('should dynamically register and apply custom themes at runtime', () => {
      const registered = GpThemeManager.registerTheme({
        id: 'runtime-emerald',
        name: 'Runtime Emerald',
        light: {
          semantic: {
            primary: {
              main: '#10b981',
              text: '#ffffff',
              hover: '#059669',
              active: '#047857',
              light: '#ecfdf5'
            }
          }
        },
        dark: {
          semantic: {
            primary: {
              main: '#34d399',
              text: '#022c22',
              hover: '#6ee7b7',
              active: '#a7f3d0',
              light: 'rgba(16, 185, 129, 0.2)'
            }
          }
        }
      });

      expect(registered.id).toBe('runtime-emerald');
      GpThemeManager.setTheme('runtime-emerald', false);
      expect(GpThemeManager.getThemeName()).toBe('runtime-emerald');

      const retrieved = GpThemeManager.getThemeDefinition('runtime-emerald');
      expect(retrieved.light.semantic.primary.main).toBe('#10b981');
      // Inherited from baseTheme
      expect(retrieved.light.components?.button?.height).toBe('2.5rem');
    });

    it('should only inject the base theme up front and load the active preset on demand', () => {
      document.head.innerHTML = '';

      GpThemeManager.initSystemTheme('default', 'light');

      const initialIds = [...document.querySelectorAll('style[data-gp-theme-id]')].map((style) =>
        style.getAttribute('data-gp-theme-id')
      );

      expect(initialIds).toContain('default');
      expect(initialIds).not.toContain('ocean');

      GpThemeManager.setTheme('ocean', false);

      const loadedIds = [...document.querySelectorAll('style[data-gp-theme-id]')].map((style) =>
        style.getAttribute('data-gp-theme-id')
      );

      expect(loadedIds).toContain('default');
      expect(loadedIds).toContain('ocean');
    });

    it('should switch mode and notify subscribers', () => {
      let stateSnapshot: any = null;
      const unsub = GpThemeManager.onChange((s) => {
        stateSnapshot = s;
      });

      GpThemeManager.setTheme('sunset', false);
      expect(stateSnapshot.theme).toBe('sunset');

      GpThemeManager.setMode('dark', false);
      expect(stateSnapshot.activeMode).toBe('dark');
      expect(stateSnapshot.isDark).toBe(true);

      GpThemeManager.toggleMode();
      expect(stateSnapshot.activeMode).toBe('light');
      expect(stateSnapshot.isDark).toBe(false);

      unsub();
    });

    it('should resolve W3C token aliases in component definitions', () => {
      const aliasTheme = extendTheme({
        id: 'alias-test',
        name: 'Alias Test',
        light: {
          semantic: baseTheme.light.semantic,
          components: {
            button: {
              background: '{semantic.primary.main}',
              borderRadius: '{primitives.borderRadius.md}'
            }
          }
        }
      });

      const vars = modeTokensToCssVars(aliasTheme, 'light');
      expect(vars['--gp-button-background']).toBe('#4f46e5');
      expect(vars['--gp-button-border-radius']).toBe('8px');
    });

    it('should format component tokens correctly using setComponentToken', () => {
      GpThemeManager.setComponentToken('dialog', 'header.fontSize', '1.5rem');
      expect(document.documentElement.style.getPropertyValue('--gp-dialog-header-font-size')).toBe('1.5rem');

      GpThemeManager.setComponentTokens('autocomplete', { dropdown: { width: '3rem' } });
      expect(document.documentElement.style.getPropertyValue('--gp-autocomplete-dropdown-width')).toBe('3rem');
    });

    it('should emit elevation tiers, density rules, reduced-motion, and optional @layer gp-theme', () => {
      const vars = modeTokensToCssVars(defaultTheme, 'light');
      expect(vars['--gp-surface-0']).toBe(defaultTheme.light.semantic.surfaces.ground);
      expect(vars['--gp-surface-2']).toBe(defaultTheme.light.semantic.surfaces.card);
      expect(vars['--gp-duration-instant']).toBe('75ms');
      expect(vars['--gp-density-scale']).toBe('1');

      const layeredCss = themeToCss(defaultTheme, { useLayer: true });
      expect(layeredCss).toContain('@layer gp-theme {');
      expect(layeredCss).toContain('[data-gp-density="comfortable"]');
      expect(layeredCss).toContain('[data-gp-theme][data-gp-density="compact"]');
      expect(layeredCss).toContain('@media (prefers-reduced-motion: reduce)');

      // Non-default themes should NOT reset density vars so scoped density overrides take effect
      const oceanVars = modeTokensToCssVars(oceanTheme, 'light');
      expect(oceanVars['--gp-density-scale']).toBeUndefined();
      expect(oceanVars['--gp-control-height-md']).toBeUndefined();

      // W3C DTCG density tokens emit numeric values
      const dtcg = JSON.parse(exportToW3C(defaultTheme));
      expect(dtcg.dimension.density.compact.$value).toBe(0.85);
      expect(dtcg.dimension.density.comfortable.$value).toBe(1);
      expect(dtcg.dimension.density.spacious.$value).toBe(1.15);
    });

    it('should manage density and create/register OKLCH seed themes at runtime', () => {
      GpThemeManager.setDensity('compact', false);
      expect(GpThemeManager.getDensity()).toBe('compact');
      expect(document.documentElement.getAttribute('data-gp-density')).toBe('compact');
      expect(GpThemeManager.getState().density).toBe('compact');

      const seedDef = GpThemeManager.createSeedTheme(
        { id: 'brand-cobalt', name: 'Brand Cobalt', seedColor: '#2563eb' },
        true
      );
      expect(seedDef.id).toBe('brand-cobalt');
      expect(GpThemeManager.getThemeName()).toBe('brand-cobalt');
      expect(document.getElementById('gp-theme-brand-cobalt')).not.toBeNull();

      GpThemeManager.setDensity('comfortable', false);
    });

    it('should include the new obsidian, slate, sand, pride, and prism presets', () => {
      const ids = GpThemeManager.BUILT_IN_THEMES.map((t) => t.id);
      expect(ids).toContain('obsidian');
      expect(ids).toContain('slate');
      expect(ids).toContain('sand');
      expect(ids).toContain('pride');
      expect(ids).toContain('prism');
      expect(prideTheme.light.semantic.primary.main).toBe('#9333ea');
      expect(prideTheme.dark.semantic.primary.main).toBe('#5bcefa');
      expect(prismTheme.light.semantic.primary.main).toBe('#c27803');
      expect(prismTheme.dark.semantic.primary.main).toBe('#f5b74f');
    });

    it('should compile compact v1.3.0 delta themes with light-dark() and @layer gp.theme', () => {
      expect(coreDeltaThemes.map((t) => t.id)).toEqual([
        'default',
        'prism',
        'pride',
        'obsidian',
        'high-contrast'
      ]);

      const prideCss = deltaThemeToCss(prideDeltaTheme);
      expect(prideCss).toContain('@layer gp.reset, gp.tokens, gp.theme, gp.compat, gp.components, gp.utilities;');
      expect(prideCss).toContain('@layer gp.theme {');
      expect(prideCss).toContain('light-dark(#9333ea, #5bcefa)');
      expect(prideCss.length).toBeLessThan(2500);

      const seedDelta = createDeltaSeedTheme({
        id: 'delta-cobalt',
        name: 'Delta Cobalt',
        seedColor: '#2563eb'
      });
      const seedCss = deltaThemeToCss(seedDelta);
      expect(seedCss).toContain("[data-gp-theme='delta-cobalt']");
      expect(seedCss.length).toBeLessThan(2000);

      GpThemeManager.applyDeltaTheme(seedDelta, false);
      expect(GpThemeManager.getThemeName()).toBe('delta-cobalt');
      expect(document.getElementById('gp-theme-delta-delta-cobalt')).not.toBeNull();
    });

    it('should generate a zero-FOUC SSR bootstrap script and expose canonical token manifest', () => {
      const script = getThemeBootstrapScript({ defaultTheme: 'prism', defaultMode: 'dark' });
      expect(script).toContain('gp-theme-name');
      expect(script).toContain('"prism"');
      expect(script).toContain('data-gp-theme');
      expect(script).toContain('data-gp-mode');

      expect(GP_CANONICAL_TOKENS.layers).toContain('gp.tokens');
      expect(GP_CANONICAL_TOKENS.colors['primary']).toBe('var(--gp-color-primary)');
    });
  });
});
