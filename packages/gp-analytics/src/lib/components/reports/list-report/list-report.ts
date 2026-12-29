import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
  signal
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { GpBlockUI, GpButton, GpInputTextDirective, GpSelect, GpTag } from '@generatedpixel/gp-ui';
import { GpAnalyticsComponent } from '../../base/gp-analytics-component';
import { GpDataEngineService } from '../../../services/data-engine.service';
import { GpLocaleFormatterService } from '../../../services/locale-formatter.service';
import { GpAnalyticalQuerySpec, GpMeasureQuery } from '../../../models/query.model';

@Component({
  selector: 'gp-list-report',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    GpButton,
    GpInputTextDirective,
    GpSelect,
    GpTag,
    GpBlockUI
  ],
  templateUrl: './list-report.html',
  styleUrl: './list-report.scss',
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class GpListReport extends GpAnalyticsComponent {
  protected readonly engine = inject(GpDataEngineService);
  protected readonly localeFormatter = inject(GpLocaleFormatterService);

  readonly title = input<string>('List Report');
  readonly subtitle = input<string>('');
  readonly icon = input<string>('📋');
  readonly records = input<Record<string, any>[]>([]);
  readonly dimensions = input<string[]>([]);
  readonly measures = input<GpMeasureQuery[]>([]);
  readonly showHeaders = input<boolean>(true);
  readonly showLineNumbers = input<boolean>(true);
  readonly showGrandTotal = input<boolean>(false);
  readonly exportable = input<boolean>(true);
  readonly searchable = input<boolean>(true);
  readonly paginated = input<boolean>(true);

  readonly searchQuery = signal<string>('');
  readonly currentPage = signal<number>(1);
  readonly pageSize = signal<number>(10);
  readonly sortColumn = signal<string | null>(null);
  readonly sortOrder = signal<'asc' | 'desc'>('asc');
  protected readonly Math = Math;

  readonly pageSizeOptions = [
    { label: '5 per page', value: 5 },
    { label: '10 per page', value: 10 },
    { label: '25 per page', value: 25 },
    { label: '50 per page', value: 50 },
    { label: 'All rows', value: 999999 }
  ];

  /**
   * Computed column metadata.
   * If dimensions/measures are provided, builds typed column definitions.
   * Otherwise, infers columns from the record keys.
   */
  readonly columns = computed(() => {
    const cols: { key: string; header: string; isDimension: boolean; isMeasure: boolean }[] = [];

    for (const dim of this.dimensions()) {
      cols.push({
        key: dim,
        header: this.formatHeader(dim),
        isDimension: true,
        isMeasure: false
      });
    }

    for (const m of this.measures()) {
      const key = m.alias || `${m.fieldId}_${m.aggregation}`;
      cols.push({
        key,
        header: `${this.formatHeader(m.fieldId)} (${m.aggregation.toUpperCase()})`,
        isDimension: false,
        isMeasure: true
      });
    }

    // Infer columns from records if neither dimensions nor measures are specified
    if (cols.length === 0) {
      const raw = this.records();
      if (raw && raw.length > 0) {
        const keys = Object.keys(raw[0]).filter((k) => !k.startsWith('_'));
        for (const key of keys) {
          cols.push({
            key,
            header: this.formatHeader(key),
            isDimension: typeof raw[0][key] === 'string',
            isMeasure: typeof raw[0][key] === 'number'
          });
        }
      }
    }

    return cols;
  });

  /**
   * Computed analytical query execution result when measures are configured.
   */
  readonly queryResult = computed(() => {
    const raw = this.records();
    if (!raw || raw.length === 0) {
      return null;
    }

    if (this.measures().length > 0) {
      const sorts = this.sortColumn()
        ? [{ fieldId: this.sortColumn()!, order: this.sortOrder() }]
        : undefined;

      const spec: GpAnalyticalQuerySpec = {
        dimensions: this.dimensions(),
        measures: this.measures(),
        sorts
      };

      return this.engine.executeQuery(raw, spec);
    }

    return null;
  });

  /**
   * Computed source rows (either from analytical engine or raw records).
   */
  readonly sourceRows = computed(() => {
    const res = this.queryResult();
    if (res) {
      return res.rows;
    }

    const raw = this.records();
    if (!raw || raw.length === 0) {
      return [];
    }

    const sortCol = this.sortColumn();
    if (!sortCol) {
      return raw;
    }

    const order = this.sortOrder() === 'asc' ? 1 : -1;
    return [...raw].sort((a, b) => {
      const valA = a[sortCol];
      const valB = b[sortCol];
      if (valA == null && valB == null) {
        return 0;
      }
      if (valA == null) {
        return 1;
      }
      if (valB == null) {
        return -1;
      }
      if (typeof valA === 'number' && typeof valB === 'number') {
        return (valA - valB) * order;
      }
      return String(valA).localeCompare(String(valB)) * order;
    });
  });

  /**
   * Computed list of rows filtered by the active search query.
   */
  readonly filteredRows = computed(() => {
    const rows = this.sourceRows();
    if (!rows || rows.length === 0) {
      return [];
    }

    const q = this.searchQuery().trim().toLowerCase();
    if (!q) {
      return rows;
    }

    const cols = this.columns();
    return rows.filter((row) =>
      cols.some((col) =>
        String(row[col.key] ?? '')
          .toLowerCase()
          .includes(q)
      )
    );
  });

  /**
   * Computed total number of pages based on filtered records.
   */
  readonly totalPages = computed(() => {
    const total = this.filteredRows().length;
    return Math.max(1, Math.ceil(total / this.pageSize()));
  });

  /**
   * Computed rows for the active page.
   */
  readonly paginatedRows = computed(() => {
    const filtered = this.filteredRows();
    if (!filtered || filtered.length === 0) {
      return [];
    }

    if (!this.paginated()) {
      return filtered;
    }

    const page = this.currentPage();
    const size = this.pageSize();
    const start = (page - 1) * size;
    return filtered.slice(start, start + size);
  });

  /**
   * Updates search query and resets page to 1.
   */
  onSearchChange(query: string): void {
    this.searchQuery.set(query);
    this.currentPage.set(1);
  }

  /**
   * Navigates to a specific page.
   */
  goToPage(page: number): void {
    const clamped = Math.max(1, Math.min(page, this.totalPages()));
    this.currentPage.set(clamped);
  }

  /**
   * Sets page size and resets to page 1.
   */
  setPageSize(size: number): void {
    this.pageSize.set(size);
    this.currentPage.set(1);
  }

  /**
   * Toggles or updates sort column and direction.
   */
  onSort(columnKey: string): void {
    if (this.sortColumn() === columnKey) {
      this.sortOrder.update((o) => (o === 'asc' ? 'desc' : 'asc'));
    } else {
      this.sortColumn.set(columnKey);
      this.sortOrder.set('asc');
    }
  }

  /**
   * Exports the currently filtered rows to CSV.
   */
  exportToCsv(): void {
    const rows = this.filteredRows();
    if (!rows || rows.length === 0) {
      return;
    }

    const cols = this.columns();
    const headers = cols.map((c) => `"${c.header}"`).join(',');
    const csvRows = rows.map((row) =>
      cols.map((c) => `"${row[c.key] ?? ''}"`).join(',')
    );

    const csvContent = [headers, ...csvRows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute(
      'download',
      `${(this.title() || 'list_report').toLowerCase().replace(/\s+/g, '_')}_export.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  /**
   * Formats a cell value for display.
   */
  formatCellValue(col: { key: string; isMeasure: boolean }, val: any): string {
    if (val == null) {
      return '—';
    }
    if (col.isMeasure && typeof val === 'number') {
      return this.localeFormatter.formatNumber(val);
    }
    return String(val);
  }

  /**
   * Formats a grand total value for display.
   */
  formatGrandTotal(val: any): string {
    if (val == null) {
      return '—';
    }
    if (typeof val === 'number') {
      return this.localeFormatter.formatNumber(val);
    }
    return String(val);
  }

  /**
   * Formats a header string by replacing underscores/dashes with spaces and capitalizing words.
   */
  private formatHeader(str: string): string {
    return str.replace(/[-_]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  }
}