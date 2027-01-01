/**
 * Pluggable layout persistence adapter for GpGrid.
 * Supports both synchronous (localStorage/sessionStorage) and asynchronous (REST/GraphQL/DB) storage.
 */
export interface GpGridPersistenceAdapter {
  load(): string | null | Promise<string | null>;
  save(serializedLayout: string): void | Promise<void>;
  clear?(): void | Promise<void>;
}

export interface GpExternalPersistenceOptions {
  /** Async or sync loader returning the saved JSON string (or null if none exists). */
  load: () => string | null | Promise<string | null>;
  /** Async or sync saver persisting the serialized JSON string to an external source. */
  save: (serializedLayout: string) => void | Promise<void>;
  /** Optional clear callback. */
  clear?: () => void | Promise<void>;
  /** Optional debounce delay in milliseconds before invoking `save` (defaults to 300ms). */
  debounceMs?: number;
}

/**
 * Creates a debounced async/sync persistence adapter for external backends (REST, Firestore, SQL, GraphQL).
 */
export function gpExternalPersistence(options: GpExternalPersistenceOptions): GpGridPersistenceAdapter {
  const delay = options.debounceMs ?? 300;
  let timer: ReturnType<typeof setTimeout> | null = null;
  let pendingResolvers: Array<{ resolve: () => void; reject: (err: unknown) => void }> = [];

  return {
    load: () => options.load(),
    save: (serializedLayout: string) => {
      if (delay <= 0) {
        return options.save(serializedLayout);
      }
      return new Promise<void>((resolve, reject) => {
        pendingResolvers.push({ resolve, reject });
        if (timer) {
          clearTimeout(timer);
        }
        timer = setTimeout(() => {
          timer = null;
          const batch = pendingResolvers;
          pendingResolvers = [];
          Promise.resolve()
            .then(() => options.save(serializedLayout))
            .then(
              () => batch.forEach((p) => p.resolve()),
              (err) => batch.forEach((p) => p.reject(err))
            );
        }, delay);
      });
    },
    clear: options.clear
      ? () => {
          if (timer) {
            clearTimeout(timer);
            timer = null;
          }
          const batch = pendingResolvers;
          pendingResolvers = [];
          batch.forEach((p) => p.resolve());
          return options.clear!();
        }
      : undefined
  };
}

/**
 * Persists GpGrid layouts to window.localStorage (SSR-safe).
 */
export function gpLocalStoragePersistence(storageKey: string): GpGridPersistenceAdapter {
  return {
    load(): string | null {
      if (typeof window === 'undefined' || !window.localStorage) {
        return null;
      }
      try {
        return window.localStorage.getItem(storageKey);
      } catch {
        return null;
      }
    },
    save(serializedLayout: string): void {
      if (typeof window === 'undefined' || !window.localStorage) {
        return;
      }
      try {
        window.localStorage.setItem(storageKey, serializedLayout);
      } catch {
        // Ignore quota / privacy errors
      }
    },
    clear(): void {
      if (typeof window === 'undefined' || !window.localStorage) {
        return;
      }
      try {
        window.localStorage.removeItem(storageKey);
      } catch {
        // Ignore errors
      }
    }
  };
}

/**
 * Persists GpGrid layouts to window.sessionStorage (SSR-safe).
 */
export function gpSessionStoragePersistence(storageKey: string): GpGridPersistenceAdapter {
  return {
    load(): string | null {
      if (typeof window === 'undefined' || !window.sessionStorage) {
        return null;
      }
      try {
        return window.sessionStorage.getItem(storageKey);
      } catch {
        return null;
      }
    },
    save(serializedLayout: string): void {
      if (typeof window === 'undefined' || !window.sessionStorage) {
        return;
      }
      try {
        window.sessionStorage.setItem(storageKey, serializedLayout);
      } catch {
        // Ignore errors
      }
    },
    clear(): void {
      if (typeof window === 'undefined' || !window.sessionStorage) {
        return;
      }
      try {
        window.sessionStorage.removeItem(storageKey);
      } catch {
        // Ignore errors
      }
    }
  };
}
