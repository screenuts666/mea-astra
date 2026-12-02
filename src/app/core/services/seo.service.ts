import { DOCUMENT } from '@angular/common';
import { Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { environment } from '../../../environments/environment';
import { AppLang } from '../i18n/translations';

export interface SeoPageConfig {
  readonly title: string;
  readonly description: string;
  readonly path: string;
  readonly lang: AppLang;
  readonly image?: string;
  readonly noIndex?: boolean;
}

/**
 * Updates per-route document title, OpenGraph/Twitter tags, canonical URL, and LocalBusiness JSON-LD.
 */
@Injectable({ providedIn: 'root' })
export class SeoService {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly document = inject(DOCUMENT);

  updatePage(config: SeoPageConfig): void {
    const fullTitle = config.title.includes('MEA ASTRA') ? config.title : `${config.title} — MEA ASTRA`;
    const canonicalUrl = `${environment.siteUrl}${config.path === '/' ? '' : config.path}`;
    const ogImage = config.image ?? `${environment.siteUrl}/assets/images/mea-astra-hero-ceramics.jpg`;

    this.title.setTitle(fullTitle);
    this.meta.updateTag({ name: 'description', content: config.description });
    this.meta.updateTag({ name: 'robots', content: config.noIndex ? 'noindex, nofollow' : 'index, follow' });

    this.meta.updateTag({ property: 'og:site_name', content: 'MEA ASTRA' });
    this.meta.updateTag({ property: 'og:type', content: 'website' });
    this.meta.updateTag({ property: 'og:locale', content: config.lang === 'en' ? 'en_US' : 'it_IT' });
    this.meta.updateTag({ property: 'og:title', content: fullTitle });
    this.meta.updateTag({ property: 'og:description', content: config.description });
    this.meta.updateTag({ property: 'og:url', content: canonicalUrl });
    this.meta.updateTag({ property: 'og:image', content: ogImage });

    this.meta.updateTag({ name: 'twitter:card', content: 'summary_large_image' });
    this.meta.updateTag({ name: 'twitter:title', content: fullTitle });
    this.meta.updateTag({ name: 'twitter:description', content: config.description });
    this.meta.updateTag({ name: 'twitter:image', content: ogImage });

    this.upsertCanonical(canonicalUrl);
    if (!config.noIndex) {
      this.upsertLocalBusinessJsonLd(config.description);
    }
  }

  private upsertCanonical(href: string): void {
    let link = this.document.querySelector<HTMLLinkElement>('link[rel="canonical"]');
    if (!link) {
      link = this.document.createElement('link');
      link.setAttribute('rel', 'canonical');
      this.document.head.appendChild(link);
    }
    link.setAttribute('href', href);
  }

  private upsertLocalBusinessJsonLd(description: string): void {
    const scriptId = 'ma-jsonld-localbusiness';
    let script = this.document.getElementById(scriptId) as HTMLScriptElement | null;
    if (!script) {
      script = this.document.createElement('script');
      script.id = scriptId;
      script.type = 'application/ld+json';
      this.document.head.appendChild(script);
    }

    const payload = {
      '@context': 'https://schema.org',
      '@type': 'LocalBusiness',
      name: 'MEA ASTRA — Ceramiche Artigianali & Corsi di Ceramica',
      description,
      url: 'https://www.mea-astra.com',
      email: 'mea.astra.ceramic@gmail.com',
      telephone: '+39 389 551 9583',
      founder: {
        '@type': 'Person',
        name: 'Barbara Muratori',
      },
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'Via Giuseppe Cei 23',
        addressLocality: 'Roma',
        addressRegion: 'RM',
        postalCode: '00176',
        addressCountry: 'IT',
      },
      sameAs: ['https://www.instagram.com/mea.astra/'],
    };

    script.textContent = JSON.stringify(payload);
  }
}
