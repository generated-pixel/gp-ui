import { describe, expect, it, vi } from 'vitest';
import { TestBed } from '@angular/core/testing';
import { GpListReport } from './list-report';
import { GpDataEngineService } from '../../../services/data-engine.service';
import { GpTranslationService } from '../../../services/translation.service';

describe('GpListReport', () => {
  const mockData = [
    { customer: 'Northwind', category: 'Beverages', revenue: 1200 },
    { customer: 'Northwind', category: 'Produce', revenue: 800 },
    { customer: 'Acme', category: 'Beverages', revenue: 3000 }
  ];

  function createComponent() {
    TestBed.configureTestingModule({
      imports: [GpListReport],
      providers: [GpDataEngineService, GpTranslationService]
    });
    const fixture = TestBed.createComponent(GpListReport);
    const component = fixture.componentInstance;
    return { fixture, component };
  }

  it('renders with default inputs', () => {
    const { component } = createComponent();
    expect(component.title()).toBe('List Report');
    expect(component.icon()).toBe('📋');
    expect(component.pageSize()).toBe(10);
    expect(component.currentPage()).toBe(1);
  });

  it('infers columns and displays raw records directly when no dimensions/measures are passed', () => {
    const { fixture, component } = createComponent();
    fixture.componentRef.setInput('records', mockData);
    fixture.detectChanges();

    const cols = component.columns();
    expect(cols.length).toBeGreaterThan(0);
    expect(cols.map((c) => c.key)).toContain('customer');
    expect(cols.map((c) => c.key)).toContain('category');
    expect(cols.map((c) => c.key)).toContain('revenue');

    expect(component.filteredRows()).toHaveLength(3);
    expect(component.paginatedRows()).toHaveLength(3);
  });

  it('aggregates data by dimensions and measures using data engine', () => {
    const { fixture, component } = createComponent();
    fixture.componentRef.setInput('records', mockData);
    fixture.componentRef.setInput('dimensions', ['customer']);
    fixture.componentRef.setInput('measures', [{ fieldId: 'revenue', aggregation: 'sum' }]);
    fixture.detectChanges();

    const res = component.queryResult();
    expect(res).toBeDefined();
    expect(res!.totalCount).toBe(2); // Northwind, Acme

    const northwind = component.sourceRows().find((r) => r['customer'] === 'Northwind');
    expect(northwind!['revenue_sum']).toBe(2000);

    const acme = component.sourceRows().find((r) => r['customer'] === 'Acme');
    expect(acme!['revenue_sum']).toBe(3000);
  });

  it('generates columns with formatted headers and measure metadata', () => {
    const { fixture, component } = createComponent();
    fixture.componentRef.setInput('dimensions', ['customer']);
    fixture.componentRef.setInput('measures', [{ fieldId: 'revenue', aggregation: 'sum' }]);
    fixture.detectChanges();

    const cols = component.columns();
    expect(cols).toHaveLength(2);
    expect(cols[0].isDimension).toBe(true);
    expect(cols[0].header).toBe('Customer');
    expect(cols[1].isMeasure).toBe(true);
    expect(cols[1].header).toBe('Revenue (SUM)');
  });

  it('filters rows based on searchQuery signal', () => {
    const { fixture, component } = createComponent();
    fixture.componentRef.setInput('records', mockData);
    fixture.componentRef.setInput('dimensions', ['customer']);
    fixture.componentRef.setInput('measures', [{ fieldId: 'revenue', aggregation: 'sum' }]);
    fixture.detectChanges();

    expect(component.filteredRows()).toHaveLength(2);

    // Search for 'Acme'
    component.onSearchChange('Acme');
    fixture.detectChanges();

    expect(component.filteredRows()).toHaveLength(1);
    expect(component.filteredRows()[0]['customer']).toBe('Acme');

    // Search for non-existent term
    component.onSearchChange('XYZ');
    fixture.detectChanges();
    expect(component.filteredRows()).toHaveLength(0);
  });

  it('paginates rows when pageSize is smaller than total rows', () => {
    const { fixture, component } = createComponent();
    fixture.componentRef.setInput('records', mockData);
    fixture.componentRef.setInput('dimensions', ['customer']);
    fixture.componentRef.setInput('measures', [{ fieldId: 'revenue', aggregation: 'sum' }]);
    fixture.detectChanges();

    // Total 2 groups: Northwind, Acme. Set pageSize to 1
    component.setPageSize(1);
    fixture.detectChanges();

    expect(component.totalPages()).toBe(2);
    expect(component.paginatedRows()).toHaveLength(1);

    // Page 2
    component.goToPage(2);
    fixture.detectChanges();
    expect(component.currentPage()).toBe(2);
    expect(component.paginatedRows()).toHaveLength(1);

    // Clamping test
    component.goToPage(999);
    expect(component.currentPage()).toBe(2);

    component.goToPage(-5);
    expect(component.currentPage()).toBe(1);
  });

  it('sorts records ascending and descending on onSort', () => {
    const { fixture, component } = createComponent();
    fixture.componentRef.setInput('records', [
      { id: 1, name: 'Charlie', score: 30 },
      { id: 2, name: 'Alice', score: 90 },
      { id: 3, name: 'Bob', score: 60 }
    ]);
    fixture.detectChanges();

    // Sort by name ascending
    component.onSort('name');
    fixture.detectChanges();
    expect(component.sortColumn()).toBe('name');
    expect(component.sortOrder()).toBe('asc');
    expect(component.filteredRows()[0]['name']).toBe('Alice');
    expect(component.filteredRows()[2]['name']).toBe('Charlie');

    // Toggle to descending
    component.onSort('name');
    fixture.detectChanges();
    expect(component.sortOrder()).toBe('desc');
    expect(component.filteredRows()[0]['name']).toBe('Charlie');
    expect(component.filteredRows()[2]['name']).toBe('Alice');
  });

  it('exports filtered rows to CSV', () => {
    const { fixture, component } = createComponent();
    fixture.componentRef.setInput('records', mockData);
    fixture.detectChanges();

    const createObjectURLSpy = vi.fn().mockReturnValue('blob:mock-url');
    const revokeObjectURLSpy = vi.fn();
    globalThis.URL.createObjectURL = createObjectURLSpy;
    globalThis.URL.revokeObjectURL = revokeObjectURLSpy;

    const appendChildSpy = vi.spyOn(document.body, 'appendChild');
    const removeChildSpy = vi.spyOn(document.body, 'removeChild');

    component.exportToCsv();

    expect(createObjectURLSpy).toHaveBeenCalled();
    expect(appendChildSpy).toHaveBeenCalled();
    expect(removeChildSpy).toHaveBeenCalled();
  });
});
