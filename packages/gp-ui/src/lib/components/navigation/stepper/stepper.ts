import { GpBase } from '../../../base/gp-base';
import {
  Component,
  input,
  model,
  contentChildren,
  ChangeDetectionStrategy,
  ViewEncapsulation,
  signal,
  effect
} from '@angular/core';

import { GpIcon } from '../../../icons/icon';

@Component({
  selector: 'gp-step',
  imports: [],
  templateUrl: './step.html',
  styleUrl: './step.scss',
  host: {
    role: 'tabpanel',
    '[attr.id]': 'id()',
    '[attr.aria-label]': 'label() || null',
    '[attr.hidden]': '!active() ? true : null'
  }
})
export class GpStep extends GpBase {
  public label = input<string>('');
  public icon = input<string>('');
  public completed = model<boolean>(false);
  public active = model<boolean>(false);
}

@Component({
  selector: 'gp-stepper',
  imports: [GpIcon],
  changeDetection: ChangeDetectionStrategy.OnPush,
  encapsulation: ViewEncapsulation.None,
  templateUrl: './stepper.html',
  styleUrl: './stepper.scss'
})
export class GpStepper extends GpBase {
  public steps = contentChildren(GpStep);

  public activeStep = model<number>(0);
  public orientation = input<'horizontal' | 'vertical'>('horizontal');
  public linear = input<boolean>(false);

  constructor() {
    super();
    effect(() => {
      const stepList = this.steps();
      const currentIdx = this.activeStep();
      stepList.forEach((step, i) => {
        step.active.set(i === currentIdx);
        step.completed.set(i < currentIdx);
      });
    });
  }

  public selectStep(idx: number): void {
    const target = this.steps()[idx];
    if (!target || target.disabled()) {
      return;
    }
    if (this.linear() && idx > this.activeStep() + 1) {
      return;
    }
    this.activeStep.set(idx);
  }

  public onStepKeydown(event: KeyboardEvent, idx: number): void {
    const isVert = this.orientation() === 'vertical';
    const nextKey = isVert ? 'ArrowDown' : 'ArrowRight';
    const prevKey = isVert ? 'ArrowUp' : 'ArrowLeft';
    const total = this.steps().length;
    if (event.key === nextKey) {
      event.preventDefault();
      this.selectStep((idx + 1) % total);
    } else if (event.key === prevKey) {
      event.preventDefault();
      this.selectStep((idx - 1 + total) % total);
    } else if (event.key === 'Home') {
      event.preventDefault();
      this.selectStep(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      this.selectStep(total - 1);
    }
  }

  public next(): void {
    if (this.activeStep() < this.steps().length - 1) {
      this.selectStep(this.activeStep() + 1);
    }
  }

  public prev(): void {
    if (this.activeStep() > 0) {
      this.selectStep(this.activeStep() - 1);
    }
  }
}
