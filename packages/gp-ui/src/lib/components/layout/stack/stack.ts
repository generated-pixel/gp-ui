import { Component, ChangeDetectionStrategy, ViewEncapsulation, input, computed } from '@angular/core';
import { GpBase } from '../../../base/gp-base';

export type GpStackDirection = 'vertical' | 'horizontal' | 'column' | 'row' | 'row-reverse' | 'column-reverse';
export type GpStackAlign = 'start' | 'center' | 'end' | 'stretch' | 'baseline';
export type GpStackJustify = 'start' | 'center' | 'end' | 'between' | 'around' | 'evenly';

const STACK_GAP_MAP: Record<string, string> = {
  none: '0',
  xs: '0.25rem',
  sm: '0.5rem',
  md: '1rem',
  lg: '1.5rem',
  xl: '2rem'
};

const JUSTIFY_MAP: Record<GpStackJustify, string> = {
  start: 'flex-start',
  center: 'center',
  end: 'flex-end',
  between: 'space-between',
  around: 'space-around',
  evenly: 'space-evenly'
};

const ALIGN_MAP: Record<GpStackAlign, string> = {
  start: 'flex-start',
  center: 'center',
  end: 'flex-end',
  stretch: 'stretch',
  baseline: 'baseline'
};

@Component({
  selector: 'gp-stack',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: '<ng-content />',
  styleUrl: './stack.scss',
  host: {
    class: 'gp-stack',
    '[class.gp-stack--inline]': 'inline()',
    '[class.gp-stack--wrap]': 'wrap()',
    '[class.gp-stack--divided]': 'divider()',
    '[class.gp-stack--horizontal]': 'isHorizontal()',
    '[style.flex-direction]': 'resolvedDirection()',
    '[style.gap]': 'resolvedGap()',
    '[style.align-items]': 'resolvedAlign()',
    '[style.justify-content]': 'resolvedJustify()'
  }
})
export class GpStack extends GpBase {
  /** Stack flow direction. Default: 'vertical'. */
  public direction = input<GpStackDirection>('vertical');

  /** Gap preset ('none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl'), px number, or CSS length. */
  public gap = input<string | number>('md');

  /** Cross-axis alignment. */
  public align = input<GpStackAlign>('stretch');

  /** Main-axis justification. */
  public justify = input<GpStackJustify>('start');

  /** Allow wrapping onto multiple lines. */
  public wrap = input<boolean>(false);

  /** Render as inline-flex instead of block flex. */
  public inline = input<boolean>(false);

  /** Draw subtle theme-aware dividers between direct children. */
  public divider = input<boolean>(false);

  protected resolvedDirection = computed(() => {
    const dir = this.direction();
    if (dir === 'vertical') {
      return 'column';
    }
    if (dir === 'horizontal') {
      return 'row';
    }
    return dir;
  });

  protected isHorizontal = computed(() => {
    const dir = this.resolvedDirection();
    return dir === 'row' || dir === 'row-reverse';
  });

  protected resolvedGap = computed(() => {
    const val = this.gap();
    if (typeof val === 'number') {
      return `${val}px`;
    }
    return STACK_GAP_MAP[val] ?? val;
  });

  protected resolvedAlign = computed(() => ALIGN_MAP[this.align()] ?? 'stretch');
  protected resolvedJustify = computed(() => JUSTIFY_MAP[this.justify()] ?? 'flex-start');
}
