import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { GpContainer } from './container/container';
import { GpRow, GpCol } from './grid-layout/grid-layout';
import { GpStack } from './stack/stack';
import { GpBentoGrid, GpBentoItem } from './bento-grid/bento-grid';

@Component({
  standalone: true,
  imports: [GpContainer, GpRow, GpCol, GpStack, GpBentoGrid, GpBentoItem],
  template: `
    <gp-container maxWidth="lg" padding="lg">
      <gp-row [columns]="12" gap="lg" [containerResponsive]="true">
        <gp-col [span]="12" [md]="6" [lg]="4" [offset]="1">Col A</gp-col>
        <gp-col span="full" [rowSpan]="2">Col B</gp-col>
      </gp-row>
      <gp-stack direction="horizontal" gap="sm" align="center" justify="between" [divider]="true">
        <span>Item 1</span>
        <span>Item 2</span>
      </gp-stack>
      <gp-bento-grid [columns]="4" gap="md">
        <gp-bento-item [colSpan]="2" [rowSpan]="2" [featured]="true">Hero</gp-bento-item>
        <gp-bento-item>Metric</gp-bento-item>
      </gp-bento-grid>
    </gp-container>
  `
})
class LayoutHostComponent {}

describe('Responsive Layout Grid System (gp-container, gp-row, gp-col, gp-stack, gp-bento-grid)', () => {
  it('renders container, 12-col responsive grid, stack, and bento grid with expected CSS custom properties', () => {
    TestBed.configureTestingModule({ imports: [LayoutHostComponent] });
    const fixture = TestBed.createComponent(LayoutHostComponent);
    fixture.detectChanges();

    const container: HTMLElement = fixture.nativeElement.querySelector('gp-container');
    expect(container.classList.contains('gp-container--cq')).toBe(true);
    expect(container.style.getPropertyValue('--gp-container-max-width')).toBe('1024px');
    expect(container.style.getPropertyValue('--gp-container-padding-x')).toBe('2rem');

    const row: HTMLElement = fixture.nativeElement.querySelector('gp-row');
    expect(row.classList.contains('gp-row--cq')).toBe(true);
    expect(row.style.getPropertyValue('--gp-grid-cols')).toBe('12');
    expect(row.style.getPropertyValue('--gp-grid-gap')).toBe('1.5rem');

    const cols: NodeListOf<HTMLElement> = fixture.nativeElement.querySelectorAll('gp-col');
    expect(cols[0].classList.contains('gp-col--has-md')).toBe(true);
    expect(cols[0].classList.contains('gp-col--has-lg')).toBe(true);
    expect(cols[0].style.getPropertyValue('--gp-col-span-md')).toBe('span 6 / span 6');
    expect(cols[0].style.getPropertyValue('--gp-col-start')).toBe('2');
    expect(cols[1].style.getPropertyValue('--gp-col-span')).toBe('1 / -1');
    expect(cols[1].style.getPropertyValue('--gp-col-row-span')).toBe('span 2');

    const stack: HTMLElement = fixture.nativeElement.querySelector('gp-stack');
    expect(stack.classList.contains('gp-stack--horizontal')).toBe(true);
    expect(stack.classList.contains('gp-stack--divided')).toBe(true);
    expect(stack.style.flexDirection).toBe('row');
    expect(stack.style.justifyContent).toBe('space-between');

    const bento: HTMLElement = fixture.nativeElement.querySelector('gp-bento-grid');
    expect(bento.classList.contains('gp-bento-grid--dense')).toBe(true);
    const hero: HTMLElement = fixture.nativeElement.querySelector('gp-bento-item');
    expect(hero.classList.contains('gp-bento-item--featured')).toBe(true);
    expect(hero.style.getPropertyValue('--gp-bento-col-span')).toBe('2');
    expect(hero.style.getPropertyValue('--gp-bento-row-span')).toBe('2');
  });
});
