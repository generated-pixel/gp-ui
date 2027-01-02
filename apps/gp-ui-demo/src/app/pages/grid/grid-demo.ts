import { Component, signal, computed, viewChild } from '@angular/core';

import { FormsModule } from '@angular/forms';
import {
  GpGrid,
  GpGridWidget,
  GpGridItem,
  GpGridChangeEvent,
  GpGridOptionsCloseEvent,
  GpGridCompactType,
  GpGridWidgetOptionsMode,
  GpGridDeviceMode,
  GpGridResponsiveLayoutDocument,
  GpGridItemRule,
  GpGridEngine
} from 'gp-grid';
import { GpButton, GpCheckbox, GpInputText, GpLabel, GpSelect, GpSwitch, GpSegmentedControl, GpSegmentedOption, GpTextarea } from 'gp-ui';
import { GpIcon } from 'gp-ui-icons';
import { DocCode } from '../../shared/doc-code';
import { DocApiTable, DocApiProperty } from '../../shared/doc-api-table';

export interface WidgetPayload {
  type:
    | 'kpi-revenue'
    | 'kpi-server'
    | 'chart-analytics'
    | 'table-nodes'
    | 'list-activity'
    | 'locked-banner'
    | 'media'
    | 'notes';
  data?: any;
}

@Component({
  selector: 'app-grid-demo',
  imports: [
    FormsModule,
    GpGrid,
    GpGridWidget,
    GpButton,
    GpCheckbox,
    GpInputText,
    GpLabel,
    GpSelect,
    GpSwitch,
    GpSegmentedControl,
    GpTextarea,
    GpIcon,
    DocCode,
    DocApiTable
  ],
  templateUrl: './grid-demo.html',
  styleUrl: './grid-demo.scss'
})
export class GridDemo {
  public gridComponent = viewChild(GpGrid);

  // --- GRID CONTROLS SIGNALS ---
  public columns = signal<number>(12);
  public rowHeight = signal<number>(85);
  public gap = signal<number>(16);
  public compactMode = signal<GpGridCompactType>('vertical');
  public optionsMode = signal<GpGridWidgetOptionsMode>('modal');
  public deviceMode = signal<GpGridDeviceMode>('desktop');
  public responsiveLayouts = signal<GpGridResponsiveLayoutDocument | null>(null);
  public alertRulesEnabled = signal<boolean>(false);
  public respectDensity = signal<boolean>(true);
  public importJsonDraft = signal<string>('');
  public showGridLines = signal<boolean>(true);
  public animateTransitions = signal<boolean>(true);
  public isReadonly = signal<boolean>(false);
  public activeTab = signal<'demo' | 'api'>('demo');
  public addMenuOpen = signal<boolean>(false);
  public showInspector = signal<boolean>(false);
  public lastEventLog = signal<string>('Grid initialized. Switch between Desktop, Tablet & Mobile to author per-device layouts!');

  public deviceModeOptions: GpSegmentedOption<GpGridDeviceMode>[] = [
    { label: 'Desktop', value: 'desktop' },
    { label: 'Tablet', value: 'tablet' },
    { label: 'Mobile', value: 'mobile' },
    { label: 'Auto', value: 'auto' }
  ];

  public optionsModeOptions = [
    { label: 'Modal Dialog', value: 'modal' },
    { label: 'Event Only', value: 'event' }
  ];

  public columnOptions = [
    { label: '6 Cols', value: 6 },
    { label: '8 Cols', value: 8 },
    { label: '12 Cols', value: 12 },
    { label: '16 Cols', value: 16 }
  ];

  public rowHeightOptions = [
    { label: 'Compact (65px)', value: 65 },
    { label: 'Normal (85px)', value: 85 },
    { label: 'Large (105px)', value: 105 }
  ];

  // --- WIDGETS MODEL SIGNAL ---
  public widgets = signal<GpGridItem<WidgetPayload>[]>([]);

  // --- LOG OF LAST EVENTS ---
  public eventHistory = signal<string[]>([]);

