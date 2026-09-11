import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { GpBadge, GpButton, GpSwitch, GpToast } from 'gp-ui';
import { GpListReport, GpMeasureQuery } from 'gp-analytics';
import { DocApiProperty, DocApiTable } from '../../../shared/doc-api-table';
import { DocCode } from '../../../shared/doc-code';
import { ANALYTICS_SAMPLE_RECORDS } from '../analytics-demo-data';

@Component({
  selector: 'app-list-report-demo',
  standalone: true,
  imports: [
    FormsModule,
    GpBadge,
    GpButton,
    GpSwitch,
    GpToast,
    GpListReport,
    DocApiTable,
    DocCode
  ],
  templateUrl: './list-report-demo.html',
  styleUrl: './list-report-demo.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ListReportDemo {
  // Demo interactive mode: 'aggregated' | 'detail'
  readonly reportMode = signal<'aggregated' | 'detail'>('aggregated');

  // Interactive option toggles
  readonly showLineNumbers = signal<boolean>(true);
  readonly showHeaders = signal<boolean>(true);
  readonly showGrandTotal = signal<boolean>(true);
  readonly searchable = signal<boolean>(true);
  readonly paginated = signal<boolean>(true);
  readonly exportable = signal<boolean>(true);
  readonly loading = signal<boolean>(false);

  // Sample data records
  readonly records = signal<Record<string, any>[]>(ANALYTICS_SAMPLE_RECORDS);

  // Aggregated mode dimensions & measures
  readonly aggregatedDimensions: string[] = ['customer_name', 'region', 'status'];
  readonly aggregatedMeasures: GpMeasureQuery[] = [
    { fieldId: 'total', aggregation: 'sum', alias: 'total_revenue' },
    { fieldId: 'quantity', aggregation: 'sum', alias: 'units_sold' },
    { fieldId: 'total', aggregation: 'avg', alias: 'avg_order_value' }
  ];

  // Active dimensions/measures based on mode
  readonly activeDimensions = computed(() => {
    return this.reportMode() === 'aggregated' ? this.aggregatedDimensions : [];
  });

  readonly activeMeasures = computed(() => {
    return this.reportMode() === 'aggregated' ? this.aggregatedMeasures : [];
  });

  readonly activeTitle = computed(() => {
    return this.reportMode() === 'aggregated'
      ? 'Sales Performance by Account & Region'
      : 'Raw Transaction Order Log';
  });

  readonly activeSubtitle = computed(() => {
    return this.reportMode() === 'aggregated'
      ? 'Multi-dimensional aggregated financial report with live query execution'
      : 'Unaggregated transactional listing with client-side sorting and search';
  });

  readonly activeIcon = computed(() => {
    return this.reportMode() === 'aggregated' ? '📊' : '📋';
  });

  simulateLoading(): void {
    this.loading.set(true);
    setTimeout(() => {
      this.loading.set(false);
    }, 1200);
  }

  readonly usageCode = `<gp-list-report
  [title]="'Sales Performance by Account & Region'"
  [subtitle]="'Multi-dimensional aggregated financial report'"
  [icon]="'📊'"
  [records]="records()"
  [dimensions]="['customer_name', 'region', 'status']"
  [measures]="[
    { fieldId: 'total', aggregation: 'sum', alias: 'total_revenue' },
    { fieldId: 'quantity', aggregation: 'sum', alias: 'units_sold' },
    { fieldId: 'total', aggregation: 'avg', alias: 'avg_order_value' }
  ]"
  [showLineNumbers]="true"
  [showHeaders]="true"
  [showGrandTotal]="true"
  [searchable]="true"
  [paginated]="true"
  [exportable]="true"
  [loading]="isLoading()"
/>`;

  readonly properties: DocApiProperty[] = [
    {
      name: 'title',
      type: 'string',
      default: "'List Report'",
      description: 'Main report title displayed in the header bar.'
    },
    {
      name: 'subtitle',
      type: 'string',
      default: "''",
      description: 'Optional descriptive subtitle displayed below the title.'
    },
    {
      name: 'icon',
      type: 'string',
      default: "'📋'",
      description: 'Emoji or icon indicator shown next to the report title.'
    },
    {
      name: 'records',
      type: 'Record<string, any>[]',
      default: '[]',
      description: 'Array of data records feeding into the report.'
    },
    {
      name: 'dimensions',
      type: 'string[]',
      default: '[]',
      description: 'Grouping field IDs for analytical aggregation. If omitted with measures, raw record keys are used.'
    },
    {
      name: 'measures',
      type: 'GpMeasureQuery[]',
      default: '[]',
      description: 'Array of measure aggregation specifications (fieldId, aggregation, alias).'
    },
    {
      name: 'showHeaders',
      type: 'boolean',
      default: 'true',
      description: 'Whether to display the table header row with column titles.'
    },
    {
      name: 'showLineNumbers',
      type: 'boolean',
      default: 'true',
      description: 'Whether to render row index numbers in the first column.'
    },
    {
      name: 'showGrandTotal',
      type: 'boolean',
      default: 'false',
      description: 'Whether to render a grand total rollup footer row when measures are present.'
    },
    {
      name: 'searchable',
      type: 'boolean',
      default: 'true',
      description: 'Whether to show the interactive search input filter.'
    },
    {
      name: 'paginated',
      type: 'boolean',
      default: 'true',
      description: 'Whether to enable pagination and page size selector.'
    },
    {
      name: 'exportable',
      type: 'boolean',
      default: 'true',
      description: 'Whether to render the CSV export download button in the header.'
    },
    {
      name: 'loading',
      type: 'boolean',
      default: 'false',
      description: 'When true, blocks the report container with a backdrop blur and loading spinner via gp-block-ui.'
    }
  ];
}
