import { Component, ChangeDetectionStrategy, ViewEncapsulation, input, computed } from '@angular/core';
import { GpBase } from '../../../base/gp-base';

export type GpSparklineType = 'line' | 'area' | 'bar';
export type GpSparklineSeverity = 'primary' | 'success' | 'warning' | 'danger' | 'info';

const SEVERITY_COLOR_MAP: Record<GpSparklineSeverity, string> = {
  primary: 'var(--gp-primary, #4f46e5)',
  success: 'var(--gp-success, #16a34a)',
  warning: 'var(--gp-warning, #d97706)',
  danger: 'var(--gp-danger, #dc2626)',
  info: 'var(--gp-info, #0284c7)'
};

@Component({
  selector: 'gp-sparkline',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  template: `
    <svg
      class="gp-sparkline-svg"
      [attr.width]="width()"
      [attr.height]="height()"
      [attr.viewBox]="'0 0 ' + width() + ' ' + height()"
      role="img"
      [attr.aria-label]="ariaLabel() || 'Trend sparkline'"
    >
      @if (type() === 'bar') {
        @for (bar of bars(); track $index) {
          <rect
            [attr.x]="bar.x"
            [attr.y]="bar.y"
            [attr.width]="bar.w"
            [attr.height]="bar.h"
            [attr.rx]="2"
            [attr.fill]="resolvedColor()"
            opacity="0.85"
          />
        }
      } @else {
        @if (type() === 'area' && areaPath()) {
          <path [attr.d]="areaPath()" [attr.fill]="resolvedColor()" opacity="0.16" />
        }
        @if (linePath()) {
          <path
            [attr.d]="linePath()"
            fill="none"
            [attr.stroke]="resolvedColor()"
            [attr.stroke-width]="strokeWidth()"
            stroke-linecap="round"
            stroke-linejoin="round"
          />
        }
        @if (showEndDot() && endPoint(); as ep) {
          <circle [attr.cx]="ep.x" [attr.cy]="ep.y" [attr.r]="strokeWidth() + 1.25" [attr.fill]="resolvedColor()" />
        }
      }
    </svg>
  `,
  styleUrl: './sparkline.scss'
})
export class GpSparkline extends GpBase {
  /** Numeric series to plot. */
  public data = input<number[]>([]);

  /** Visualization type ('line' | 'area' | 'bar'). Default: 'line'. */
  public type = input<GpSparklineType>('line');

  /** SVG width in px. Default: 120. */
  public width = input<number>(120);

  /** SVG height in px. Default: 32. */
  public height = input<number>(32);

  /** Line stroke thickness in px. Default: 2. */
  public strokeWidth = input<number>(2);

  /** Semantic color severity. Default: 'primary'. */
  public severity = input<GpSparklineSeverity>('primary');

  /** Optional explicit CSS color override. */
  public color = input<string>('');

  /** Render a highlighted dot at the last data point. Default: true. */
  public showEndDot = input<boolean>(true);

  protected resolvedColor = computed(() => this.color() || SEVERITY_COLOR_MAP[this.severity()]);

  protected points = computed<Array<{ x: number; y: number }>>(() => {
    const series = this.data();
    if (!series || series.length === 0) {
      return [];
    }
    const w = this.width();
    const h = this.height();
    const pad = Math.max(4, this.strokeWidth() + 2);
    const min = Math.min(...series);
    const max = Math.max(...series);
    const range = max - min || 1;
    const stepX = series.length > 1 ? (w - pad * 2) / (series.length - 1) : 0;

    return series.map((val, idx) => ({
      x: Number((pad + idx * stepX).toFixed(2)),
      y: Number((h - pad - ((val - min) / range) * (h - pad * 2)).toFixed(2))
    }));
  });

  protected linePath = computed(() => {
    const pts = this.points();
    if (pts.length === 0) {
      return '';
    }
    return pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x} ${p.y}`).join(' ');
  });

  protected areaPath = computed(() => {
    const pts = this.points();
    if (pts.length < 2) {
      return '';
    }
    const bottom = this.height() - 2;
    const line = this.linePath();
    return `${line} L${pts[pts.length - 1].x} ${bottom} L${pts[0].x} ${bottom} Z`;
  });

  protected endPoint = computed(() => {
    const pts = this.points();
    return pts.length > 0 ? pts[pts.length - 1] : null;
  });

  protected bars = computed(() => {
    const series = this.data();
    if (!series || series.length === 0) {
      return [];
    }
    const w = this.width();
    const h = this.height();
    const gap = 2;
    const barW = Math.max(2, (w - gap * (series.length - 1)) / series.length);
    const min = Math.min(0, ...series);
    const max = Math.max(...series);
    const range = max - min || 1;

    return series.map((val, idx) => {
      const normalized = Math.max(0.08, (val - min) / range);
      const barH = Number((normalized * (h - 4)).toFixed(2));
      return {
        x: Number((idx * (barW + gap)).toFixed(2)),
        y: Number((h - barH - 2).toFixed(2)),
        w: Number(barW.toFixed(2)),
        h: barH
      };
    });
  });
}
