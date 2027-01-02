import { Routes } from '@angular/router';

export const routes: Routes = [
  { path: '', redirectTo: 'getting-started', pathMatch: 'full' },
  { path: 'docs', redirectTo: 'getting-started', pathMatch: 'full' },
  {
    path: 'getting-started',
    loadComponent: () => import('./pages/getting-started/getting-started').then((m) => m.GettingStarted)
  },
  {
    path: 'whats-coming',
    data: { release: '1.4' },
    loadComponent: () => import('./pages/whats-coming/whats-coming').then((m) => m.WhatsComingPage)
  },
  {
    path: 'whats-new-1-3',
    data: { release: '1.3' },
    loadComponent: () => import('./pages/whats-coming/whats-coming').then((m) => m.WhatsComingPage)
  },
  {
    path: 'whats-new-1-2',
    loadComponent: () => import('./pages/v12-showcase/v12-showcase').then((m) => m.V12ShowcasePage)
  },
  { path: 'whats-new', redirectTo: 'whats-new-1-2', pathMatch: 'full' },
  {
    path: 'rules',
    loadComponent: () => import('./pages/rules-demo/rules-demo').then((m) => m.RulesDemo)
  },
  {
    path: 'theming',
    loadComponent: () => import('./pages/theming/theming').then((m) => m.ThemingPage)
  },
  {
    path: 'gp-css',
    loadComponent: () => import('./pages/gp-css/gp-css').then((m) => m.GpCssPage)
  },
  {
    path: 'i18n',
    loadComponent: () => import('./pages/i18n/i18n').then((m) => m.I18nPage)
  },
  {
    path: 'grid',
    loadComponent: () => import('./pages/grid/grid-demo').then((m) => m.GridDemo)
  },
  {
    path: 'analytics',
    loadComponent: () => import('./pages/analytics-demo/analytics-demo').then((m) => m.AnalyticsDemoPage)
  },
  {
    path: 'accessibility',
    loadComponent: () => import('./pages/accessibility-demo/accessibility-demo').then((m) => m.AccessibilityDemoPage)
  },
  {
    path: 'component/a11y-widget',
    loadComponent: () => import('./pages/accessibility-demo/accessibility-demo').then((m) => m.AccessibilityDemoPage)
  },
  {
    path: 'cicd',
    loadComponent: () => import('./pages/cicd-guide/cicd-guide').then((m) => m.CiCdGuidePage)
  },
  {
    path: 'stats-for-nerds',
    loadComponent: () => import('./pages/stats-for-nerds/stats-for-nerds').then((m) => m.StatsForNerdsPage)
  },
  {
    path: 'component/grid',
    loadComponent: () => import('./pages/grid/grid-demo').then((m) => m.GridDemo)
  },
  {
    path: 'component/:component',
    loadComponent: () => import('./pages/component-docs/component-doc-page').then((m) => m.ComponentDocPage)
  },
  { path: '**', redirectTo: 'getting-started' }
];
