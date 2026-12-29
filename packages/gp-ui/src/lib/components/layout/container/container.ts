import { Component, ChangeDetectionStrategy, ViewEncapsulation, input, computed } from '@angular/core';
import { GpBase } from '../../../base/gp-base';

export type GpContainerMaxWidth = 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full' | string;
export type GpLayoutSpacing = 'none' | 'xs' | 'sm' | 'md' | 'lg' | 'xl' | string;

const MAX_WIDTH_MAP: Record<string, string> = {
  sm: '640px',
  md: '768px',
  lg: '1024px',
  xl: '1280px',
  '2xl': '1536px',
  full: '100%'
};

const PADDING_MAP: Record<string, string> = {
  none: '0',
  xs: '0.5rem',
  sm: '0.75rem',
  md: '1.25rem',
  lg: '2rem',
  xl: '3rem'
};

@Component({
  selector: 'gp-container',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: '<ng-content />',
  styleUrl: './container.scss',
  host: {
    class: 'gp-container',
    '[class.gp-container--fluid]': 'fluid()',
    '[class.gp-container--cq]': 'containerQuery()',
    '[style.--gp-container-max-width]': 'resolvedMaxWidth()',
    '[style.--gp-container-padding-x]': 'resolvedPadding()'
  }
})
export class GpContainer extends GpBase {
  /** Maximum container width preset or custom CSS length. Default: 'xl' (1280px). */
  public maxWidth = input<GpContainerMaxWidth>('xl');

  /** Full-width container (ignores maxWidth). */
  public fluid = input<boolean>(false);

  /** Horizontal padding preset or custom CSS length. Default: 'md'. */
  public padding = input<GpLayoutSpacing>('md');

  /** Enables CSS `container-type: inline-size` so child grids can respond to container width. Default: true. */
  public containerQuery = input<boolean>(true);

  protected resolvedMaxWidth = computed(() => {
    if (this.fluid()) {
      return '100%';
    }
    const val = this.maxWidth();
    return MAX_WIDTH_MAP[val] ?? val;
  });

  protected resolvedPadding = computed(() => {
    const val = this.padding();
    return PADDING_MAP[val] ?? val;
  });
}
