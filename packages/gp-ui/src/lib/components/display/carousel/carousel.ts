import { GpBase } from '../../../base/gp-base';
import {
  Component,
  input,
  contentChild,
  TemplateRef,
  ChangeDetectionStrategy,
  ViewEncapsulation,
  signal
} from '@angular/core';
import { NgTemplateOutlet } from '@angular/common';
import { GpIcon } from '../../../icons/icon';

@Component({
  selector: 'gp-carousel',
  imports: [NgTemplateOutlet, GpIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './carousel.html',
  styleUrl: './carousel.scss'
})
export class GpCarousel extends GpBase {
  public value = input<any[]>([]);
  public circular = input<boolean>(true);
  public autoplayInterval = input<number>(0);
  public showIndicators = input<boolean>(true);

  public itemTemplate = contentChild<TemplateRef<any>>('item');

  protected activeIndex = signal<number>(0);
  protected paused = signal<boolean>(false);
  private userPaused = false;
  private intervalId?: ReturnType<typeof setInterval>;

  override onInit(): void {
    const interval = this.autoplayInterval();
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (interval > 0 && !prefersReducedMotion) {
      this.startAutoplay(interval);
    } else if (interval > 0 && prefersReducedMotion) {
      this.userPaused = true;
      this.paused.set(true);
    }
  }

  override onDestroy(): void {
    this.stopAutoplay();
  }

  private startAutoplay(interval: number): void {
    this.stopAutoplay();
    this.intervalId = setInterval(() => {
      if (!this.paused()) {
        this.next();
      }
    }, interval);
  }

  private stopAutoplay(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = undefined;
    }
  }

  public onHoverOrFocusPause(): void {
    if (this.autoplayInterval() > 0) {
      this.paused.set(true);
    }
  }

  public onHoverOrFocusResume(): void {
    if (this.autoplayInterval() > 0 && !this.userPaused) {
      this.paused.set(false);
    }
  }

  public toggleAutoplay(): void {
    this.userPaused = !this.userPaused;
    this.paused.set(this.userPaused);
    if (!this.userPaused && this.autoplayInterval() > 0 && !this.intervalId) {
      this.startAutoplay(this.autoplayInterval());
    }
  }

  public next(): void {
    const val = this.value();
    const total = val ? val.length : 0;
    if (total === 0) {
      return;
    }
    const current = this.activeIndex();
    if (current < total - 1) {
      this.activeIndex.set(current + 1);
    } else if (this.circular()) {
      this.activeIndex.set(0);
    }
  }

  public prev(): void {
    const val = this.value();
    const total = val ? val.length : 0;
    if (total === 0) {
      return;
    }
    const current = this.activeIndex();
    if (current > 0) {
      this.activeIndex.set(current - 1);
    } else if (this.circular()) {
      this.activeIndex.set(total - 1);
    }
  }

  public selectSlide(index: number): void {
    this.activeIndex.set(index);
  }
}
