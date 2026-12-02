import { CommonModule } from '@angular/common';
import { Component, computed, effect, inject, signal } from '@angular/core';
import { IonContent } from '@ionic/angular';
import {
  CATALOG_SEED,
  CeramicCategory,
  CeramicCatalogItem,
} from '../../core/data/catalog-seed.data';
import { I18nService } from '../../core/services/i18n.service';
import { SeoService } from '../../core/services/seo.service';
import { SiteFooterComponent } from '../../shared/components/site-footer.component';
import { SiteHeaderComponent } from '../../shared/components/site-header.component';
import { UpdateBannerComponent } from '../../shared/components/update-banner.component';

type ArchiveFilter = 'all' | CeramicCategory;

@Component({
  selector: 'app-archive-page',
  standalone: true,
  imports: [
    CommonModule,
    IonContent,
    UpdateBannerComponent,
    SiteHeaderComponent,
    SiteFooterComponent,
  ],
  template: `
    <ion-content>
      <app-update-banner />
      <app-site-header />

      <main>
        <section class="ma-section">
          <div class="ma-container">
            <p class="ma-eyebrow">{{ i18n.pick(i18n.strings.archive.eyebrow) }}</p>
            <h1 class="ma-h1">{{ i18n.pick(i18n.strings.archive.title) }}</h1>
            <p class="ma-lead">{{ i18n.pick(i18n.strings.archive.subtitle) }}</p>

            <div class="ma-filter-bar" role="tablist" aria-label="Categorie archivio">
              <button
                type="button"
                class="ma-filter-btn"
                [class.is-active]="activeFilter() === 'all'"
                (click)="activeFilter.set('all')"
              >
                {{ i18n.pick(i18n.strings.archive.filterAll) }} ({{ items.length }})
              </button>
              <button
                type="button"
                class="ma-filter-btn"
                [class.is-active]="activeFilter() === 'domestic'"
                (click)="activeFilter.set('domestic')"
              >
                {{ i18n.pick(i18n.strings.archive.filterDomestic) }}
              </button>
              <button
                type="button"
                class="ma-filter-btn"
                [class.is-active]="activeFilter() === 'sculpture'"
                (click)="activeFilter.set('sculpture')"
              >
                {{ i18n.pick(i18n.strings.archive.filterSculptures) }}
              </button>
            </div>

            @if (activeFilter() === 'domestic') {
              <p class="ma-body ma-category-intro">
                {{ i18n.pick(i18n.strings.archive.domesticDesc) }}
              </p>
            } @else if (activeFilter() === 'sculpture') {
              <p class="ma-body ma-category-intro">
                {{ i18n.pick(i18n.strings.archive.sculptureDesc) }}
              </p>
            }

            <div class="ma-catalog-grid">
              @for (item of filteredItems(); track item.id) {
                <article class="ma-product-card">
                  <button
                    type="button"
                    class="ma-product-card__media ma-img-frame"
                    (click)="selectedItem.set(item)"
                  >
                    <img [src]="item.image" [alt]="i18n.pick(item.alt)" loading="lazy" />
                  </button>

                  <div class="ma-product-card__body">
                    <div class="ma-product-card__top">
                      <span class="ma-mono ma-product-card__cat">
                        @if (item.category === 'domestic') {
                          {{ i18n.pick(i18n.strings.archive.filterDomestic) }}
                        } @else {
                          {{ i18n.pick(i18n.strings.archive.filterSculptures) }}
                        }
                      </span>
                      <span class="ma-pill ma-pill--stone">
                        @if (item.availability === 'available') {
                          {{ i18n.pick(i18n.strings.archive.statusAvailable) }}
                        } @else if (item.availability === 'sold') {
                          {{ i18n.pick(i18n.strings.archive.statusSold) }}
                        } @else {
                          {{ i18n.pick(i18n.strings.archive.statusUnique) }}
                        }
                      </span>
                    </div>

                    <h2 class="ma-h3">{{ item.name }}</h2>
                    <p class="ma-body ma-product-card__desc">{{ i18n.pick(item.description) }}</p>

                    <div class="ma-product-card__footer">
                      <span class="ma-mono">
                        @if (item.priceEur !== null) {
                          {{ item.priceEur }} €
                        } @else {
                          {{ i18n.pick(i18n.strings.archive.priceOnRequest) }}
                        }
                      </span>
                      <button
                        type="button"
                        class="ma-btn ma-btn--outline ma-btn--sm"
                        (click)="selectedItem.set(item)"
                      >
                        {{ i18n.pick(i18n.strings.archive.inquireBtn) }}
                      </button>
                    </div>
                  </div>
                </article>
              }
            </div>

            <aside class="ma-note-box ma-mono">
              {{ i18n.pick(i18n.strings.archive.m2Note) }}
            </aside>
          </div>
        </section>
      </main>

      @if (selectedItem(); as piece) {
        <div class="ma-modal-backdrop" (click)="selectedItem.set(null)">
          <article
            class="ma-modal"
            role="dialog"
            aria-modal="true"
            (click)="$event.stopPropagation()"
          >
            <div class="ma-modal__header">
              <span class="ma-mono">{{ piece.name }}</span>
              <button type="button" class="ma-btn ma-btn--outline ma-btn--sm" (click)="selectedItem.set(null)">
                {{ i18n.pick(i18n.strings.archive.closeDetail) }}
              </button>
            </div>

            <div class="ma-modal__grid">
              <div class="ma-img-frame ma-modal__img">
                <img [src]="piece.image" [alt]="i18n.pick(piece.alt)" />
              </div>

              <div class="ma-modal__info">
                <h2 class="ma-h2">{{ piece.name }}</h2>
                <p class="ma-body">{{ i18n.pick(piece.description) }}</p>

                <dl class="ma-specs">
                  <div>
                    <dt class="ma-mono">{{ i18n.pick(i18n.strings.archive.priceLabel) }}</dt>
                    <dd>
                      @if (piece.priceEur !== null) {
                        {{ piece.priceEur }} €
                      } @else {
                        {{ i18n.pick(i18n.strings.archive.priceOnRequest) }}
                      }
                    </dd>
                  </div>
                  <div>
                    <dt class="ma-mono">{{ i18n.pick(i18n.strings.archive.specsDimensions) }}</dt>
                    <dd>{{ i18n.pick(piece.dimensions) }}</dd>
                  </div>
                  <div>
                    <dt class="ma-mono">{{ i18n.pick(i18n.strings.archive.specsMaterials) }}</dt>
                    <dd>{{ i18n.pick(piece.materials) }}</dd>
                  </div>
                  <div>
                    <dt class="ma-mono">{{ i18n.pick(i18n.strings.archive.specsTechnique) }}</dt>
                    <dd>{{ i18n.pick(piece.technique) }}</dd>
                  </div>
                </dl>

                <div class="ma-modal__actions">
                  <a
                    [href]="buildWhatsappLink(piece)"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="ma-btn"
                  >
                    {{ i18n.pick(i18n.strings.archive.whatsappCta) }}
                  </a>
                  <a [href]="buildMailtoLink(piece)" class="ma-btn ma-btn--outline">
                    {{ i18n.pick(i18n.strings.archive.emailCta) }}
                  </a>
                </div>
              </div>
            </div>
          </article>
        </div>
      }

      <app-site-footer />
    </ion-content>
  `,
  styles: [
    `
      .ma-filter-bar {
        display: flex;
        flex-wrap: wrap;
        gap: 0.65rem;
        margin-top: 2rem;
        margin-bottom: 1.5rem;
      }

      .ma-filter-btn {
        padding: 0.6rem 1.05rem;
        border: 1px solid var(--ma-border-strong);
        background: var(--ma-white);
        color: var(--ma-black);
        font-family: var(--ma-font-mono);
        font-size: 0.75rem;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        cursor: pointer;

        &.is-active {
          background: var(--ma-black);
          color: var(--ma-white);
        }
      }

      .ma-category-intro {
        color: var(--ma-muted);
        margin-bottom: 1.75rem;
        max-width: 66ch;
      }

      .ma-catalog-grid {
        display: grid;
        gap: 1.5rem;
        grid-template-columns: 1fr;

        @media (min-width: 640px) {
          grid-template-columns: repeat(2, 1fr);
        }

        @media (min-width: 1024px) {
          grid-template-columns: repeat(3, 1fr);
        }
      }

      .ma-product-card {
        display: flex;
        flex-direction: column;
        border: 1px solid var(--ma-border);
        background: var(--ma-white);
      }

      .ma-product-card__media {
        aspect-ratio: 4 / 5;
        border: none;
        padding: 0;
        cursor: pointer;
        width: 100%;

        &:hover img {
          transform: scale(1.03);
        }
      }

      .ma-product-card__body {
        display: flex;
        flex-direction: column;
        flex: 1;
        padding: 1.15rem;
        gap: 0.65rem;
      }

      .ma-product-card__top {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 0.5rem;
      }

      .ma-product-card__cat {
        color: var(--ma-muted);
      }

      .ma-product-card__desc {
        margin: 0;
        color: var(--ma-muted);
        font-size: 0.94rem;
        flex: 1;
      }

      .ma-product-card__footer {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 0.75rem;
        padding-top: 0.85rem;
        border-top: 1px solid var(--ma-border);
      }

      .ma-note-box {
        margin-top: 2.25rem;
        padding: 1rem 1.2rem;
        border: 1px solid var(--ma-border-strong);
        background: var(--ma-gallery);
        color: var(--ma-muted);
      }

      .ma-modal-backdrop {
        position: fixed;
        inset: 0;
        z-index: 100;
        background: rgba(0, 0, 0, 0.58);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 1rem;
      }

      .ma-modal {
        background: var(--ma-white);
        border: 1px solid var(--ma-black);
        width: 100%;
        max-width: 900px;
        max-height: 90vh;
        overflow-y: auto;
        padding: 1.25rem;
      }

      .ma-modal__header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding-bottom: 1rem;
        margin-bottom: 1.25rem;
        border-bottom: 1px solid var(--ma-border);
      }

      .ma-modal__grid {
        display: grid;
        gap: 1.5rem;

        @media (min-width: 768px) {
          grid-template-columns: 0.95fr 1.05fr;
        }
      }

      .ma-modal__img {
        aspect-ratio: 4 / 5;
      }

      .ma-specs {
        margin: 1.25rem 0;
        border-top: 1px solid var(--ma-border);

        > div {
          display: flex;
          justify-content: space-between;
          gap: 1rem;
          padding-block: 0.65rem;
          border-bottom: 1px solid var(--ma-border);
        }

        dt {
          color: var(--ma-muted);
        }

        dd {
          margin: 0;
          text-align: right;
        }
      }

      .ma-modal__actions {
        display: flex;
        flex-wrap: wrap;
        gap: 0.75rem;
      }
    `,
  ],
})
export class ArchivePage {
  readonly i18n = inject(I18nService);
  private readonly seo = inject(SeoService);

