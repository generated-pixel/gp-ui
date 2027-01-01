import { Injectable, EnvironmentProviders, makeEnvironmentProviders, inject } from '@angular/core';
import { GpToastService, GpConfirmationService, GpBlockUIService } from '@generatedpixel/gp-ui';

export interface GpUiToastActionPayload {
  severity?: 'success' | 'info' | 'warning' | 'error';
  summary: string;
  detail?: string;
  life?: number;
}

export interface GpUiConfirmActionPayload {
  header?: string;
  message: string;
  icon?: string;
  onAccept?: () => void;
  onReject?: () => void;
}

/**
 * Bridge service allowing @generatedpixel/gp-rules actions to invoke gp-ui Toast, ConfirmDialog, and BlockUI services.
 */
@Injectable({
  providedIn: 'root'
})
export class GpUiRuleActionsService {
  private readonly toast = inject(GpToastService, { optional: true });
  private readonly confirmation = inject(GpConfirmationService, { optional: true });
  private readonly blockUI = inject(GpBlockUIService, { optional: true });

  public showToast(payload: GpUiToastActionPayload): void {
    this.toast?.add({
      severity: payload.severity ?? 'info',
      summary: payload.summary,
      detail: payload.detail,
      life: payload.life
    });
  }

  public confirm(payload: GpUiConfirmActionPayload): void {
    this.confirmation?.confirm({
      header: payload.header ?? 'Confirm',
      message: payload.message,
      icon: payload.icon,
      accept: payload.onAccept,
      reject: payload.onReject
    });
  }

  public block(target = 'document', message?: string): void {
    this.blockUI?.block(target, { message });
  }

  public unblock(target = 'document'): void {
    this.blockUI?.unblock(target);
  }
}

export function provideGpUiRuleActions(): EnvironmentProviders {
  return makeEnvironmentProviders([GpUiRuleActionsService]);
}
