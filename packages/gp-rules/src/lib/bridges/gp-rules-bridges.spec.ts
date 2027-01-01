import { TestBed } from '@angular/core/testing';
import { GpToastService, GpToastMessage, GpValidationError } from '@generatedpixel/gp-ui';
import { GpUiRuleActionsService, createGpRuleValidator } from '../../public-api';

describe('gp-rules Ecosystem Bridges', () => {
  it('invokes gp-ui ToastService via GpUiRuleActionsService', () => {
    TestBed.configureTestingModule({});
    const actions = TestBed.inject(GpUiRuleActionsService);
    const toast = TestBed.inject(GpToastService);

    const received: GpToastMessage[] = [];
    const sub = toast.message$.subscribe((msg) => received.push(msg));

    actions.showToast({ severity: 'success', summary: 'Rule Fired', detail: 'Discount applied' });
    expect(received.length).toBe(1);
    expect(received[0].summary).toBe('Rule Fired');
    sub.unsubscribe();
  });

  it('bridges gp-rules conditions into GpValidatorFn via createGpRuleValidator', () => {
    const validator = createGpRuleValidator<number>({
      id: 'discount-cap',
      message: 'Discount cannot exceed 50%',
      invalidWhen: {
        field: 'value',
        operator: 'gt',
        value: 50
      }
    });

    expect(validator(25, {} as any)).toBeNull();
    const err = validator(75, {} as any) as GpValidationError | null;
    expect(err).not.toBeNull();
    expect(err?.rule).toBe('gpRule:discount-cap');
    expect(err?.message).toBe('Discount cannot exceed 50%');
  });
});
