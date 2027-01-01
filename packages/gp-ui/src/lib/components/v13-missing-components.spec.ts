import { TestBed } from '@angular/core/testing';
import {
  GpCodeBlock,
  GpCopyButton,
  GpKbd,
  GpSparkline,
  GpOtpInput,
  GpSegmentedControl,
  GpBentoGrid,
  GpBentoItem,
  GpContainer,
  GpRow,
  GpCol,
  GpStack,
  GpDevTools,
  GpCopyButtonHarness,
  GpSegmentedControlHarness
} from '../../public-api';

describe('gp-ui 100% Component Coverage Suite (v1.2 / v1.3 Components)', () => {
  it('renders display utilities: GpCodeBlock, GpCopyButton, GpKbd, GpSparkline', () => {
    TestBed.configureTestingModule({
      imports: [GpCodeBlock, GpCopyButton, GpKbd, GpSparkline]
    });

    const codeFix = TestBed.createComponent(GpCodeBlock);
    codeFix.componentRef.setInput('code', 'const x = 1;');
    codeFix.componentRef.setInput('language', 'ts');
    codeFix.detectChanges();
    expect(codeFix.nativeElement.textContent).toContain('const x = 1;');

    const copyFix = TestBed.createComponent(GpCopyButton);
    copyFix.componentRef.setInput('value', 'hello');
    copyFix.detectChanges();
    const copyHarness = new GpCopyButtonHarness(copyFix.nativeElement);
    expect(copyHarness.buttonElement).not.toBeNull();

    const kbdFix = TestBed.createComponent(GpKbd);
    kbdFix.componentRef.setInput('keys', ['Ctrl', 'K']);
    kbdFix.detectChanges();
    expect(kbdFix.nativeElement.textContent).toContain('Ctrl');

    const sparkFix = TestBed.createComponent(GpSparkline);
    sparkFix.componentRef.setInput('data', [10, 20, 15, 30]);
    sparkFix.detectChanges();
    expect(sparkFix.nativeElement.querySelector('svg')).not.toBeNull();
  });

  it('renders form controls: GpOtpInput and GpSegmentedControl', () => {
    TestBed.configureTestingModule({
      imports: [GpOtpInput, GpSegmentedControl]
    });

    const otpFix = TestBed.createComponent(GpOtpInput);
    otpFix.componentRef.setInput('length', 4);
    otpFix.detectChanges();
    expect(otpFix.nativeElement.querySelectorAll('input').length).toBe(4);

    const segFix = TestBed.createComponent(GpSegmentedControl);
    segFix.componentRef.setInput('options', [
      { label: 'Day', value: 'day' },
      { label: 'Week', value: 'week' }
    ]);
    segFix.componentRef.setInput('value', 'day');
    segFix.detectChanges();
    const segHarness = new GpSegmentedControlHarness(segFix.nativeElement);
    expect(segHarness.getOptions().length).toBe(2);
    segHarness.selectOption(1);
    segFix.detectChanges();
    expect(segFix.componentInstance.value()).toBe('week');
  });

  it('renders layout primitives and GpDevTools', () => {
    TestBed.configureTestingModule({
      imports: [GpBentoGrid, GpBentoItem, GpContainer, GpRow, GpCol, GpStack, GpDevTools]
    });

    const bentoFix = TestBed.createComponent(GpBentoGrid);
    bentoFix.detectChanges();
    expect(bentoFix.nativeElement).toBeTruthy();

    const bentoItemFix = TestBed.createComponent(GpBentoItem);
    bentoItemFix.detectChanges();
    expect(bentoItemFix.nativeElement).toBeTruthy();

    const containerFix = TestBed.createComponent(GpContainer);
    containerFix.detectChanges();
    expect(containerFix.nativeElement).toBeTruthy();

    const rowFix = TestBed.createComponent(GpRow);
    rowFix.detectChanges();
    expect(rowFix.nativeElement).toBeTruthy();

    const colFix = TestBed.createComponent(GpCol);
    colFix.detectChanges();
    expect(colFix.nativeElement).toBeTruthy();

    const stackFix = TestBed.createComponent(GpStack);
    stackFix.detectChanges();
    expect(stackFix.nativeElement).toBeTruthy();

    const devFix = TestBed.createComponent(GpDevTools);
    devFix.detectChanges();
    expect(devFix.componentInstance.open()).toBe(false);
  });
});