  constructor() {
    this.loadDefaultPreset();
  }

  public loadDefaultPreset(): void {
    const defaultWidgets: GpGridItem<WidgetPayload>[] = [
      {
        id: 'w-kpi-rev',
        title: 'Monthly Recurring Revenue',
        badge: '+18.4%',
        badgeSeverity: 'success',
        icon: 'star',
        x: 0,
        y: 0,
        w: 4,
        h: 2,
        minW: 3,
        minH: 2,
        draggable: true,
        resizable: true,
        closeable: true,
        fixed: false,
        locked: false,
        customData: { type: 'kpi-revenue' }
      },
      {
        id: 'w-kpi-srv',
        title: 'System Cluster Health',
        badge: '99.98% SLA',
        badgeSeverity: 'info',
        icon: 'sliders',
        x: 4,
        y: 0,
        w: 4,
        h: 2,
        minW: 3,
        minH: 2,
        draggable: true,
        resizable: true,
        closeable: true,
        fixed: false,
        locked: false,
        customData: { type: 'kpi-server' }
      },
      {
        id: 'w-locked-alert',
        title: '🔒 Core Infrastructure Anchor',
        badge: 'LOCKED',
        badgeSeverity: 'warning',
        icon: 'lock',
        x: 8,
        y: 0,
        w: 4,
        h: 2,
        minW: 3,
        minH: 2,
        draggable: false,
        resizable: false,
        closeable: false,
        fixed: true,
        locked: true, // LOCKED IN PLACE: will never move, and widgets cannot be dropped over it
        customData: { type: 'locked-banner' }
      },
      {
        id: 'w-chart',
        title: 'Traffic & Request Telemetry',
        badge: 'Live',
        badgeSeverity: 'primary',
        icon: 'sparkles',
        x: 0,
        y: 2,
        w: 8,
        h: 3,
        minW: 4,
        minH: 2,
        draggable: true,
        resizable: true,
        closeable: true,
        fixed: false,
        locked: false,
        customData: { type: 'chart-analytics' }
      },
      {
        id: 'w-activity',
        title: 'Audit & Deployment Stream',
        badge: 'Real-time',
        badgeSeverity: 'primary',
        icon: 'list',
        x: 8,
        y: 2,
        w: 4,
        h: 3,
        minW: 3,
        minH: 2,
        draggable: true,
        resizable: true,
        closeable: true,
        fixed: false,
        locked: false,
        customData: { type: 'list-activity' }
      }
    ];

    this.widgets.set(defaultWidgets);
    this.responsiveLayouts.set(GpGridEngine.createResponsiveDocument(defaultWidgets));
    this.logEvent('Preset loaded with 5 sample widgets (v3 multi-device layout ready).');
  }

  public clearAllWidgets(): void {
    this.widgets.set([]);
    this.logEvent('All widgets cleared. Grid is now empty.');
  }

  public toggleAddMenu(event?: Event): void {
    event?.stopPropagation();
    this.addMenuOpen.update((v) => !v);
  }

  public closeAddMenu(): void {
    this.addMenuOpen.set(false);
  }

