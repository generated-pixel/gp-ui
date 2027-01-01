import { Component, input, ChangeDetectionStrategy, ViewEncapsulation } from '@angular/core';
import { GpLabel } from '../label/label';
import { GpInsetLabelSize, GpInsetLabelSeverity } from './inset-label.interface';

@Component({
  selector: 'gp-inset-label, [gpInsetLabel]',
  imports: [GpLabel],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './inset-label.html',
  styleUrl: './inset-label.scss'
})
export class GpInsetLabel {
  public htmlFor = input<string | undefined>(undefined, { alias: 'for' });
  public text = input<string | undefined>(undefined);
  public icon = input<string | undefined>(undefined);
  public required = input<boolean>(false);
  public optional = input<boolean>(false);
  public optionalText = input<string>('(optional)');
  public size = input<GpInsetLabelSize>('md');
  public severity = input<GpInsetLabelSeverity>('default');
  public disabled = input<boolean>(false);
  public helpText = input<string | undefined>(undefined);
}
