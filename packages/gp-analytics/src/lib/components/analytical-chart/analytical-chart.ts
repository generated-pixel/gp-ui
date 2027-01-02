import { Component, ChangeDetectionStrategy, ViewEncapsulation, input, output, computed } from '@angular/core';
import { GpAnalyticsFilter, GpChartConfig, GpChartPoint, GpChartSeriesResult } from '../../models/analytics.models';
import { GpAnalyticsEngine } from '../../engine/analytics-engine';

/**
 * Zero-dependency, theme-aware SVG analytical charts (`bar`, `horizontal-bar`, `line`, `donut`, `kpi`)
 * with WCAG 2.1 AA keyboard operability and click-to-cross-filter support.
 */
@Component({
  selector: 'gp-analytical-chart',
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `
    <div
      class="gp-analytical-chart"
      [class.gp-analytical-chart--embedded]="embedded()"
      role="region"
      [attr.aria-label]="title() || config().measure.label"
    >
      @if (title() && !embedded()) {
        <div class="gp-analytical-chart__header">
          <span class="gp-analytical-chart__title">{{ title() }}</span>
          <span class="gp-analytical-chart__total">{{ formatVal(series().total) }}</span>
        </div>
      }

      @if (config().type === 'kpi') {
        <div class="gp-analytical-chart__kpi">
          <div class="gp-analytical-chart__kpi-value">{{ formatVal(series().total) }}</div>
          <div class="gp-analytical-chart__kpi-label">
            {{ config().measure.label }} ({{ series().points.length }} {{ config().dimensionField }}s)
          </div>
        </div>
      } @else if (config().type === 'horizontal-bar') {
        <div class="gp-analytical-chart__hbars">
          @for (pt of series().points; track pt.label) {
            <button
              type="button"
              class="gp-analytical-chart__hbar-row"
              [attr.aria-label]="pt.label + ': ' + formatVal(pt.value)"
              (click)="selectPoint(pt)"
            >
              <span class="gp-analytical-chart__hbar-label">{{ pt.label }}</span>
              <span class="gp-analytical-chart__hbar-track">
                <span
                  class="gp-analytical-chart__hbar-fill"
                  [style.width.%]="series().maxValue > 0 ? (pt.value / series().maxValue) * 100 : 0"
                  [style.background]="pt.color"
                ></span>
              </span>
              <span class="gp-analytical-chart__hbar-val">{{ formatVal(pt.value) }}</span>
            </button>
          }
        </div>
      } @else if (config().type === 'donut') {
        <div class="gp-analytical-chart__donut-wrap">
          <svg
            viewBox="0 0 120 120"
            class="gp-analytical-chart__donut-svg"
            role="img"
            [attr.aria-label]="(title() || config().measure.label) + ' donut chart'"
          >
            @for (seg of donutSegments(); track seg.point.label) {
              <circle
                cx="60"
                cy="60"
                r="42"
                fill="none"
                stroke-width="18"
                [attr.stroke]="seg.point.color"
                [attr.stroke-dasharray]="seg.dashArray"
                [attr.stroke-dashoffset]="seg.dashOffset"
                transform="rotate(-90 60 60)"
                class="gp-analytical-chart__donut-seg"
                tabindex="0"
                role="button"
                [attr.aria-label]="seg.point.label + ': ' + formatVal(seg.point.value)"
                (click)="selectPoint(seg.point)"
                (keydown.enter)="selectPoint(seg.point)"
                (keydown.space)="$event.preventDefault(); selectPoint(seg.point)"
              />
            }
          </svg>
          <div class="gp-analytical-chart__legend">
            @for (pt of series().points; track pt.label) {
              <button type="button" class="gp-analytical-chart__legend-item" (click)="selectPoint(pt)">
                <span class="gp-analytical-chart__swatch" [style.background]="pt.color" aria-hidden="true"></span>
                <span>{{ pt.label }}</span>
                <strong>{{ (pt.percent * 100).toFixed(0) }}%</strong>
              </button>
            }
          </div>
        </div>
      } @else if (config().type === 'line') {
        <div class="gp-analytical-chart__line-wrap">
          <svg
            viewBox="0 0 360 150"
            class="gp-analytical-chart__line-svg"
            role="img"
            [attr.aria-label]="(title() || config().measure.label) + ' line chart'"
          >
            <polyline
              fill="none"
              stroke="var(--gp-color-primary, #4f46e5)"
              stroke-width="2.5"
              [attr.points]="linePolyline()"
            />
            @for (node of lineNodes(); track node.point.label) {
              <circle
                [attr.cx]="node.x"
                [attr.cy]="node.y"
                r="4.5"
                fill="var(--gp-color-primary, #4f46e5)"
                tabindex="0"
                role="button"
                [attr.aria-label]="node.point.label + ': ' + formatVal(node.point.value)"
                (click)="selectPoint(node.point)"
                (keydown.enter)="selectPoint(node.point)"
                (keydown.space)="$event.preventDefault(); selectPoint(node.point)"
              />
            }
          </svg>
          <div class="gp-analytical-chart__x-labels">
            @for (pt of series().points; track pt.label) {
              <span>{{ pt.label }}</span>
            }
          </div>
        </div>
      } @else {
        <!-- Vertical Bar Chart -->
        <div class="gp-analytical-chart__vbars">
          @for (pt of series().points; track pt.label) {
            <button
              type="button"
              class="gp-analytical-chart__vbar-col"
              [attr.aria-label]="pt.label + ': ' + formatVal(pt.value)"
              (click)="selectPoint(pt)"
            >
              <span class="gp-analytical-chart__vbar-val">{{ formatVal(pt.value) }}</span>
              <span class="gp-analytical-chart__vbar-track">
                <span
                  class="gp-analytical-chart__vbar-fill"
                  [style.height.%]="series().maxValue > 0 ? (pt.value / series().maxValue) * 100 : 0"
                  [style.background]="pt.color"
                ></span>
              </span>
              <span class="gp-analytical-chart__vbar-label">{{ pt.label }}</span>
            </button>
          }
        </div>
      }
    </div>
  `,
  styles: `
    @layer gp.components {
      gp-analytical-chart {
        display: flex;
        flex-direction: column;
        flex: 1 1 auto;
        width: 100%;
        height: 100%;
        min-height: 0;
      }
      .gp-analytical-chart {
        border: 1px solid var(--gp-color-border, #e2e8f0);
        border-radius: var(--gp-radius-lg, 10px);
        background: var(--gp-color-surface, #ffffff);
        padding: 1rem;
        display: flex;
        flex-direction: column;
        flex: 1 1 auto;
        gap: 0.75rem;
        width: 100%;
        height: 100%;
        min-height: 0;
        box-sizing: border-box;
      }
      .gp-analytical-chart--embedded {
        border: none;
        border-radius: 0;
        background: transparent;
        padding: 0.25rem 0;
        gap: 0.4rem;
      }
      .gp-analytical-chart__header {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 0.5rem;
      }
      .gp-analytical-chart__title {
        font-weight: 700;
        font-size: 0.95rem;
      }
      .gp-analytical-chart__total {
        font-size: 0.85rem;
        font-weight: 600;
        color: var(--gp-color-primary, #4f46e5);
      }
      .gp-analytical-chart__kpi {
        padding: 0.25rem 0;
        display: flex;
        flex-direction: column;
        justify-content: center;
        flex: 1 1 auto;
      }
      .gp-analytical-chart__kpi-value {
        font-size: clamp(1.75rem, 3.2vw, 2.5rem);
        font-weight: 800;
        line-height: 1.1;
      }
      .gp-analytical-chart__kpi-label {
        margin-top: 0.35rem;
        font-size: 0.85rem;
        color: var(--gp-color-text-muted, #526071);
      }
      .gp-analytical-chart__vbars {
        display: flex;
        align-items: stretch;
        gap: 0.75rem;
        flex: 1 1 auto;
        height: 100%;
        min-height: 120px;
      }
      .gp-analytical-chart__vbar-col {
        flex: 1;
        height: 100%;
        border: none;
        background: transparent;
        color: inherit;
        cursor: pointer;
        display: flex;
        flex-direction: column;
        align-items: center;
        gap: 0.35rem;
        padding: 0.15rem;
        border-radius: 6px;

        &:focus-visible {
          outline: 2px solid var(--gp-color-primary, #4f46e5);
        }
      }
      .gp-analytical-chart__vbar-track {
        flex: 1 1 auto;
        width: 100%;
        max-width: 72px;
        background: var(--gp-color-surface-raised, #f1f5f9);
        border-radius: 6px;
        display: flex;
        align-items: flex-end;
        overflow: hidden;
      }
      .gp-analytical-chart__vbar-fill {
        width: 100%;
        border-radius: 6px 6px 0 0;
        transition: height 200ms ease;
      }
      .gp-analytical-chart__vbar-val,
      .gp-analytical-chart__vbar-label {
        font-size: 0.75rem;
        white-space: nowrap;
      }
      .gp-analytical-chart__hbars {
        display: flex;
        flex-direction: column;
        justify-content: space-evenly;
        flex: 1 1 auto;
        gap: 0.5rem;
      }
      .gp-analytical-chart__hbar-row {
        display: grid;
        grid-template-columns: 96px 1fr 72px;
        align-items: center;
        gap: 0.5rem;
        border: none;
        background: transparent;
        color: inherit;
        cursor: pointer;
        padding: 0.2rem;
        border-radius: 4px;
        text-align: left;

        &:focus-visible {
          outline: 2px solid var(--gp-color-primary, #4f46e5);
        }
      }
      .gp-analytical-chart__hbar-track {
        height: 12px;
        border-radius: 9999px;
        background: var(--gp-color-surface-raised, #f1f5f9);
        overflow: hidden;
      }
      .gp-analytical-chart__hbar-fill {
        display: block;
        height: 100%;
        border-radius: 9999px;
      }
      .gp-analytical-chart__hbar-label,
      .gp-analytical-chart__hbar-val {
        font-size: 0.8rem;
      }
      .gp-analytical-chart__hbar-val {
        text-align: right;
        font-weight: 600;
      }
      .gp-analytical-chart__donut-wrap {
        display: flex;
        align-items: center;
        justify-content: center;
        gap: 1.5rem;
        flex: 1 1 auto;
        height: 100%;
        min-height: 0;
      }
      .gp-analytical-chart__donut-svg {
        height: min(100%, 200px);
        width: auto;
        aspect-ratio: 1;
        flex-shrink: 0;
      }
      .gp-analytical-chart__donut-seg {
        cursor: pointer;
      }
      .gp-analytical-chart__legend {
        display: flex;
        flex-direction: column;
        gap: 0.35rem;
        flex: 1;
      }
      .gp-analytical-chart__legend-item {
        display: flex;
        align-items: center;
        gap: 0.5rem;
        border: none;
        background: transparent;
        color: inherit;
        cursor: pointer;
        font-size: 0.82rem;
        padding: 0.15rem 0.25rem;
        border-radius: 4px;
      }
      .gp-analytical-chart__swatch {
        width: 10px;
        height: 10px;
        border-radius: 50%;
        flex-shrink: 0;
      }
      .gp-analytical-chart__line-wrap {
        display: flex;
        flex-direction: column;
        flex: 1;
        min-height: 0;
      }
      .gp-analytical-chart__line-svg {
        width: 100%;
        flex: 1;
        min-height: 100px;
      }
      .gp-analytical-chart__x-labels {
        display: flex;
        justify-content: space-between;
        font-size: 0.75rem;
        color: var(--gp-color-text-muted, #526071);
      }
    }
  `
})
export class GpAnalyticalChart {
  public title = input<string>('');
  public rows = input<Record<string, any>[]>([]);
  public config = input.required<GpChartConfig>();
  public filters = input<GpAnalyticsFilter[]>([]);
  public embedded = input<boolean>(false);