  public addWidget(type: WidgetPayload['type']): void {
    this.addMenuOpen.set(false);
    const id = `w-${type}-${Date.now().toString().slice(-4)}`;

    let itemConfig: Partial<GpGridItem<WidgetPayload>> = {
      id,
      customData: { type }
    };

    switch (type) {
      case 'kpi-revenue':
        itemConfig = {
          ...itemConfig,
          title: 'Quarterly Sales Forecast',
          badge: '+24.1%',
          badgeSeverity: 'success',
          w: 4,
          h: 2,
          minW: 3,
          minH: 2
        };
        break;
      case 'kpi-server':
        itemConfig = {
          ...itemConfig,
          title: 'Memory & Cache Load',
          badge: 'Optimal',
          badgeSeverity: 'info',
          w: 4,
          h: 2,
          minW: 3,
          minH: 2
        };
        break;
      case 'chart-analytics':
        itemConfig = {
          ...itemConfig,
          title: 'Regional Bandwidth Usage',
          badge: 'Live',
          badgeSeverity: 'primary',
          w: 6,
          h: 3,
          minW: 4,
          minH: 2
        };
        break;
      case 'table-nodes':
        itemConfig = {
          ...itemConfig,
          title: 'Cluster Nodes Matrix',
          badge: '4 Active',
          badgeSeverity: 'success',
          w: 6,
          h: 3,
          minW: 4,
          minH: 2
        };
        break;
      case 'list-activity':
        itemConfig = {
          ...itemConfig,
          title: 'Recent Security Events',
          badge: 'Events',
          badgeSeverity: 'warning',
          w: 4,
          h: 3,
          minW: 3,
          minH: 2
        };
        break;
      case 'locked-banner':
        itemConfig = {
          ...itemConfig,
          title: '🔒 Primary Database Node (Locked)',
          badge: 'LOCKED',
          badgeSeverity: 'warning',
          w: 4,
          h: 2,
          minW: 3,
          minH: 2,
          locked: true,
          fixed: true,
          draggable: false,
          resizable: false
        };
        break;
      case 'media':
        itemConfig = {
          ...itemConfig,
          title: 'Architecture Blueprint',
          badge: 'Asset',
          badgeSeverity: 'primary',
          w: 4,
          h: 3,
          minW: 3,
          minH: 2
        };
        break;
      case 'notes':
        itemConfig = {
          ...itemConfig,
          title: 'Release Notes & Checklist',
          badge: 'Draft',
          badgeSeverity: 'info',
          w: 4,
          h: 2,
          minW: 3,
          minH: 2
        };
        break;
    }

    const grid = this.gridComponent();
    if (grid) {
      const added = grid.addWidget(itemConfig as any, itemConfig.w || 4, itemConfig.h || 2);
      this.logEvent(`Added widget "${added.title}" at position (${added.x}, ${added.y}) [${added.w}x${added.h}].`);
    }
  }

  public toggleItemLock(item: GpGridItem): void {
    const nextLocked = !item.locked;
    const updated = this.widgets().map((it) => (it.id === item.id ? { ...it, locked: nextLocked } : it));
    this.widgets.set(updated);
    this.logEvent(`Widget "${item.title || item.id}" locked state changed to ${nextLocked}.`);
  }

  public updateItemTitle(item: GpGridItem, title: string): void {
    const updated = this.widgets().map((it) => (it.id === item.id ? { ...it, title } : it));
    this.widgets.set(updated);
  }

  public applySizePreset(item: GpGridItem, w: number, h: number): void {
    const maxW = Math.min(this.columns(), Math.max(item.minW ?? 1, w));
    const maxH = Math.max(item.minH ?? 1, h);
    const clampedX = Math.max(0, Math.min(this.columns() - maxW, item.x));
    const updated = this.widgets().map((it) => (it.id === item.id ? { ...it, x: clampedX, w: maxW, h: maxH } : it));
    this.widgets.set(updated);
    this.logEvent(`Resized "${item.title || item.id}" to ${maxW}×${maxH}.`);
  }

  public duplicateWidget(item: GpGridItem): void {
    const grid = this.gridComponent();
    if (!grid) {
      return;
    }
    const copy = grid.addWidget(
      {
        ...item,
        id: `${item.id}-copy-${Date.now().toString().slice(-3)}`,
        title: `${item.title || item.id} (Copy)`,
        locked: false,
        fixed: false,
        draggable: true,
        resizable: true,
        closeable: true
      },
      item.w,
      item.h
    );
    this.logEvent(`Duplicated widget as "${copy.title}".`);
  }

  public undoGrid(): void {
    if (this.gridComponent()?.undo()) {
      this.logEvent('Undid last layout change.');
    }
  }

  public redoGrid(): void {
    if (this.gridComponent()?.redo()) {
      this.logEvent('Redid layout change.');
    }
  }

  public onItemMoved(e: GpGridChangeEvent): void {
    this.logEvent(`Widget "${e.item.title || e.item.id}" moved from (${e.oldX}, ${e.oldY}) to (${e.newX}, ${e.newY}).`);
  }

