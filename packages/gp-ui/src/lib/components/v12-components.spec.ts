import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { GpOtpInput } from './form/otp-input/otp-input';
import { GpSegmentedControl, GpSegmentedOption } from './form/segmented-control/segmented-control';
import { GpKbd } from './display/kbd/kbd';
import { GpCopyButton } from './display/copy-button/copy-button';
import { GpCodeBlock } from './display/code-block/code-block';
import { GpSparkline } from './display/sparkline/sparkline';
import { GpTable } from './data/table/table';
import { GpColumn } from './data/column/column';

@Component({
  standalone: true,
  imports: [GpTable, GpColumn],
  template: `
    <gp-table [value]="rows" [showColumnChooser]="true" [exportable]="true" exportFilename="users">
      <gp-column field="id" header="ID" frozen="left" [hideable]="false" />
      <gp-column field="name" header="Name" />
      <gp-column field="role" header="Role" frozen="right" />
    </gp-table>
  `
})
class TableV12Host {
  rows = [
    { id: 1, name: 'Alice', role: 'Admin' },
    { id: 2, name: 'Bob', role: 'Editor' }
  ];
}

describe('gp-ui v1.2 New Components & Table Upgrades', () => {
  it('GpOtpInput accepts numeric digits, emits complete when filled, and supports backspace', () => {
    TestBed.configureTestingModule({ imports: [GpOtpInput] });
    const fixture = TestBed.createComponent(GpOtpInput);
    fixture.componentRef.setInput('length', 4);
    fixture.detectChanges();

    let completed = '';
    fixture.componentInstance.complete.subscribe((v) => (completed = v));

    const inputs: NodeListOf<HTMLInputElement> = fixture.nativeElement.querySelectorAll('input');
    expect(inputs.length).toBe(4);

    ['1', '2', '3', '4'].forEach((digit, idx) => {
      inputs[idx].value = digit;
      inputs[idx].dispatchEvent(new Event('input'));
    });
    fixture.detectChanges();

    expect(fixture.componentInstance.value()).toBe('1234');
    expect(completed).toBe('1234');

    // Backspace clears last cell
    inputs[3].dispatchEvent(new KeyboardEvent('keydown', { key: 'Backspace' }));
    fixture.detectChanges();
    expect(fixture.componentInstance.value()).toBe('123');

    // Interior cell editing preserves positions of remaining digits (1234 -> clear cell 1 -> type 9 -> 1934)
    fixture.componentInstance.writeValue('1234');
    fixture.detectChanges();
    inputs[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'Backspace' }));
    fixture.detectChanges();
    inputs[1].value = '9';
    inputs[1].dispatchEvent(new Event('input'));
    fixture.detectChanges();
    expect(fixture.componentInstance.value()).toBe('1934');

    // Reactive FormControl.disable() / enable() propagates via setDisabledState signal
    fixture.componentInstance.setDisabledState(true);
    fixture.detectChanges();
    expect(inputs[0].disabled).toBe(true);
    fixture.componentInstance.setDisabledState(false);
    fixture.detectChanges();
    expect(inputs[0].disabled).toBe(false);
  });

  it('GpSegmentedControl selects options via click and keyboard arrows', () => {
    TestBed.configureTestingModule({ imports: [GpSegmentedControl] });
    const fixture = TestBed.createComponent(GpSegmentedControl<string>);
    const opts: GpSegmentedOption<string>[] = [
      { label: 'Day', value: 'day' },
      { label: 'Week', value: 'week' },
      { label: 'Month', value: 'month' }
    ];
    fixture.componentRef.setInput('options', opts);
    fixture.componentInstance.value.set('day');
    fixture.detectChanges();

    const buttons: NodeListOf<HTMLButtonElement> = fixture.nativeElement.querySelectorAll('button');
    expect(buttons.length).toBe(3);
    expect(buttons[0].getAttribute('aria-checked')).toBe('true');

    buttons[0].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    fixture.detectChanges();
    expect(fixture.componentInstance.value()).toBe('week');
    expect(document.activeElement).toBe(buttons[1]);

    // Second ArrowRight from newly focused button advances to 'month'
    buttons[1].dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight' }));
    fixture.detectChanges();
    expect(fixture.componentInstance.value()).toBe('month');
    expect(document.activeElement).toBe(buttons[2]);

    // Reactive setDisabledState disables all buttons
    fixture.componentInstance.setDisabledState(true);
    fixture.detectChanges();
    expect(buttons[0].disabled).toBe(true);
    fixture.componentInstance.setDisabledState(false);
    fixture.detectChanges();
    expect(buttons[0].disabled).toBe(false);
  });

  it('GpKbd renders shortcut combinations and projected content', () => {
    TestBed.configureTestingModule({ imports: [GpKbd] });
    const fixture = TestBed.createComponent(GpKbd);
    fixture.componentRef.setInput('keys', ['Ctrl', 'K']);
    fixture.detectChanges();

    const caps = fixture.nativeElement.querySelectorAll('kbd');
    expect(caps.length).toBe(2);
    expect(caps[0].textContent.trim()).toBe('Ctrl');
    expect(caps[1].textContent.trim()).toBe('K');
  });

  it('GpCopyButton and GpCodeBlock render code, line numbers, and copy trigger', () => {
    TestBed.configureTestingModule({ imports: [GpCodeBlock, GpCopyButton] });
    const fixture = TestBed.createComponent(GpCodeBlock);
    fixture.componentRef.setInput('code', 'const a = 1;\nconst b = 2;');
    fixture.componentRef.setInput('filename', 'demo.ts');
    fixture.componentRef.setInput('language', 'ts');
    fixture.componentRef.setInput('showLineNumbers', true);
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.gp-code-block-filename')?.textContent).toContain('demo.ts');
    expect(fixture.nativeElement.querySelectorAll('.gp-code-block-lines span').length).toBe(2);
    expect(fixture.nativeElement.querySelector('gp-copy-button')).not.toBeNull();
  });

  it('GpSparkline renders SVG paths for line/area and rects for bar mode', () => {
    TestBed.configureTestingModule({ imports: [GpSparkline] });
    const fixture = TestBed.createComponent(GpSparkline);
    fixture.componentRef.setInput('data', [10, 25, 18, 42, 36]);
    fixture.componentRef.setInput('type', 'area');
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelectorAll('path').length).toBe(2);
    expect(fixture.nativeElement.querySelector('circle')).not.toBeNull();

    fixture.componentRef.setInput('type', 'bar');
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('rect').length).toBe(5);
  });

  it('GpTable v1.2 supports sticky frozen columns, column chooser toggling, and export toolbar', () => {
    TestBed.configureTestingModule({ imports: [TableV12Host] });
    const fixture = TestBed.createComponent(TableV12Host);
    fixture.detectChanges();

    const headers: NodeListOf<HTMLElement> = fixture.nativeElement.querySelectorAll('thead th');
    expect(headers.length).toBe(3);
    expect(headers[0].classList.contains('gp-table__col--frozen-left')).toBe(true);
    expect(headers[2].classList.contains('gp-table__col--frozen-right')).toBe(true);

    // Open column chooser and hide 'Name' column
    const chooserBtn: HTMLButtonElement = fixture.nativeElement.querySelector('[aria-label="Toggle columns"]');
    chooserBtn.click();
    fixture.detectChanges();

    const checkboxes: NodeListOf<HTMLInputElement> = fixture.nativeElement.querySelectorAll(
      '.gp-table__column-option input[type="checkbox"]'
    );
    expect(checkboxes.length).toBe(3);
    expect(checkboxes[0].disabled).toBe(true); // hideable=false

    checkboxes[1].click(); // toggle 'Name' off
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelectorAll('thead th').length).toBe(2);

    // Verify CSV and JSON buttons are rendered
    expect(fixture.nativeElement.querySelector('[aria-label="Export CSV"]')).not.toBeNull();
    expect(fixture.nativeElement.querySelector('[aria-label="Export JSON"]')).not.toBeNull();
  });
});
