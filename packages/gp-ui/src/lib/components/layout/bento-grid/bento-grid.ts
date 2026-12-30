import { Component, ChangeDetectionStrategy, ViewEncapsulation, input, computed } from '@angular/core';
import { GpBase } from '../../../base/gp-base';

const BENTO_GAP_MAP: Record<string, string> = {
  none: '0',
  xs: '0.375rem',
  sm: '0.625rem',
  md: '1rem',
  lg: '1.5rem',
  xl: '2rem'
};

@Component({
  selector: 'gp-bento-grid',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: '<ng-content />',
  styleUrl: './bento-grid.scss',
  host: {
    class: 'gp-bento-grid',
    '[class.gp-bento-grid--dense]': 'dense()',
    '[style.--gp-bento-cols]': 'columns()',
    '[style.--gp-bento-row-height]': 'rowHeight()',
    '[style.--gp-bento-gap]': 'resolvedGap()'
  }
})
export class GpBentoGrid extends GpBase {
  /** Number of desktop columns. Automatically collapses to 2 columns on tablets and 1 column on mobile. Default: 4. */
  public columns = input<number>(4);

  /** CSS `grid-auto-rows` sizing. Default: `'minmax(140px, auto)'`. */
  public rowHeight = input<string>('minmax(140px, auto)');

  /** Gap preset or CSS length. Default: `'md'`. */
  public gap = input<string | number>('md');

  /** Enables CSS `grid-auto-flow: dense` packing to backfill gaps automatically. Default: true. */
  public dense = input<boolean>(true);

  protected resolvedGap = computed(() => {
    const val = this.gap();
    if (typeof val === 'number') {
      return `${val}px`;
    }
    return BENTO_GAP_MAP[val] ?? val;
  });
}

@Component({
  selector: 'gp-bento-item',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: '<ng-content />',
  host: {
    class: 'gp-bento-item',
    '[class.gp-bento-item--featured]': 'featured()',
    '[class.gp-bento-item--surface]': 'surface()',
    '[style.--gp-bento-col-span]': 'colSpan()',
    '[style.--gp-bento-row-span]': 'rowSpan()'
  }
})
export class GpBentoItem extends GpBase {
  /** Number of columns this tile spans on desktop. Default: 1. */
  public colSpan = input<number>(1);

  /** Number of rows this tile spans. Default: 1. */
  public rowSpan = input<number>(1);

  /** Applies default elevated card surface styling (background, border, radius, padding). Default: true. */
  public surface = input<boolean>(true);

  /** Highlights this tile with a subtle primary accent border & glow. */
  public featured = input<boolean>(false);
}
