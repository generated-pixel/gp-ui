import { Injectable, signal } from '@angular/core';
import { GpTranslation, GP_DEFAULT_TRANSLATION } from './gp-translation.interface';
import { GpAppendToTarget } from '../overlay/append-to.interface';
import { printGpConsoleCat } from './gp-console-cat';

@Injectable({
  providedIn: 'root'
})
export class GpConfig {
  constructor() {
    printGpConsoleCat();
  }

  public ripple = signal<boolean>(true);
  /** Global default DOM target for overlays, dropdowns, popovers, and dialogs ('body', 'self', CSS selector, or element). */
  public overlayAppendTo = signal<GpAppendToTarget>('body');
  public zIndex = signal<{
    modal: number;
    overlay: number;
    menu: number;
    tooltip: number;
    toast: number;
  }>({
    modal: 1100,
    overlay: 1000,
    menu: 1000,
    tooltip: 1100,
    toast: 1200
  });

  public filterMatchModeOptions = {
    text: ['startsWith', 'contains', 'notContains', 'endsWith', 'equals', 'notEquals'],
    numeric: ['equals', 'notEquals', 'lt', 'lte', 'gt', 'gte'],
    date: ['dateIs', 'dateIsNot', 'dateBefore', 'dateAfter']
  };
}

@Injectable({
  providedIn: 'root'
})
export class GpTranslationService {
  private currentTranslation = signal<GpTranslation>(GP_DEFAULT_TRANSLATION);
  private namespaces = signal<Record<string, Record<string, any>>>({});

  public readonly translation = this.currentTranslation.asReadonly();

  public setTranslation(translation: Partial<GpTranslation>): void {
    this.currentTranslation.update((prev) => ({ ...prev, ...translation }));
  }

  public get<K extends keyof GpTranslation>(key: K): GpTranslation[K] {
    return this.currentTranslation()[key] ?? GP_DEFAULT_TRANSLATION[key];
  }

  /**
   * Register default localized strings for an ecosystem package namespace (e.g., 'grid', 'rules').
   */
  public registerNamespace<T extends Record<string, any>>(namespace: string, defaults: T): void {
    this.namespaces.update((all) => ({
      ...all,
      [namespace]: { ...defaults, ...(all[namespace] || {}) }
    }));
  }

  /**
   * Override localized strings for a registered namespace.
   */
  public setNamespaceTranslations<T extends Record<string, any>>(namespace: string, overrides: Partial<T>): void {
    this.namespaces.update((all) => ({
      ...all,
      [namespace]: { ...(all[namespace] || {}), ...overrides }
    }));
  }

  /**
   * Retrieve merged localized strings for a namespace.
   */
  public getNamespace<T extends Record<string, any>>(namespace: string): T {
    return (this.namespaces()[namespace] || {}) as T;
  }
}

export type GpDirection = 'ltr' | 'rtl';

@Injectable({
  providedIn: 'root'
})
export class GpDirectionService {
  private currentDir = signal<GpDirection>('ltr');

  public readonly dir = this.currentDir.asReadonly();

  public setDirection(direction: GpDirection): void {
    this.currentDir.set(direction);
    if (typeof document !== 'undefined') {
      document.documentElement.setAttribute('dir', direction);
    }
  }

  public isRtl(): boolean {
    return this.currentDir() === 'rtl';
  }

  public toggle(): GpDirection {
    const next = this.isRtl() ? 'ltr' : 'rtl';
    this.setDirection(next);
    return next;
  }
}
