import { Component, input, computed, inject, ChangeDetectionStrategy, ViewEncapsulation } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { GpIconRegistry } from './icon-registry.service';
import { GpIconName } from './icons.data';

@Component({
  selector: 'gp-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './icon.html',
  styleUrl: './icon.scss'
})
export class GpIcon {
  private registry = inject(GpIconRegistry);
  private sanitizer = inject(DomSanitizer);

  public name = input<GpIconName>('');
  public size = input<string | number>('1em');
  public color = input<string>('');
  public spin = input<boolean>(false);
  public rotate = input<number>(0);
  public ariaHidden = input<boolean | string>(true);
  public ariaLabel = input<string>('');

  protected resolvedSize = computed(() => {
    const s = this.size();
    if (typeof s === 'number') {
      return `${s}px`;
    }
    return s;
  });

  protected resolvedTransform = computed(() => {
    const r = this.rotate();
    return r ? `rotate(${r}deg)` : null;
  });

  protected effectiveAriaHidden = computed(() => {
    if (this.ariaLabel()) {
      return null;
    }
    const hidden = this.ariaHidden();
    return hidden === false || hidden === 'false' ? 'false' : 'true';
  });

  protected effectiveRole = computed(() => (this.ariaLabel() ? 'img' : 'presentation'));

  protected safeSvg = computed<SafeHtml>(() => {
    const raw = this.registry.getIcon(this.name()) || '';
    return this.sanitizer.bypassSecurityTrustHtml(raw);
  });
}
