import { Component, ChangeDetectionStrategy, computed, inject, signal } from '@angular/core';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { GpButton, GpTag, GpSegmentedControl, GpSegmentedOption } from 'gp-ui';
import { GpIcon } from 'gp-ui-icons';
import { DocCode } from '../../shared/doc-code';
import {
  RELEASE_V13,
  UPCOMING_V14_RELEASE,
  UpcomingFeatureItem,
  UpcomingPackage,
  UpcomingReleaseMeta,
  UpcomingStatus
} from './whats-coming.data';

type StatusFilter = 'all' | UpcomingStatus;
type PackageFilter = 'all' | UpcomingPackage;

const PACKAGE_LABELS: Record<UpcomingPackage, string> = {
  'gp-analytics': 'gp-analytics',
  'gp-a11y': 'gp-a11y',
  'gp-ui-theme': 'gp-ui-theme',
  'gp-css': 'gp-css',
  'gp-ui': 'gp-ui',
  'gp-grid': 'gp-grid',
  'gp-rules': 'gp-rules',
  ecosystem: 'Ecosystem'
};

@Component({
  selector: 'app-whats-coming-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterModule, GpButton, GpTag, GpSegmentedControl, GpIcon, DocCode],
  templateUrl: './whats-coming.html',
  styleUrl: './whats-coming.scss'
})
export class WhatsComingPage {
  private readonly route = inject(ActivatedRoute);

  protected readonly release: UpcomingReleaseMeta =
    this.route.snapshot.data['release'] === '1.3' ? RELEASE_V13 : UPCOMING_V14_RELEASE;

  protected readonly isReleased = Boolean(this.release.released);
  protected readonly statusFilter = signal<StatusFilter>('all');
  protected readonly packageFilter = signal<PackageFilter>('all');

  protected readonly statusOptions: GpSegmentedOption<StatusFilter>[] = [
    { label: 'All', value: 'all' },
    { label: 'Ready', value: 'ready' },
    { label: 'In Progress', value: 'in-progress' },
    { label: 'Planned', value: 'planned' }
  ];

  protected readonly packageFilters: { label: string; value: PackageFilter }[] = [
    { label: 'All Packages', value: 'all' },
    ...Array.from(new Set(this.release.items.map((item) => item.package))).map((pkg) => ({
      label: PACKAGE_LABELS[pkg],
      value: pkg
    }))
  ];

  protected readonly counts = computed(() => {
    const items = this.release.items;
    return {
      total: items.length,
      ready: items.filter((i) => i.status === 'ready').length,
      inProgress: items.filter((i) => i.status === 'in-progress').length,
      planned: items.filter((i) => i.status === 'planned').length
    };
  });

  protected readonly filteredItems = computed<UpcomingFeatureItem[]>(() => {
    const status = this.statusFilter();
    const pkg = this.packageFilter();
    return this.release.items.filter((item) => {
      const statusOk = status === 'all' || item.status === status;
      const pkgOk = pkg === 'all' || item.package === pkg;
      return statusOk && pkgOk;
    });
  });

  protected onStatusChange(next: StatusFilter | null): void {
    this.statusFilter.set(next ?? 'all');
  }

  protected selectPackage(pkg: PackageFilter): void {
    this.packageFilter.set(pkg);
  }

  protected statusLabel(status: UpcomingStatus): string {
    if (status === 'ready') {
      return this.isReleased ? 'Shipped' : 'Ready in Branch';
    }
    if (status === 'in-progress') {
      return 'In Progress';
    }
    return 'Planned';
  }

  protected statusSeverity(status: UpcomingStatus): 'success' | 'warning' | 'info' {
    if (status === 'ready') {
      return 'success';
    }
    if (status === 'in-progress') {
      return 'warning';
    }
    return 'info';
  }
}
