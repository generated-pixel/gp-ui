/**
 * Official DOM-agnostic component test harnesses for `@generatedpixel/gp-ui/testing`.
 * Works in Vitest / Jest / Angular TestBed using semantic ARIA roles & native controls
 * rather than brittle internal CSS class selectors.
 */

export class GpButtonHarness {
  constructor(private readonly host: HTMLElement) {}

  public get buttonElement(): HTMLButtonElement | null {
    return this.host.querySelector('button');
  }

  public getText(): string {
    return (this.buttonElement?.textContent ?? '').trim();
  }

  public isDisabled(): boolean {
    return Boolean(this.buttonElement?.disabled);
  }

  public click(): void {
    this.buttonElement?.click();
  }
}

export class GpInputTextHarness {
  constructor(private readonly host: HTMLElement) {}

  public get inputElement(): HTMLInputElement | null {
    return this.host.querySelector('input');
  }

  public getValue(): string {
    return this.inputElement?.value ?? '';
  }

  public setValue(value: string): void {
    const input = this.inputElement;
    if (!input) {
      return;
    }
    input.value = value;
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
  }

  public blur(): void {
    this.inputElement?.dispatchEvent(new Event('blur', { bubbles: true }));
  }

  public isInvalid(): boolean {
    return this.inputElement?.getAttribute('aria-invalid') === 'true';
  }
}

export class GpCheckboxHarness {
  constructor(private readonly host: HTMLElement) {}

  public get inputElement(): HTMLInputElement | null {
    return this.host.querySelector('input[type="checkbox"]');
  }

  public isChecked(): boolean {
    const input = this.inputElement;
    if (input) {
      return input.checked;
    }
    return this.host.querySelector('[role="checkbox"]')?.getAttribute('aria-checked') === 'true';
  }

  public toggle(): void {
    const target = this.inputElement ?? (this.host.querySelector('[role="checkbox"]') as HTMLElement | null);
    target?.click();
  }
}

export class GpSwitchHarness {
  constructor(private readonly host: HTMLElement) {}

  public get switchElement(): HTMLElement | null {
    return this.host.querySelector('[role="switch"]');
  }

  public isChecked(): boolean {
    return this.switchElement?.getAttribute('aria-checked') === 'true';
  }

  public toggle(): void {
    this.switchElement?.click();
  }
}

export class GpSelectHarness {
  constructor(private readonly host: HTMLElement) {}

  public get triggerElement(): HTMLElement | null {
    return this.host.querySelector('[role="combobox"], button');
  }

  public open(): void {
    this.triggerElement?.click();
  }

  public getSelectedText(): string {
    return (this.triggerElement?.textContent ?? '').trim();
  }
}

export class GpFormErrorHarness {
  constructor(private readonly host: HTMLElement) {}

  public get alertElement(): HTMLElement | null {
    return this.host.querySelector('[role="alert"]');
  }

  public hasError(): boolean {
    return this.alertElement !== null && this.getMessage().length > 0;
  }

  public getMessage(): string {
    return (this.alertElement?.textContent ?? '').trim();
  }
}

export class GpDialogHarness {
  constructor(private readonly root: ParentNode = document) {}

  public get dialogElement(): HTMLElement | null {
    return this.root.querySelector('[role="dialog"]');
  }

  public isOpen(): boolean {
    return this.dialogElement !== null;
  }

  public getTitle(): string {
    return (
      this.dialogElement?.querySelector('[data-gp-dialog-title], .gp-dialog__title, .gp-dialog-title')?.textContent ??
      this.dialogElement?.getAttribute('aria-label') ??
      ''
    ).trim();
  }

  public close(): void {
    const closeBtn = this.dialogElement?.querySelector('button[aria-label*="Close" i], .gp-dialog-header-icon') as HTMLElement | null;
    closeBtn?.click();
  }
}

export class GpDrawerHarness {
  constructor(private readonly root: ParentNode = document) {}

  public get drawerElement(): HTMLElement | null {
    return this.root.querySelector('.gp-drawer[role="dialog"], [role="dialog"].gp-drawer');
  }

  public isOpen(): boolean {
    return this.drawerElement !== null;
  }
}

export class GpPopoverHarness {
  constructor(private readonly root: ParentNode = document) {}

  public get popoverElement(): HTMLElement | null {
    return this.root.querySelector('.gp-popover');
  }

  public isOpen(): boolean {
    return this.popoverElement !== null;
  }
}

export class GpTabsHarness {
  constructor(private readonly host: HTMLElement) {}

  public getTabs(): HTMLElement[] {
    return Array.from(this.host.querySelectorAll('[role="tab"]'));
  }

  public getSelectedTabText(): string {
    const active = this.host.querySelector('[role="tab"][aria-selected="true"]');
    return (active?.textContent ?? '').trim();
  }

  public selectTab(index: number): void {
    this.getTabs()[index]?.click();
  }
}

export class GpAccordionHarness {
  constructor(private readonly host: HTMLElement) {}

  public getHeaders(): HTMLElement[] {
    return Array.from(this.host.querySelectorAll('button[aria-expanded]'));
  }

  public toggle(index: number): void {
    this.getHeaders()[index]?.click();
  }

  public isExpanded(index: number): boolean {
    return this.getHeaders()[index]?.getAttribute('aria-expanded') === 'true';
  }
}

export class GpTableHarness {
  constructor(private readonly host: HTMLElement) {}

  public getHeaders(): string[] {
    return Array.from(this.host.querySelectorAll('thead th')).map((th) => (th.textContent ?? '').trim());
  }

  public getRowCount(): number {
    return this.host.querySelectorAll(
      'tbody tr:not(.gp-datatable-empty-row):not(.gp-table__virtual-spacer):not(.gp-datatable-row-expansion)'
    ).length;
  }

  public getCellText(rowIndex: number, colIndex: number): string {
    const row = this.host.querySelectorAll(
      'tbody tr:not(.gp-datatable-empty-row):not(.gp-table__virtual-spacer):not(.gp-datatable-row-expansion)'
    )[rowIndex];
    const cell = row?.querySelectorAll('td')[colIndex];
    return (cell?.textContent ?? '').trim();
  }

  public sortByColumn(colIndex: number): void {
    const th = this.host.querySelectorAll('thead th')[colIndex] as HTMLElement | undefined;
    th?.click();
  }
}

export class GpToastHarness {
  constructor(private readonly root: ParentNode = document) {}

  public getMessages(): string[] {
    return Array.from(this.root.querySelectorAll('[role="alert"], .gp-toast-message')).map((el) =>
      (el.textContent ?? '').trim()
    );
  }
}

export class GpSegmentedControlHarness {
  constructor(private readonly host: HTMLElement) {}

  public getOptions(): HTMLElement[] {
    return Array.from(this.host.querySelectorAll('[role="radio"], button'));
  }

  public selectOption(index: number): void {
    this.getOptions()[index]?.click();
  }
}

export class GpCopyButtonHarness {
  constructor(private readonly host: HTMLElement) {}

  public get buttonElement(): HTMLButtonElement | null {
    return this.host.querySelector('button');
  }

  public click(): void {
    this.buttonElement?.click();
  }

  public getAriaLabel(): string {
    return this.buttonElement?.getAttribute('aria-label') ?? '';
  }
}
