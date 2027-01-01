import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import {
  provideGpUI,
  withGpConfig,
  withGpDirection,
  withGpIcons,
  withGpTranslations,
  GpConfig,
  GpDirectionService,
  GpIcon,
  GpIconRegistry,
  GpTranslationService,
  GpLiveAnnouncerService,
  GpPlatformService,
  GpOverlayStackService,
  GpThemeService,
  GpReactiveDataSource,
  GpSelectionModel,
  GpDevTools,
  GpButton,
  GpSwitch,
  GpInputText,
  GpFormDirective,
  GpButtonHarness,
  GpSwitchHarness
} from '../public-api';

describe('gp-ui Ecosystem Cohesion Services & Components', () => {
  it('bootstraps config, translations, namespaces, icons, and direction via provideGpUI()', () => {
    TestBed.configureTestingModule({
      providers: [
        provideGpUI(
          withGpConfig({ ripple: false, zIndex: { modal: 1500 } }),
          withGpDirection('rtl'),
          withGpIcons({ 'custom-bolt': '<path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>' }),
          withGpTranslations({ close: 'Fermer' }, { grid: { emptyTitle: 'Grille vide' } })
        )
      ]
    });

    const config = TestBed.inject(GpConfig);
    const dir = TestBed.inject(GpDirectionService);
    const icons = TestBed.inject(GpIconRegistry);
    const i18n = TestBed.inject(GpTranslationService);

    expect(config.ripple()).toBe(false);
    expect(config.zIndex().modal).toBe(1500);
    expect(dir.dir()).toBe('rtl');
    expect(icons.get('custom-bolt')).toContain('<path');
    expect(i18n.get('close')).toBe('Fermer');
    expect(i18n.getNamespace<{ emptyTitle: string }>('grid').emptyTitle).toBe('Grille vide');

    // Reset direction back to ltr
    dir.setDirection('ltr');
  });

  it('tracks topmost overlay and invokes closeTop via GpOverlayStackService', () => {
    TestBed.configureTestingModule({});
    const stack = TestBed.inject(GpOverlayStackService);
    let closedTop = false;

    stack.push('dialog-1');
    stack.push('popover-2', () => {
      closedTop = true;
    });

    expect(stack.count()).toBe(2);
    expect(stack.isTopmost('dialog-1')).toBe(false);
    expect(stack.isTopmost('popover-2')).toBe(true);

    stack.closeTop();
    expect(closedTop).toBe(true);
    stack.pop('popover-2', false);
    expect(stack.isTopmost('dialog-1')).toBe(true);
    stack.pop('dialog-1', false);
    expect(stack.count()).toBe(0);
  });

  it('provides SSR-safe platform helpers, live announcer, and densityScale', () => {
    TestBed.configureTestingModule({});
    const platform = TestBed.inject(GpPlatformService);
    const announcer = TestBed.inject(GpLiveAnnouncerService);
    const theme = TestBed.inject(GpThemeService);

    expect(platform.isBrowser).toBe(true);
    announcer.announce('Grid updated');
    expect(document.querySelector('.gp-live-announcer-region')).not.toBeNull();
    announcer.clear();

    theme.setDensity('compact', false);
    expect(theme.densityScale()).toBe(0.85);
    theme.setDensity('spacious', false);
    expect(theme.densityScale()).toBe(1.15);
    theme.setDensity('comfortable', false);
    expect(theme.densityScale()).toBe(1);
  });

  it('resolves reactive data sources and manages selection ranges', () => {
    const ds = new GpReactiveDataSource<string[]>(of(['A', 'B', 'C']));
    expect(ds.data()).toEqual(['A', 'B', 'C']);
    expect(ds.loading()).toBe(false);
    ds.disconnect();

    const liveSig = signal<string[]>(['X']);
    const sigDs = new GpReactiveDataSource<string[]>(liveSig);
    expect(sigDs.data()).toEqual(['X']);
    liveSig.set(['X', 'Y']);
    expect(sigDs.data()).toEqual(['X', 'Y']);
    sigDs.disconnect();

    const sel = new GpSelectionModel<string>(true);
    sel.selectRange(['A', 'B', 'C', 'D'], 1, 3);
    expect(sel.selected()).toEqual(['B', 'C', 'D']);
    sel.toggle('C');
    expect(sel.selected()).toEqual(['B', 'D']);
    sel.clear();
    expect(sel.isEmpty()).toBe(true);
  });

  it('renders GpDevTools and works with official test harnesses', () => {
    TestBed.configureTestingModule({ imports: [GpDevTools, GpButton, GpSwitch] });

    const devFixture = TestBed.createComponent(GpDevTools);
    devFixture.detectChanges();
    expect(devFixture.nativeElement.querySelector('.gp-devtools__panel')).toBeNull();
    devFixture.componentInstance.toggle();
    devFixture.detectChanges();
    expect(devFixture.nativeElement.querySelector('.gp-devtools__panel')).not.toBeNull();

    const btnFixture = TestBed.createComponent(GpButton);
    btnFixture.componentRef.setInput('label', 'Save');
    btnFixture.detectChanges();
    const btnHarness = new GpButtonHarness(btnFixture.nativeElement);
    expect(btnHarness.getText()).toBe('Save');
    expect(btnHarness.isDisabled()).toBe(false);

    const swFixture = TestBed.createComponent(GpSwitch);
    swFixture.componentRef.setInput('value', true);
    swFixture.detectChanges();
    const swHarness = new GpSwitchHarness(swFixture.nativeElement);
    expect(swHarness.isChecked()).toBe(true);
    swHarness.toggle();
    swFixture.detectChanges();
    expect(swHarness.isChecked()).toBe(false);
  });

  it('auto-discovers child GpEditableBase controls inside GpFormDirective and exposes accessible GpIcon labels', () => {
    @Component({
      imports: [GpFormDirective, GpInputText, GpIcon],
      template: `
        <form gpForm #f="gpForm">
          <gp-input-text name="email" value="a@b.com" />
          <gp-icon name="check" ariaLabel="Verified" />
        </form>
      `
    })
    class TestHost {}

    TestBed.configureTestingModule({ imports: [TestHost] });
    const fixture = TestBed.createComponent(TestHost);
    fixture.detectChanges();

    const formEl = fixture.debugElement.children[0];
    const formDir = formEl.injector.get(GpFormDirective);
    expect(formDir.getControls().length).toBe(1);
    expect(formDir.getValues()['email']).toBe('a@b.com');

    const iconSpan = fixture.nativeElement.querySelector('.gp-icon') as HTMLElement;
    expect(iconSpan.getAttribute('aria-label')).toBe('Verified');
    expect(iconSpan.getAttribute('aria-hidden')).toBeNull();
    expect(iconSpan.getAttribute('role')).toBe('img');
  });
});
