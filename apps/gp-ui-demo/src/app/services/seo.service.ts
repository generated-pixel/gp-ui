import { Injectable, inject } from '@angular/core';
import { DOCUMENT } from '@angular/common';
import { Meta, Title } from '@angular/platform-browser';

export interface GpSeoBreadcrumb {
  name: string;
  path: string;
}

export interface GpSeoConfig {
  title: string;
  description: string;
  path: string;
  canonicalPath?: string;
  robots?: string;
  keywords?: string;
  breadcrumbs?: GpSeoBreadcrumb[];
}

export const GP_SITE_URL = 'https://ui.generatedpixel.dev';

@Injectable({
  providedIn: 'root'
})
export class SeoService {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly document = inject(DOCUMENT);

  public update(config: GpSeoConfig): void {
    const cleanPath = this.normalizePath(config.canonicalPath ?? config.path);
    const canonicalUrl = cleanPath === '/' ? `${GP_SITE_URL}/` : `${GP_SITE_URL}${cleanPath}`;

    this.title.setTitle(config.title);
    this.meta.updateTag({ name: 'title', content: config.title });
    this.meta.updateTag({ name: 'description', content: config.description });
    this.meta.updateTag({
      name: 'robots',
      content: config.robots ?? 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
    });

    if (config.keywords) {
      this.meta.updateTag({ name: 'keywords', content: config.keywords });
    }

    // Open Graph
    this.meta.updateTag({ property: 'og:title', content: config.title });
    this.meta.updateTag({ property: 'og:description', content: config.description });
    this.meta.updateTag({ property: 'og:url', content: canonicalUrl });

    // Twitter / X
    this.meta.updateTag({ name: 'twitter:title', content: config.title });
    this.meta.updateTag({ name: 'twitter:description', content: config.description });

    this.updateCanonicalLink(canonicalUrl);
    this.updateBreadcrumbSchema(config.breadcrumbs, canonicalUrl, config.title);
  }

  private normalizePath(rawPath: string): string {
    const withoutQuery = (rawPath || '/').split('?')[0].split('#')[0];
    if (!withoutQuery || withoutQuery === '/') {
      return '/';
    }
    const withLeading = withoutQuery.startsWith('/') ? withoutQuery : `/${withoutQuery}`;
    return withLeading.length > 1 && withLeading.endsWith('/') ? withLeading.slice(0, -1) : withLeading;
  }

  private updateCanonicalLink(href: string): void {
    const head = this.document?.head;
    if (!head) {
      return;
    }
    let link = head.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!link) {
      link = this.document.createElement('link');
      link.setAttribute('rel', 'canonical');
      head.appendChild(link);
    }
    link.setAttribute('href', href);
  }

  private updateBreadcrumbSchema(
    breadcrumbs: GpSeoBreadcrumb[] | undefined,
    canonicalUrl: string,
    pageTitle: string
  ): void {
    const head = this.document?.head;
    if (!head) {
      return;
    }
    const items =
      breadcrumbs && breadcrumbs.length > 0
        ? breadcrumbs
        : [
            { name: 'Home', path: '/getting-started' },
            { name: pageTitle.split('—')[0].trim(), path: canonicalUrl.replace(GP_SITE_URL, '') || '/' }
          ];

    const schema = {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: items.map((item, idx) => {
        const clean = this.normalizePath(item.path);
        const url = clean === '/' ? `${GP_SITE_URL}/` : `${GP_SITE_URL}${clean}`;
        return {
          '@type': 'ListItem',
          position: idx + 1,
          name: item.name,
          item: url
        };
      })
    };

    let script = head.querySelector('#gp-seo-breadcrumb') as HTMLScriptElement | null;
    if (!script) {
      script = this.document.createElement('script');
      script.id = 'gp-seo-breadcrumb';
      script.type = 'application/ld+json';
      head.appendChild(script);
    }
    script.textContent = JSON.stringify(schema);
  }
}
