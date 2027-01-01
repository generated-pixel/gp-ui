import { Component, input, ChangeDetectionStrategy, ViewEncapsulation } from '@angular/core';
import { GpLabel } from '../label/label';
import { GpFloatLabelVariant, GpFloatLabelSize, GpFloatLabelSeverity } from './float-label.interface';

@Component({
  selector: 'gp-float-label, gp-floatlabel',
  imports: [GpLabel],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './float-label.html',
  styleUrl: './float-label.scss'
})
export class GpFloatLabel {
  public variant = input<GpFloatLabelVariant>('on');
  public always = input<boolean>(false);

  public htmlFor = input<string | undefined>(undefined, { alias: 'for' });
  public text = input<string | undefined>(undefined);
  public icon = input<string | undefined>(undefined);
  public required = input<boolean>(false);
  public optional = input<boolean>(false);
  public optionalText = input<string>('(optional)');
  public size = input<GpFloatLabelSize>('md');
  public severity = input<GpFloatLabelSeverity>('default');
  public disabled = input<boolean>(false);
  public helpText = input<string | undefined>(undefined);
}
