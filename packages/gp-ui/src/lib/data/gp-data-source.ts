import { signal, computed, isSignal, Signal } from '@angular/core';
import { Observable, Subscription, isObservable } from 'rxjs';

export type GpDataSourceInput<T> =
  | T
  | Signal<T>
  | Observable<T>
  | Promise<T>
  | (() => T | Promise<T> | Observable<T>);

/**
 * Universal reactive data source adapter for gp-ui tables, lists, selects, and gp-grid widgets.
 * Accepts static values, Signals, Observables, Promises, or async provider functions.
 */
export class GpReactiveDataSource<T> {
  private readonly _data = signal<T | undefined>(undefined);
  private readonly _signalSource = signal<Signal<T> | null>(null);
  private readonly _loading = signal<boolean>(false);
  private readonly _error = signal<string | null>(null);

  public readonly data = computed<T | undefined>(() => {
    const sig = this._signalSource();
    return sig ? sig() : this._data();
  });

  public readonly loading = this._loading.asReadonly();
  public readonly error = this._error.asReadonly();

  private subscription?: Subscription;
  private source?: GpDataSourceInput<T>;
  private generation = 0;

  constructor(initialSource?: GpDataSourceInput<T>) {
    if (initialSource !== undefined) {
      this.connect(initialSource);
    }
  }

  public connect(source: GpDataSourceInput<T>): void {
    this.disconnect();
    this.source = source;
    this.resolve(source);
  }

  public refresh(): void {
    if (this.source !== undefined) {
      this.connect(this.source);
    }
  }

  public disconnect(): void {
    this.generation++;
    this.subscription?.unsubscribe();
    this.subscription = undefined;
    this._signalSource.set(null);
  }

  private resolve(input: GpDataSourceInput<T>): void {
    this._error.set(null);

    if (isSignal(input)) {
      this._signalSource.set(input);
      this._loading.set(false);
      return;
    }

    this._signalSource.set(null);

    if (typeof input === 'function') {
      this._loading.set(true);
      try {
        const result = (input as () => T | Promise<T> | Observable<T>)();
        this.resolve(result as GpDataSourceInput<T>);
      } catch (err: any) {
        this._error.set(err?.message ?? String(err));
        this._loading.set(false);
      }
      return;
    }

    if (isObservable(input)) {
      this._loading.set(true);
      this.subscription = input.subscribe({
        next: (val) => {
          this._data.set(val);
          this._loading.set(false);
        },
        error: (err) => {
          this._error.set(err?.message ?? String(err));
          this._loading.set(false);
        }
      });
      return;
    }

    if (input && typeof (input as any).then === 'function') {
      const gen = this.generation;
      this._loading.set(true);
      (input as Promise<T>)
        .then((val) => {
          if (gen !== this.generation) {
            return;
          }
          this._data.set(val);
          this._loading.set(false);
        })
        .catch((err) => {
          if (gen !== this.generation) {
            return;
          }
          this._error.set(err?.message ?? String(err));
          this._loading.set(false);
        });
      return;
    }

    this._data.set(input as T);
    this._loading.set(false);
  }
}