  public onItemResized(e: GpGridChangeEvent): void {
    this.logEvent(`Widget "${e.item.title || e.item.id}" resized from ${e.oldW}x${e.oldH} to ${e.newW}x${e.newH}.`);
  }

  public onItemRemoved(item: GpGridItem): void {
    this.logEvent(`Widget "${item.title || item.id}" was closed and removed.`);
  }

  public onOptionsClicked(e: { event: MouseEvent; item: GpGridItem }): void {
    this.logEvent(`Options button clicked for widget "${e.item.title || e.item.id}".`);
  }

  public onOptionsClosed(e: GpGridOptionsCloseEvent): void {
    const label = e.item?.title || e.item?.id || 'Widget';
    this.logEvent(`Options modal closed for "${label}": ${e.summary}`);
  }

  public compactGrid(): void {
    this.gridComponent()?.compact();
    this.logEvent('Grid compacted vertically.');
  }

  public activeItemRules = computed<GpGridItemRule[]>(() => {
    if (!this.alertRulesEnabled()) {
      return [];
    }
    return [
      {
        id: 'demo-server-alert',
        itemId: 'w-kpi-srv',
        when: () => true,
        apply: { badge: 'ALERT > 85%', badgeSeverity: 'danger' }
      }
    ];
  });

  public hiddenCountOnActiveDevice = computed<number>(() => {
    const dev = this.gridComponent()?.activeDevice() || 'desktop';
    const doc = this.responsiveLayouts();
    if (!doc || !doc.layouts[dev]) {
      return 0;
    }
    return doc.layouts[dev].filter((p) => p.hidden).length;
  });

  public toggleHideOnDevice(item: GpGridItem): void {
    const dev = this.gridComponent()?.activeDevice() || 'desktop';
    this.gridComponent()?.toggleWidgetVisibilityOnDevice(item.id, dev);
    const hidden = this.gridComponent()?.isWidgetHiddenOnDevice(item.id, dev);
    this.logEvent(`Widget "${item.title || item.id}" ${hidden ? 'hidden' : 'shown'} on "${dev}".`);
  }

  public showAllHiddenOnDevice(): void {
    const dev = this.gridComponent()?.activeDevice() || 'desktop';
    const doc = this.responsiveLayouts();
    if (!doc || !doc.layouts[dev]) {
      return;
    }
    for (const p of doc.layouts[dev]) {
      if (p.hidden) {
        this.gridComponent()?.toggleWidgetVisibilityOnDevice(p.id, dev);
      }
    }
    this.logEvent(`Restored all hidden widgets on "${dev}".`);
  }

  public applyImportedJson(): void {
    const raw = this.importJsonDraft().trim();
    if (!raw) {
      return;
    }
    const ok = this.gridComponent()?.importResponsiveLayout(raw);
    if (ok) {
      this.importJsonDraft.set('');
      this.logEvent('Imported external layout JSON successfully (v3 multi-device applied).');
    } else {
      this.logEvent('Import failed: invalid layout JSON format.');
    }
  }

  public onDeviceModeChange(mode: GpGridDeviceMode): void {
    this.deviceMode.set(mode);
    this.gridComponent()?.setDeviceMode(mode);
    this.logEvent(`Switched authoring viewport to "${mode}".`);
  }

  public resetActiveDevice(): void {
    const dev = this.gridComponent()?.activeDevice() || 'desktop';
    this.gridComponent()?.resetDeviceLayout(dev);
    this.logEvent(`Reset "${dev}" layout to auto-cascade from larger breakpoint.`);
  }

