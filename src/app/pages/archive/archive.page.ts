import { CommonModule } from '@angular/common';
import { Component, computed, effect, inject, signal } from '@angular/core';
import { IonContent } from '@ionic/angular';
import { ProductDoc } from '../../core/models/catalog.models';
import { CartService } from '../../core/services/cart.service';
import { CatalogService } from '../../core/services/catalog.service';
import { I18nService } from '../../core/services/i18n.service';
import { SeoService } from '../../core/services/seo.service';
import { SiteFooterComponent } from '../../shared/components/site-footer.component';
import { SiteHeaderComponent } from '../../shared/components/site-header.component';
import { UpdateBannerComponent } from '../../shared/components/update-banner.component';
import { RevealOnScrollDirective } from '../../shared/directives/reveal-on-scroll.directive';

@Component({
  selector: 'app-archive-page',
  standalone: true,
  imports: [
    CommonModule,
    IonContent,
    UpdateBannerComponent,
    SiteHeaderComponent,
    SiteFooterComponent,
    RevealOnScrollDirective,
  ],
  template: `
    <ion-content>
      <app-update-banner />
      <app-site-header />

      <main>
        <section class="ma-section">
          <div class="ma-container">
            <div appReveal>
              <p class="ma-eyebrow">{{ i18n.pick(i18n.strings.archive.eyebrow) }}</p>
              <h1 class="ma-h1">{{ i18n.pick(i18n.strings.archive.title) }}</h1>
              <p class="ma-lead">{{ i18n.pick(i18n.strings.archive.subtitle) }}</p>
            </div>

            <div class="ma-filter-bar" role="tablist" aria-label="Categorie archivio" appReveal [revealDelay]="100">
              <button
                type="button"
                class="ma-filter-btn"
                [class.is-active]="activeCategoryId() === 'all'"
                (click)="activeCategoryId.set('all')"
              >
                {{ i18n.pick(i18n.strings.archive.filterAll) }} ({{ catalog.products().length }})
              </button>
              @for (cat of rootCategories(); track cat.id) {
                <button
                  type="button"
                  class="ma-filter-btn"
                  [class.is-active]="activeCategoryId() === cat.id"
                  (click)="activeCategoryId.set(cat.id)"
                >
                  {{ i18n.pick(cat.name) }}
                </button>
              }
            </div>

            @if (activeCategory(); as cat) {
              <p class="ma-body ma-category-intro" appReveal>{{ i18n.pick(cat.description) }}</p>
            }

            <div class="ma-catalog-grid">
              @for (item of filteredItems(); track item.id; let idx = $index) {
                <article
                  class="ma-product-card"
                  appReveal
                  revealVariant="image"
                  [revealDelay]="(idx % 3) * 90"
                >
                  <button
                    type="button"
                    class="ma-product-card__media ma-img-frame"
                    (click)="openDetail(item)"
                  >
                    <img
                      [src]="catalog.getPrimaryImageUrl(item)"
                      [alt]="i18n.pick(catalog.getPrimaryAlt(item))"
                      loading="lazy"
                    />
                  </button>

                  <div class="ma-product-card__body">
                    <div class="ma-product-card__top">
                      <span class="ma-mono ma-product-card__cat">
                        {{ categoryLabel(item.categoryId) }}
                      </span>
                      <span
                        class="ma-pill"
                        [class.ma-pill--stone]="item.status !== 'sold'"
                      >
                        {{ statusLabel(item) }}
                      </span>
                    </div>

                    <h2 class="ma-h3">{{ item.name }}</h2>
                    <p class="ma-body ma-product-card__desc">{{ i18n.pick(item.description) }}</p>

                    <div class="ma-product-card__footer">
                      <span class="ma-mono">{{ i18n.pick(item.priceShort) }}</span>
                      <div class="ma-product-card__btns">
                        @if (item.status !== 'sold' && item.stock > 0) {
                          <button
                            type="button"
                            class="ma-btn ma-btn--sm"
                            (click)="cart.addItem(item)"
                          >
                            @if (cart.isInCart(item.id)) {
                              {{ i18n.pick(i18n.strings.archive.inCart) }}
                            } @else {
                              {{ i18n.pick(i18n.strings.archive.addToCart) }}
                            }
                          </button>
                        } @else {
                          <button
                            type="button"
                            class="ma-btn ma-btn--outline ma-btn--sm"
                            (click)="openDetail(item)"
                          >
                            {{ i18n.pick(i18n.strings.archive.inquireBtn) }}
                          </button>
                        }
                      </div>
                    </div>
                  </div>
                </article>
              }
            </div>
          </div>
        </section>
      </main>

      @if (selectedItem(); as piece) {
        <div class="ma-modal-backdrop" (click)="closeDetail()">
          <article
            class="ma-modal"
            role="dialog"
            aria-modal="true"
            (click)="$event.stopPropagation()"
          >
            <div class="ma-modal__header">
              <span class="ma-mono">{{ piece.name }}</span>
              <button type="button" class="ma-btn ma-btn--outline ma-btn--sm" (click)="closeDetail()">
                {{ i18n.pick(i18n.strings.archive.closeDetail) }}
              </button>
            </div>

            <div class="ma-modal__grid">
              <div class="ma-img-frame ma-modal__img">
                <img
                  [src]="catalog.getPrimaryImageUrl(piece)"
                  [alt]="i18n.pick(catalog.getPrimaryAlt(piece))"
                />
              </div>

              <div class="ma-modal__info">
                <span class="ma-pill" [class.ma-pill--stone]="piece.status !== 'sold'">
                  {{ statusLabel(piece) }}
                </span>
                <h2 class="ma-h2 ma-modal__title">{{ piece.name }}</h2>
                <p class="ma-body">{{ i18n.pick(piece.description) }}</p>

                <dl class="ma-specs">
                  <div>
                    <dt class="ma-mono">{{ i18n.pick(i18n.strings.archive.priceLabel) }}</dt>
                    <dd>{{ i18n.pick(piece.priceDetail) }}</dd>
                  </div>
                  <div>
                    <dt class="ma-mono">{{ i18n.pick(i18n.strings.archive.specsDimensions) }}</dt>
                    <dd>{{ i18n.pick(piece.specs.dimensions) }}</dd>
                  </div>
                  <div>
                    <dt class="ma-mono">{{ i18n.pick(i18n.strings.archive.specsMaterials) }}</dt>
                    <dd>{{ i18n.pick(piece.specs.materials) }}</dd>
                  </div>
                  @if (piece.specs.glaze && i18n.pick(piece.specs.glaze)) {
                    <div>
                      <dt class="ma-mono">{{ i18n.pick(i18n.strings.archive.specsGlaze) }}</dt>
                      <dd>{{ i18n.pick(piece.specs.glaze) }}</dd>
                    </div>
                  }
                  <div>
                    <dt class="ma-mono">{{ i18n.pick(i18n.strings.archive.specsTechnique) }}</dt>
                    <dd>{{ i18n.pick(piece.specs.technique) }}</dd>
                  </div>
                  @if (piece.specs.careNote && i18n.pick(piece.specs.careNote)) {
                    <div>
                      <dt class="ma-mono">{{ i18n.pick(i18n.strings.archive.specsCare) }}</dt>
                      <dd>{{ i18n.pick(piece.specs.careNote) }}</dd>
                    </div>
                  }
                </dl>

                @if (piece.status === 'sold') {
                  <p class="ma-sold-note">{{ i18n.pick(i18n.strings.archive.soldArchiveNote) }}</p>
                }

                <div class="ma-modal__actions">
                  @if (piece.status !== 'sold' && piece.stock > 0) {
                    <button type="button" class="ma-btn" (click)="addAndCloseDetail(piece)">
                      {{ i18n.pick(i18n.strings.archive.addToCart) }}
                    </button>
                  }
                  <a
                    [href]="buildWhatsappLink(piece)"
                    target="_blank"
                    rel="noopener noreferrer"
                    class="ma-btn ma-btn--outline"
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
        padding: 0.68rem 1.2rem;
        border: 1px solid var(--ma-border-strong);
        background: var(--ma-white);
        color: var(--ma-black);
        font-family: var(--ma-font-mono);
        font-size: 0.82rem;
        font-weight: 500;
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
        aspect-ratio: 1 / 1;
        border: none;
        padding: 0;
        cursor: pointer;
        width: 100%;
        background: #f6f6f4;

        img {
          object-fit: contain;
        }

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

      .ma-product-card__btns {
        display: flex;
        gap: 0.5rem;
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
        max-width: 920px;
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

      .ma-modal__title {
        margin-top: 0.75rem;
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

      .ma-sold-note {
        padding: 0.75rem 0.95rem;
        background: var(--ma-gallery);
        border-left: 2px solid var(--ma-black);
        font-size: 0.9rem;
        margin-bottom: 1rem;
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
  readonly catalog = inject(CatalogService);
  readonly cart = inject(CartService);
  private readonly seo = inject(SeoService);

  readonly activeCategoryId = signal<string>('all');
  readonly selectedItem = signal<ProductDoc | null>(null);

  readonly rootCategories = computed(() =>
    this.catalog.categories().filter((c) => c.parentId === null),
  );

  readonly activeCategory = computed(() => {
    const id = this.activeCategoryId();
    return id === 'all' ? null : (this.catalog.categories().find((c) => c.id === id) ?? null);
  });

  readonly filteredItems = computed<readonly ProductDoc[]>(() => {
    const catId = this.activeCategoryId();
    const list = this.catalog.products();
    return catId === 'all' ? list : list.filter((item) => item.categoryId === catId);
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
      this.seo.upsertProductJsonLd(this.selectedItem(), lang);
    });
  }

  openDetail(piece: ProductDoc): void {
    this.selectedItem.set(piece);
  }

  closeDetail(): void {
    this.selectedItem.set(null);
    this.seo.upsertProductJsonLd(null, this.i18n.lang());
  }

  addAndCloseDetail(piece: ProductDoc): void {
    this.cart.addItem(piece);
    this.closeDetail();
  }

  categoryLabel(categoryId: string): string {
    const found = this.catalog.categories().find((c) => c.id === categoryId);
    return found ? this.i18n.pick(found.name) : categoryId;
  }

  statusLabel(piece: ProductDoc): string {
    if (piece.status === 'sold') {
      return this.i18n.pick(this.i18n.strings.archive.statusSold);
    }
    if (piece.status === 'made_to_order') {
      return this.i18n.pick(this.i18n.strings.archive.statusMadeToOrder);
    }
    if (piece.status === 'available' && !piece.isUniquePiece) {
      return this.i18n.pick(this.i18n.strings.archive.statusAvailable);
    }
    return this.i18n.pick(this.i18n.strings.archive.statusUnique);
  }

  buildWhatsappLink(piece: ProductDoc): string {
    const msg =
      this.i18n.lang() === 'en'
        ? `Hi MEA ASTRA! I would like info about "${piece.name}".`
        : `Ciao MEA ASTRA! Vorrei informazioni su "${piece.name}".`;
    return `https://wa.me/393895519583?text=${encodeURIComponent(msg)}`;
  }

  buildMailtoLink(piece: ProductDoc): string {
    const subject = `MEA ASTRA — ${piece.name}`;
    const body =
      this.i18n.lang() === 'en'
        ? `Hello Barbara,\nI am interested in "${piece.name}".`
        : `Ciao Barbara,\nsono interessato/a a "${piece.name}".`;
    return `mailto:mea.astra.ceramic@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }
}