  readonly items = CATALOG_SEED;
  readonly activeFilter = signal<ArchiveFilter>('all');
  readonly selectedItem = signal<CeramicCatalogItem | null>(null);

  readonly filteredItems = computed<readonly CeramicCatalogItem[]>(() => {
    const filter = this.activeFilter();
    return filter === 'all' ? this.items : this.items.filter((item) => item.category === filter);
  });

  constructor() {
    effect(() => {
      const lang = this.i18n.lang();
      this.seo.updatePage({
        title: lang === 'en' ? 'Ceramics Archive' : 'Archivio Ceramiche Artigianali',
        description:
          lang === 'en'
            ? 'Explore handmade ceramic domestic objects and sculptures by MEA ASTRA in Rome.'
            : 'Scopri oggetti domestici e sculture in ceramica artigianale realizzati a mano da MEA ASTRA a Roma.',
        path: '/archivio',
        lang,
      });
    });
  }

  buildWhatsappLink(piece: CeramicCatalogItem): string {
    const msg =
      this.i18n.lang() === 'en'
        ? `Hi MEA ASTRA! I would like info/to purchase "${piece.name}".`
        : `Ciao MEA ASTRA! Vorrei informazioni o acquistare "${piece.name}".`;
    return `https://wa.me/393895519583?text=${encodeURIComponent(msg)}`;
  }

  buildMailtoLink(piece: CeramicCatalogItem): string {
    const subject = `MEA ASTRA — ${piece.name}`;
    const body =
      this.i18n.lang() === 'en'
        ? `Hello Barbara,\nI am interested in "${piece.name}".`
        : `Ciao Barbara,\nsono interessato/a a "${piece.name}".`;
    return `mailto:mea.astra.ceramic@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }
}
