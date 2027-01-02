import { provideZonelessChangeDetection } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { provideGpUI, withGpConfig } from 'gp-ui';
import { provideGpA11y } from '@generatedpixel/gp-a11y';
import { App } from './app/app';
import { routes } from './app/app.routes';

bootstrapApplication(App, {
  providers: [
    provideZonelessChangeDetection(),
    provideRouter(routes, withComponentInputBinding()),
    provideAnimationsAsync(),
    provideGpUI(withGpConfig({ ripple: true })),
    provideGpA11y({
      organizationName: 'Generated Pixel (gp-ui)',
      contactEmail: 'hello@generatedpixel.dev'
    })
  ]
}).catch((err) => console.error(err));
