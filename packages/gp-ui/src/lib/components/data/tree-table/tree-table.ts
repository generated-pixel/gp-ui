import { GpBase } from '../../../base/gp-base';
import {
  Component,
  input,
  contentChildren,
  ChangeDetectionStrategy,
  ViewEncapsulation,
  ChangeDetectorRef,
  inject
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { GpIcon } from '../../../icons/icon';
import { GpColumn } from '../column/column';
import { GpTreeNode } from '../../tree/tree-node/tree-node.interface';

@Component({
  selector: 'gp-tree-table',
  imports: [NgTemplateOutlet, GpIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './tree-table.html',
  styleUrl: './tree-table.scss'
})
export class GpTreeTable extends GpBase {
  private cdr = inject(ChangeDetectorRef);

  public columns = contentChildren(GpColumn);
  public value = input<GpTreeNode[]>([]);

  public toggleNode(node: GpTreeNode, event: MouseEvent): void {
    event.stopPropagation();
    node.expanded = !node.expanded;
    this.cdr.markForCheck();
  }
}