  public pointSelected = output<{ field: string; value: string; point: GpChartPoint }>();

  public series = computed<GpChartSeriesResult>(() =>
    GpAnalyticsEngine.computeChartSeries(this.rows(), this.config(), this.filters())
  );

  protected donutSegments = computed(() => {
    const circumference = 2 * Math.PI * 42;
    let offset = 0;
    return this.series().points.map((point) => {
      const length = point.percent * circumference;
      const seg = {
        point,
        dashArray: `${length} ${circumference - length}`,
        dashOffset: -offset
      };
      offset += length;
      return seg;
    });
  });

  protected lineNodes = computed(() => {
    const pts = this.series().points;
    const max = this.series().maxValue || 1;
    const step = pts.length > 1 ? 320 / (pts.length - 1) : 0;
    return pts.map((point, idx) => ({
      point,
      x: 20 + idx * step,
      y: 130 - (point.value / max) * 110
    }));
  });

  protected linePolyline = computed(() =>
    this.lineNodes()
      .map((n) => `${n.x},${n.y}`)
      .join(' ')
  );

  protected formatVal(val: number): string {
    return GpAnalyticsEngine.formatValue(val, this.config().measure.format);
  }

  protected selectPoint(point: GpChartPoint): void {
    this.pointSelected.emit({
      field: this.config().dimensionField,
      value: point.label,
      point
    });
  }
}
