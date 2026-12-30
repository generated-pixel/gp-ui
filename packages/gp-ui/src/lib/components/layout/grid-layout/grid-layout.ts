import { Component, ChangeDetectionStrategy, ViewEncapsulation, input, computed } from '@angular/core';
import { GpBase } from '../../../base/gp-base';

export type GpGridAlign = 'start' | 'center' | 'end' | 'stretch' | 'baseline';
export type GpGridJustify = 'start' | 'center' | 'end' | 'stretch';
export type GpColSpan = number | 'auto' | 'full';

const GAP_MAP: Record<string, string> = {
  none: '0',
  xs: '0.25rem',
  sm: '0.5rem',
  md: '1rem',
  lg: '1.5rem',
  xl: '2rem'
};

function resolveGap(val: string | number | undefined): string | null {
  if (val === undefined || val === null) {
    return null;
  }
  if (typeof val === 'number') {
    return `${val}px`;
  }
  return GAP_MAP[val] ?? val;
}

@Component({
  selector: 'gp-row',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: '<ng-content />',
  styleUrl: './grid-layout.scss',
  host: {
    class: 'gp-row',
    '[class.gp-row--cq]': 'containerResponsive()',
    '[style.--gp-grid-cols]': 'columns()',
    '[style.--gp-grid-gap]': 'resolvedGap()',
    '[style.--gp-grid-row-gap]': 'resolvedRowGap()',
    '[style.--gp-grid-col-gap]': 'resolvedColGap()',
    '[style.align-items]': 'align()',
    '[style.justify-items]': 'justify()'
  }
})
export class GpRow extends GpBase {
  /** Number of grid tracks (columns). Default: 12. */
  public columns = input<number>(12);

  /** Uniform gap preset ('none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl'), px number, or CSS length. */
  public gap = input<string | number>('md');

  /** Optional row-specific gap override. */
  public rowGap = input<string | number | undefined>(undefined);

  /** Optional column-specific gap override. */
  public colGap = input<string | number | undefined>(undefined);

  /** Vertical alignment of items within grid tracks. */
  public align = input<GpGridAlign>('stretch');

  /** Horizontal alignment of items within grid tracks. */
  public justify = input<GpGridJustify>('stretch');

  /** Use CSS container queries (`@container gp-layout`) instead of viewport media queries when inside a `<gp-container>`. */
  public containerResponsive = input<boolean>(false);

  protected resolvedGap = computed(() => resolveGap(this.gap()) ?? '1rem');
  protected resolvedRowGap = computed(() => resolveGap(this.rowGap()));
  protected resolvedColGap = computed(() => resolveGap(this.colGap()));
}

function formatSpan(val: GpColSpan | undefined): string | null {
  if (val === undefined || val === null) {
    return null;
  }
  if (val === 'full') {
    return '1 / -1';
  }
  if (val === 'auto') {
    return 'auto';
  }
  return `span ${Math.max(1, val)} / span ${Math.max(1, val)}`;
}

@Component({
  selector: 'gp-col',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: '<ng-content />',
  host: {
    class: 'gp-col',
    '[class.gp-col--has-sm]': 'sm() !== undefined',
    '[class.gp-col--has-md]': 'md() !== undefined',
    '[class.gp-col--has-lg]': 'lg() !== undefined',
    '[class.gp-col--has-xl]': 'xl() !== undefined',
    '[class.gp-col--has-2xl]': 'xxl() !== undefined',
    '[style.--gp-col-span]': 'resolvedBase()',
    '[style.--gp-col-span-sm]': 'resolvedSm()',
    '[style.--gp-col-span-md]': 'resolvedMd()',
    '[style.--gp-col-span-lg]': 'resolvedLg()',
    '[style.--gp-col-span-xl]': 'resolvedXl()',
    '[style.--gp-col-span-2xl]': 'resolvedXxl()',
    '[style.--gp-col-start]': 'resolvedStart()',
    '[style.--gp-col-row-span]': 'resolvedRowSpan()',
    '[style.order]': 'order()'
  }
})
export class GpCol extends GpBase {
  /** Base column span (1..12, 'auto', or 'full'). Default: 12. */
  public span = input<GpColSpan>(12);

  /** Alias for base span at extra-small viewports. */
  public xs = input<GpColSpan | undefined>(undefined);

  /** Column span at >= 640px. */
  public sm = input<GpColSpan | undefined>(undefined);

  /** Column span at >= 768px. */
  public md = input<GpColSpan | undefined>(undefined);

  /** Column span at >= 1024px. */
  public lg = input<GpColSpan | undefined>(undefined);

  /** Column span at >= 1280px. */
  public xl = input<GpColSpan | undefined>(undefined);

  /** Column span at >= 1536px. */
  public xxl = input<GpColSpan | undefined>(undefined);

  /** Optional 1-based starting column track (offset + 1). */
  public offset = input<number | undefined>(undefined);

  /** Optional row span count. */
  public rowSpan = input<number | undefined>(undefined);

  /** Optional CSS flex/grid visual order. */
  public order = input<number | undefined>(undefined);

  protected resolvedBase = computed(() => formatSpan(this.xs() ?? this.span()) ?? 'span 12 / span 12');
  protected resolvedSm = computed(() => formatSpan(this.sm()));
  protected resolvedMd = computed(() => formatSpan(this.md()));
  protected resolvedLg = computed(() => formatSpan(this.lg()));
  protected resolvedXl = computed(() => formatSpan(this.xl()));
  protected resolvedXxl = computed(() => formatSpan(this.xxl()));
  protected resolvedStart = computed(() => {
    const off = this.offset();
    return off !== undefined && off > 0 ? String(off + 1) : null;
  });

  protected resolvedRowSpan = computed(() => {
    const rs = this.rowSpan();
    return rs !== undefined && rs > 1 ? `span ${rs}` : null;
  });
}
