import { GpBase } from '../../../base/gp-base';
import { Component, input, contentChild, TemplateRef, ChangeDetectionStrategy, ViewEncapsulation } from '@angular/core';

export type GpColumnSizeMode = 'auto' | 'compact' | 'fit' | 'fill' | 'fixed';

@Component({
  selector: 'gp-column',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './column.html',
  styleUrl: './column.scss'
})
export class GpColumn extends GpBase {
  public field = input<string>('');
  public header = input<string>('');
  public sortable = input<boolean>(false);
  /** Optional custom value extractor for sorting complex or formatted cell values */
  public sortBy = input<((row: any) => string | number | boolean | Date | null | undefined) | undefined>(undefined);
  public filterable = input<boolean>(false);
  public filterMatchMode = input<string>('contains');
  public filterPlaceholder = input<string>('Filter...');
  public width = input<string>('');
  public minWidth = input<string>('');
  public maxWidth = input<string>('');
  public sizeMode = input<GpColumnSizeMode>('auto');
  public frozen = input<boolean | 'left' | 'right'>(false);
  public align = input<'left' | 'center' | 'right'>('left');
  public hideable = input<boolean>(true);
  public hidden = input<boolean>(false);

  public headerTemplate = contentChild<TemplateRef<any>>('header');
  public bodyTemplate = contentChild<TemplateRef<any>>('body');
  public filterTemplate = contentChild<TemplateRef<any>>('filter');
}
