import { Component, ChangeDetectionStrategy, computed, signal } from '@angular/core';
import { RouterModule } from '@angular/router';
import { GpButton, GpTag, GpSegmentedControl, GpSegmentedOption } from 'gp-ui';
import { GpIcon } from 'gp-ui-icons';
import { DocCode } from '../../shared/doc-code';
import {
  UPCOMING_RELEASE,
  UpcomingFeatureItem,
  UpcomingPackage,
  UpcomingStatus
} from './whats-coming.data';

type StatusFilter = 'all' | UpcomingStatus;
type PackageFilter = 'all' | UpcomingPackage;

@Component({
  selector: 'app-whats-coming-page',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterModule, GpButton, GpTag, GpSegmentedControl, GpIcon, DocCode],
  templateUrl: './whats-coming.html',
  styleUrl: './whats-coming.scss'
})
export class WhatsComingPage {
  protected readonly release = UPCOMING_RELEASE;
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
    { label: 'gp-ui-theme', value: 'gp-ui-theme' },
    { label: 'gp-css', value: 'gp-css' },
    { label: 'gp-ui', value: 'gp-ui' },
    { label: 'gp-grid', value: 'gp-grid' },
    { label: 'gp-rules', value: 'gp-rules' },
    { label: 'Ecosystem', value: 'ecosystem' }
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
      return 'Ready in Branch';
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
