import { GpEditableBase } from '../../../base/gp-editable-base';
import {
  Component,
  input,
  output,
  ChangeDetectionStrategy,
  ViewEncapsulation,
  forwardRef,
  signal,
  computed,
  ElementRef,
  ChangeDetectorRef,
  inject
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { GpIcon } from '../../../icons/icon';
import { UniqueId } from '../../../utils/unique-id';
import { GpTreeNode } from '../../tree/tree-node/tree-node.interface';
import { GpAppendToDirective } from '../../../overlay/append-to.directive';
import { GpAppendToTarget } from '../../../overlay/append-to.interface';

@Component({
  selector: 'gp-tree-select',
  imports: [NgTemplateOutlet, GpIcon, GpAppendToDirective],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => GpTreeSelect),
      multi: true
    }
  ],
  templateUrl: './tree-select.html',
  styleUrl: './tree-select.scss',
  host: {
    '(document:click)': 'onDocumentClick($event)',
    '(document:keydown.escape)': 'onEscape($event)'
  }
})
export class GpTreeSelect extends GpEditableBase implements ControlValueAccessor {
  public listboxId = computed<string>(() => this.inputId() + '_tree');
  public appendTo = input<GpAppendToTarget>('body');
  public options = input<GpTreeNode[]>([]);

  public onNodeSelect = output<{ node: GpTreeNode }>();

  protected selectedNode = signal<GpTreeNode | null>(null);
  protected overlayVisible = signal<boolean>(false);

  private cdr = inject(ChangeDetectorRef);

  public el = inject(ElementRef);

  constructor() {
    super();
    this.defaultInputId.set(UniqueId.generate('gp_treeselect_'));
  }

  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    if (
      this.overlayVisible() &&
      this.el?.nativeElement &&
      !this.el.nativeElement.contains(target) &&
      !target.closest('.gp-treeselect-overlay')
    ) {
      this.overlayVisible.set(false);
      this.cdr.markForCheck();
    }
  }

  public override writeValue(value: any): void {
    this.selectedNode.set(value);
    this.cdr.markForCheck();
  }

  public toggleOverlay(): void {
    if (this.isEffectivelyDisabled() || this.readonly()) {
      return;
    }
    this.overlayVisible.update((v) => !v);
    this.cdr.markForCheck();
  }

  public toggleNode(node: GpTreeNode, event?: Event): void {
    if (event) {
      event.stopPropagation();
    }
    node.expanded = !node.expanded;
    this.cdr.markForCheck();
  }

  public selectNode(node: GpTreeNode, event?: Event): void {
    this.selectedNode.set(node);
    this.updateValue(node);
    this.handleControlBlur();
    this.onNodeSelect.emit({ node });
    this.overlayVisible.set(false);
    this.cdr.markForCheck();
  }

  public onKeyDown(event: KeyboardEvent): void {
    if (this.isEffectivelyDisabled() || this.readonly()) {
      return;
    }
    if (event.key === 'Enter' || event.key === ' ' || event.key === 'ArrowDown') {
      event.preventDefault();
      if (!this.overlayVisible()) {
        this.overlayVisible.set(true);
        this.cdr.markForCheck();
      }
    } else if (event.key === 'Escape' && this.overlayVisible()) {
      event.preventDefault();
      this.overlayVisible.set(false);
      this.cdr.markForCheck();
    }
  }

  protected onEscape(event: Event): void {
    if (this.overlayVisible()) {
      event.preventDefault();
      this.overlayVisible.set(false);
      this.cdr.markForCheck();
    }
  }
}
