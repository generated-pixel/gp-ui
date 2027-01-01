import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GpTable } from './table';
import { GpColumn } from '../column/column';

describe('GpTable', () => {
  let component: GpTable;
  let fixture: ComponentFixture<GpTable>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GpTable, GpColumn]
    }).compileComponents();

    fixture = TestBed.createComponent(GpTable);
    component = fixture.componentInstance;
    fixture.componentRef.setInput('value', [
      { id: 1, name: 'Alice', role: 'Admin' },
      { id: 2, name: 'Bob', role: 'User' },
      { id: 3, name: 'Charlie', role: 'Developer' }
    ]);
    fixture.detectChanges();
  });

  it('should create the table component', () => {
    expect(component).toBeTruthy();
  });

  it('should resolve nested field data properly', () => {
    const data = { user: { profile: { name: 'Dave' } } };
    const val = component.resolveFieldData(data, 'user.profile.name');
    expect(val).toBe('Dave');
  });

  it('should sort data when sort is called', () => {
    component.sort('name');
    const sorted = component['sortedRows']();
    expect(sorted[0].name).toBe('Alice');
    expect(sorted[2].name).toBe('Charlie');

    // Toggle descending
    component.sort('name');
    const desc = component['sortedRows']();
    expect(desc[0].name).toBe('Charlie');
    expect(desc[2].name).toBe('Alice');
  });

  it('virtualizes large datasets, supports per-column filters, refresh(), and guards interactive cell clicks', () => {
    const bigData = Array.from({ length: 1000 }, (_, i) => ({
      id: i + 1,
      name: `Item ${i + 1}`,
      role: i % 2 === 0 ? 'Admin' : 'User'
    }));
    fixture.componentRef.setInput('value', bigData);
    fixture.componentRef.setInput('virtualScroll', true);
    fixture.componentRef.setInput('virtualRowHeight', 40);
    fixture.componentRef.setInput('virtualOverscan', 4);
    fixture.componentRef.setInput('selectionMode', 'single');
    fixture.detectChanges();

    // Only a small window of rows is rendered in the DOM instead of all 1,000
    const renderedRows = fixture.nativeElement.querySelectorAll('tbody tr.gp-table__row');
    expect(renderedRows.length).toBeGreaterThan(0);
    expect(renderedRows.length).toBeLessThan(40);

    // Per-column filter narrows results
    component.setColumnFilter('role', 'Admin');
    fixture.detectChanges();
    expect(component['filteredRows']().length).toBe(500);

    // Interactive cell click guard ignores clicks originating inside an input/button
    const inputEl = document.createElement('input');
    const fakeEvent = { target: inputEl } as unknown as MouseEvent;
    component.onRowClick(bigData[0], fakeEvent);
    expect(component.selection()).toBeNull();

    // In-place cell edit + refresh() re-evaluates filter/sort
    bigData[0].role = 'Viewer';
    component.refresh();
    expect(component['filteredRows']().length).toBe(499);
  });

  it('auto-sizes boolean columns to compact widths and supports resetColumnWidths()', () => {
    @Component({
      imports: [GpTable, GpColumn],
      template: `
        <gp-table [value]="rows" [autoSizeColumns]="true" [resizableColumns]="true">
          <gp-column field="active" header="On" />
          <gp-column field="name" header="Project Name" />
        </gp-table>
      `
    })
    class HostComp {
      rows = [
        { id: 1, active: true, name: 'Enterprise Platform' },
        { id: 2, active: false, name: 'Design System' }
      ];
    }

    const hostFixture = TestBed.createComponent(HostComp);
    hostFixture.detectChanges();
    const tableDebug = hostFixture.debugElement.children[0].componentInstance as GpTable;
    tableDebug.runAutoSize();
    hostFixture.detectChanges();

    const cols = tableDebug.columns();
    const activeW = parseFloat(tableDebug.getColumnWidth(cols[0]) || '0');
    const nameW = parseFloat(tableDebug.getColumnWidth(cols[1]) || '0');

    // Boolean column auto-sizes compactly (< 90px) and narrower than the text column
    expect(activeW).toBeGreaterThanOrEqual(52);
    expect(activeW).toBeLessThanOrEqual(90);
    expect(nameW).toBeGreaterThan(activeW);

    tableDebug.resetColumnWidths();
    expect(tableDebug.getColumnWidth(cols[0])).toBeNull();
  });

  it('container-fit strategy protects action/compact columns and flexes fill columns to fit', () => {
    @Component({
      imports: [GpTable, GpColumn],
      template: `
        <gp-table [value]="rows" [autoSizeColumns]="true" autoSizeStrategy="fit">
          <gp-column field="id" header="ID" />
          <gp-column field="name" header="Project Name" sizeMode="fill" minWidth="140px" />
          <gp-column field="active" header="Live" />
          <gp-column header="Actions" [frozen]="'right'">
            <ng-template #body>
              <button type="button" class="gp-button">Save</button>
            </ng-template>
          </gp-column>
        </gp-table>
      `
    })
    class FitHostComp {
      rows = [{ id: 101, name: 'Very Long Enterprise Platform Modernization Initiative', active: true }];
    }

    const hostFixture = TestBed.createComponent(FitHostComp);
    hostFixture.detectChanges();
    const tableDebug = hostFixture.debugElement.children[0].componentInstance as GpTable;
    const wrapper = hostFixture.nativeElement.querySelector('.gp-table__wrapper') as HTMLElement;
    Object.defineProperty(wrapper, 'clientWidth', { configurable: true, value: 460 });

    tableDebug.runAutoSize();
    hostFixture.detectChanges();

    const cols = tableDebug.columns();
    const idW = parseFloat(tableDebug.getColumnWidth(cols[0]) || '0');
    const nameW = parseFloat(tableDebug.getColumnWidth(cols[1]) || '0');
    const liveW = parseFloat(tableDebug.getColumnWidth(cols[2]) || '0');
    const actionsW = parseFloat(tableDebug.getColumnWidth(cols[3]) || '0');

    expect(actionsW).toBeGreaterThanOrEqual(110);
    expect(nameW).toBeGreaterThanOrEqual(140);
    expect(idW + nameW + liveW + actionsW).toBeLessThanOrEqual(460);
  });
});
