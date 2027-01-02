import { Component, ChangeDetectionStrategy, computed, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { GpTag, GpSegmentedControl, GpSegmentedOption } from 'gp-ui';
import { GpIcon } from 'gp-ui-icons';
import { ProjectKind, ProjectLocRow, REPO_STATS } from './stats-for-nerds.data';

type KindFilter = 'all' | ProjectKind;
type SortColumn = 'project' | 'files' | 'total' | 'tsJs' | 'html' | 'cssScss' | 'tests' | 'unitTests';

interface LanguageSlice {
  label: string;
  lines: number;
  pct: number;
  color: string;
}

@Component({
  selector: 'app-stats-for-nerds-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DecimalPipe, GpTag, GpSegmentedControl, GpIcon],
  templateUrl: './stats-for-nerds.html',
  styleUrl: './stats-for-nerds.scss'
})
export class StatsForNerdsPage {
  protected readonly stats = REPO_STATS;
  protected readonly kindFilter = signal<KindFilter>('all');
  protected readonly sortColumn = signal<SortColumn>('total');
  protected readonly sortDesc = signal<boolean>(true);

  protected readonly kindOptions: GpSegmentedOption<KindFilter>[] = [
    { label: 'All Projects', value: 'all' },
    { label: 'Libraries', value: 'library' },
    { label: 'Demo App', value: 'app' },
    { label: 'Tooling & Tests', value: 'tooling' }
  ];

  protected readonly languageBreakdown = computed<LanguageSlice[]>(() => {
    const t = this.stats.totals;
    const total = Math.max(t.total, 1);
    return [
      { label: 'TypeScript / JS', lines: t.tsJs, pct: Number(((t.tsJs / total) * 100).toFixed(1)), color: '#6366f1' },
      { label: 'CSS / SCSS', lines: t.cssScss, pct: Number(((t.cssScss / total) * 100).toFixed(1)), color: '#06b6d4' },
      { label: 'HTML Templates', lines: t.html, pct: Number(((t.html / total) * 100).toFixed(1)), color: '#f59e0b' },
      { label: 'Unit & Spec Tests', lines: t.tests, pct: Number(((t.tests / total) * 100).toFixed(1)), color: '#10b981' }
    ];
  });

  protected readonly maxProjectLines = computed(() =>
    Math.max(...this.stats.projects.map((p) => p.total), 1)
  );

  protected readonly visibleProjects = computed<ProjectLocRow[]>(() => {
    const filter = this.kindFilter();
    const col = this.sortColumn();
    const desc = this.sortDesc();
    const rows =
      filter === 'all' ? [...this.stats.projects] : this.stats.projects.filter((p) => p.kind === filter);

    rows.sort((a, b) => {
      if (col === 'project') {
        const cmp = a.project.localeCompare(b.project);
        return desc ? -cmp : cmp;
      }
      const diff = a[col] - b[col];
      return desc ? -diff : diff;
    });
    return rows;
  });

  protected readonly filteredTotals = computed(() => {
    return this.visibleProjects().reduce(
      (acc, p) => {
        acc.files += p.files;
        acc.total += p.total;
        acc.tsJs += p.tsJs;
        acc.html += p.html;
        acc.cssScss += p.cssScss;
        acc.tests += p.tests;
        acc.testFiles += p.testFiles;
        acc.unitTests += p.unitTests;
        return acc;
      },
      { files: 0, total: 0, tsJs: 0, html: 0, cssScss: 0, tests: 0, testFiles: 0, unitTests: 0 }
    );
  });

  protected onKindChange(next: KindFilter | null): void {
    this.kindFilter.set(next ?? 'all');
  }

  protected toggleSort(col: SortColumn): void {
    if (this.sortColumn() === col) {
      this.sortDesc.update((d) => !d);
    } else {
      this.sortColumn.set(col);
      this.sortDesc.set(col !== 'project');
    }
  }

  protected sortIndicator(col: SortColumn): string {
    if (this.sortColumn() !== col) {
      return '';
    }

    return this.sortDesc() ? '↓' : '↑';
  }

  protected barWidth(lines: number): string {
    return `${Math.max(2, Math.round((lines / this.maxProjectLines()) * 100))}%`;
  }

  protected kindSeverity(kind: ProjectKind): 'primary' | 'success' | 'info' {
    if (kind === 'library') {
      return 'primary';
    }
    if (kind === 'app') {
      return 'success';
    }

    return 'info';
  }

  protected kindLabel(kind: ProjectKind): string {
    if (kind === 'library') {
      return 'Library';
    }
    if (kind === 'app') {
      return 'App';
    }

    return 'Tooling';
  }
}