  public copyResponsiveJson(): void {
    const json = this.formattedResponsiveJson();
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(json);
    }
    this.logEvent('Copied v3 multi-device layout JSON to clipboard (ready for external storage).');
  }

  public formattedResponsiveJson = computed(() => {
    const doc = this.responsiveLayouts() ?? GpGridEngine.createResponsiveDocument(this.widgets());
    return GpGridEngine.serializeResponsiveLayout(doc, true);
  });

  public formattedJson = computed(() => {
    return JSON.stringify(
      this.widgets().map((w) => ({
        id: w.id,
        title: w.title,
        x: w.x,
        y: w.y,
        w: w.w,
        h: w.h,
        locked: !!w.locked,
        fixed: !!w.fixed,
        draggable: w.draggable !== false,
        resizable: w.resizable !== false,
        closeable: w.closeable !== false
      })),
      null,
      2
    );
  });

  private logEvent(msg: string): void {
    this.lastEventLog.set(msg);
    this.eventHistory.update((prev) => [`[${new Date().toLocaleTimeString()}] ${msg}`, ...prev.slice(0, 19)]);
  }

  // --- API DOCUMENTATION DATA ---
  public importCode = "import { GpGrid, GpGridWidget, GpGridItem } from 'gp-grid';";

  public usageCode = `@Component({
  selector: 'app-dashboard',
  imports: [GpGrid, GpGridWidget],
  template: \`
    <gp-grid
      [(items)]="widgets"
      [columns]="12"
      [rowHeight]="80"
      [gap]="16"
      compactType="vertical"
      (itemMoved)="onItemMoved($event)"
      (itemResized)="onItemResized($event)"
    >
      <ng-template #widgetTemplate let-item>
        <gp-grid-widget
          [item]="item"
          [title]="item.title"
          [locked]="item.locked"
          [fixed]="item.fixed"
        >
          <!-- Any custom widget content here (KPI, Table, Chart, List) -->
          <div class="my-kpi-body">
            <h3>\${{ item.customData?.value }}</h3>
          </div>
        </gp-grid-widget>
      </ng-template>
    </gp-grid>
  \`
})
export class Dashboard {
  // Angular Signal Model
  public widgets = signal<GpGridItem[]>([
    { id: '1', x: 0, y: 0, w: 4, h: 2, title: 'Revenue KPI' },
    { id: '2', x: 4, y: 0, w: 4, h: 2, title: 'Server Load' },
    { id: '3', x: 8, y: 0, w: 4, h: 2, title: 'Critical Alert', locked: true }
  ]);
}`;

  public gridProperties: DocApiProperty[] = [
    {
      name: 'items',
      type: 'model<GpGridItem[]>',
      default: '[]',
      description: 'Two-way bound signal holding all grid widget items.'
    },
    {
      name: 'columns',
      type: 'input<number>',
      default: '12',
      description: 'Number of columns in the grid canvas.'
    },
    {
      name: 'rowHeight',
      type: 'input<number>',
      default: '80',
      description: 'Height of each grid row unit in pixels.'
    },
    {
      name: 'gap',
      type: 'input<number>',
      default: '16',
      description: 'Spacing between widgets in pixels.'
    },
    {
      name: 'minRows',
      type: 'input<number>',
      default: '2',
      description: 'Minimum number of rows rendered in container.'
    },
    {
      name: 'compactType',
      type: "input<'vertical' | 'none'>",
      default: "'vertical'",
      description: 'Compaction mode: vertical pack upwards vs free placement.'
    },
    {
      name: 'animate',
      type: 'input<boolean>',
      default: 'true',
      description: 'Hardware-accelerated CSS transition animations on layout shifts.'
    },
    {
      name: 'readonly',
      type: 'input<boolean>',
      default: 'false',
      description: 'Disables all drag and resize interactions when set to true.'
    },
    {
      name: 'showGridLines',
      type: 'input<boolean>',
      default: 'false',
      description: 'Displays aligned column and row guide cells overlay.'
    },
    {
      name: 'optionsMode',
      type: "input<'event' | 'modal'>",
      default: "'event'",
      description: 'Controls widget options UX: emit event only or open a gp-dialog modal.'
    },
    {
      name: 'showLockButton',
      type: 'input<boolean>',
      default: 'false',
      description: 'Renders an interactive lock/unlock toggle button in widget headers.'
    }
  ];

  public gridEvents: DocApiProperty[] = [
    {
      name: 'itemMoved',
      type: 'output<GpGridChangeEvent>',
      default: '-',
      description: 'Emitted when a widget finishes being dragged to a new position.'
    },
    {
      name: 'itemResized',
      type: 'output<GpGridChangeEvent>',
      default: '-',
      description: 'Emitted when a widget finishes being resized.'
    },
    {
      name: 'itemRemoved',
      type: 'output<GpGridItem>',
      default: '-',
      description: 'Emitted when a widget is closed/removed from the grid.'
    },
    {
      name: 'itemOptionsClick',
      type: 'output<{ event: MouseEvent; item: GpGridItem }>',
      default: '-',
      description: 'Emitted when a widget options button is clicked.'
    },
    {
      name: 'itemOptionsClose',
      type: 'output<GpGridOptionsCloseEvent>',
      default: '-',
      description: 'Emitted when a widget options modal closes, including a diff of any changes made while open.'
    },
    {
      name: 'itemNavigate',
      type: 'output<{ routerLink: string | any[]; queryParams?: any; item: GpGridItem }>',
      default: '-',
      description: 'Emitted when any interactive widget element or row with a routerLink is clicked.'
    },
    {
      name: 'itemClick',
      type: 'output<{ data?: any; item: GpGridItem }>',
      default: '-',
      description: 'Emitted when a widget data row, metric, or column is clicked.'
    },
    {
      name: 'layoutChanged',
      type: 'output<GpGridItem[]>',
      default: '-',
      description: 'Emitted whenever any item changes position or size.'
    }
  ];

  public widgetProperties: DocApiProperty[] = [
    {
      name: 'item',
      type: 'input<GpGridItem>',
      default: 'undefined',
      description: 'Backing grid item configuration object.'
    },
    {
      name: 'title',
      type: 'input<string>',
      default: "''",
      description: 'Title rendered in the widget header bar.'
    },
    {
      name: 'dataSource',
      type: 'input<GpWidgetDataSource<any>>',
      default: 'undefined',
      description:
        'Universal reactive data source (direct object, Signal, Observable, Subject, Promise, or provider function).'
    },
    {
      name: 'showHeader',
      type: 'input<boolean>',
      default: 'true',
      description: 'Whether the widget header bar is rendered.'
    },
    {
      name: 'draggable',
      type: 'input<boolean>',
      default: 'true',
      description: 'Whether the widget can be dragged by its header handle.'
    },
    {
      name: 'resizable',
      type: 'input<boolean>',
      default: 'true',
      description: 'Whether the bottom-right corner resize handle is enabled.'
    },
    {
      name: 'closeable',
      type: 'input<boolean>',
      default: 'true',
      description: 'Whether the close button is rendered in the header.'
    },
    {
      name: 'fixed',
      type: 'input<boolean>',
      default: 'false',
      description: 'Fixed in place: user cannot drag or resize the widget.'
    },
    {
      name: 'locked',
      type: 'input<boolean>',
      default: 'false',
      description: 'Locked in place: NEVER displaced by other moving widgets and cannot be dropped on.'
    },
    {
      name: 'widgetType',
      type: "input<'custom' | 'kpi' | 'chart' | 'table' | 'list' | 'progress'>",
      default: "'custom'",
      description:
        'Specialized typed widget type for automatic rendering of KPI, Chart, Table, List, or Progress widgets.'
    },
    {
      name: 'widgetData',
      type: 'input<any>',
      default: 'undefined',
      description:
        'Typed payload data matching GpKpiWidgetData, GpChartWidgetData, GpTableWidgetData, GpListWidgetData, or GpProgressWidgetData.'
    },
    {
      name: 'routerLink',
      type: 'input<string | any[]>',
      default: 'undefined',
      description: 'Angular router navigation target path or commands array.'
    },
    {
      name: 'refreshInterval',
      type: 'input<number>',
      default: 'undefined',
      description: 'Automatic polling interval in milliseconds for Observable/fetcher data sources.'
    }
  ];
}
