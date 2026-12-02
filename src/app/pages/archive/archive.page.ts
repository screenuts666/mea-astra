import { CommonModule } from '@angular/common';
import { Component, HostListener, computed, effect, inject, signal } from '@angular/core';
import { IonContent } from '@ionic/angular';
import { ProductDoc, ProductMedia } from '../../core/models/catalog.models';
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
              <div class="ma-modal__gallery">
                <div class="ma-modal__stage ma-img-frame" (click)="openLightbox()">
                  <img
                    [src]="activeMedia(piece)?.url || catalog.getPrimaryImageUrl(piece)"
                    [alt]="i18n.pick(activeMedia(piece)?.alt ?? catalog.getPrimaryAlt(piece))"
                  />
                  <span class="ma-modal__zoom-badge ma-mono">
                    @if (piece.media.length > 1) {
                      {{ activeMediaIndex() + 1 }} / {{ piece.media.length }} · Zoom
                    } @else {
                      Zoom
                    }
                  </span>

                  @if (piece.media.length > 1) {
                    <button
                      type="button"
                      class="ma-gal-nav ma-gal-nav--prev"
                      aria-label="Foto precedente"
                      (click)="prevMedia(piece, $event)"
                    >
                      &#8249;
                    </button>
                    <button
                      type="button"
                      class="ma-gal-nav ma-gal-nav--next"
                      aria-label="Foto successiva"
                      (click)="nextMedia(piece, $event)"
                    >
                      &#8250;
                    </button>
                  }
                </div>

                @if (piece.media.length > 1) {
                  <div class="ma-thumbs" role="list" aria-label="Galleria prodotto">
                    @for (m of piece.media; track m.url + $index; let idx = $index) {
                      <button
                        type="button"
                        class="ma-thumb"
                        [class.is-active]="activeMediaIndex() === idx"
                        (click)="selectMedia(idx)"
                      >
                        <img [src]="m.url" [alt]="i18n.pick(m.alt)" loading="lazy" />
                      </button>
                    }
                  </div>
                }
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

      @if (selectedItem(); as piece) {
        @if (lightboxOpen()) {
          <div
            class="ma-lightbox"
            role="dialog"
            aria-modal="true"
            [attr.aria-label]="piece.name + ' — Zoom'"
            (click)="closeLightbox()"
          >
            <div class="ma-lightbox__top" (click)="$event.stopPropagation()">
              <span class="ma-mono ma-lightbox__title">
                {{ piece.name }}
                @if (piece.media.length > 1) {
                  · {{ activeMediaIndex() + 1 }} / {{ piece.media.length }}
                }
              </span>
              <button
                type="button"
                class="ma-btn ma-btn--inverse ma-btn--sm"
                (click)="closeLightbox()"
              >
                {{ i18n.pick(i18n.strings.cart.close) }}
              </button>
            </div>

            <div class="ma-lightbox__body" (click)="$event.stopPropagation()">
              @if (piece.media.length > 1) {
                <button
                  type="button"
                  class="ma-lightbox__nav"
                  aria-label="Foto precedente"
                  (click)="prevMedia(piece)"
                >
                  &#8249;
                </button>
              }

              <img
                [src]="activeMedia(piece)?.url || catalog.getPrimaryImageUrl(piece)"
                [alt]="i18n.pick(activeMedia(piece)?.alt ?? catalog.getPrimaryAlt(piece))"
                class="ma-lightbox__img"
              />

              @if (piece.media.length > 1) {
                <button
                  type="button"
                  class="ma-lightbox__nav"
                  aria-label="Foto successiva"
                  (click)="nextMedia(piece)"
                >
                  &#8250;
                </button>
              }
            </div>
          </div>
        }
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
          object-fit: cover;
          object-position: center;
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

      .ma-modal__gallery {
        display: flex;
        flex-direction: column;
        gap: 0.7rem;
      }

      .ma-modal__stage {
        position: relative;
        aspect-ratio: 1 / 1;
        background: #f6f6f4;
        cursor: zoom-in;

        img {
          object-fit: cover;
          object-position: center;
        }
      }

      .ma-modal__zoom-badge {
        position: absolute;
        bottom: 0.65rem;
        right: 0.65rem;
        background: rgba(0, 0, 0, 0.78);
        color: #ffffff;
        padding: 0.25rem 0.55rem;
        font-size: 0.7rem;
        pointer-events: none;
      }

      .ma-gal-nav {
        position: absolute;
        top: 50%;
        transform: translateY(-50%);
        width: 38px;
        height: 38px;
        border: 1px solid var(--ma-black);
        background: rgba(255, 255, 255, 0.92);
        color: var(--ma-black);
        font-size: 1.45rem;
        line-height: 1;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;

        &:hover {
          background: var(--ma-black);
          color: var(--ma-white);
        }
      }

      .ma-gal-nav--prev {
        left: 0.55rem;
      }

      .ma-gal-nav--next {
        right: 0.55rem;
      }

      .ma-thumbs {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem;
      }

      .ma-thumb {
        width: 58px;
        height: 58px;
        padding: 2px;
        border: 1px solid var(--ma-border);
        background: #f6f6f4;
        cursor: pointer;

        img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          object-position: center;
        }

        &.is-active {
          border: 2px solid var(--ma-black);
        }
      }

      .ma-lightbox {
        position: fixed;
        inset: 0;
        z-index: 1200;
        background: rgba(12, 12, 12, 0.94);
        color: var(--ma-white);
        display: flex;
        flex-direction: column;
        padding: clamp(0.85rem, 2.5vw, 1.5rem);
      }

      .ma-lightbox__top {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 1rem;
        padding-bottom: 0.75rem;
      }

      .ma-lightbox__title {
        color: rgba(255, 255, 255, 0.9);
      }

      .ma-lightbox__body {
        flex: 1;
        min-height: 0;
        display: flex;
        align-items: center;
        justify-content: center;
        gap: clamp(0.5rem, 2vw, 1.25rem);
      }

      .ma-lightbox__img {
        max-width: min(86vw, 1100px);
        max-height: 82vh;
        object-fit: contain;
        background: #f6f6f4;
      }

      .ma-lightbox__nav {
        flex-shrink: 0;
        width: 44px;
        height: 44px;
        border: 1px solid rgba(255, 255, 255, 0.6);
        background: rgba(0, 0, 0, 0.55);
        color: #ffffff;
        font-size: 1.7rem;
        line-height: 1;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        cursor: pointer;

        &:hover {
          background: #ffffff;
          color: #000000;
        }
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
  readonly activeMediaIndex = signal<number>(0);
  readonly lightboxOpen = signal<boolean>(false);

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

  @HostListener('window:keydown', ['$event'])
  onKeydown(event: KeyboardEvent): void {
    const piece = this.selectedItem();
    if (!piece) return;

    if (event.key === 'Escape') {
      if (this.lightboxOpen()) {
        this.closeLightbox();
      } else {
        this.closeDetail();
      }
      return;
    }

    if (piece.media.length > 1) {
      if (event.key === 'ArrowLeft') {
        this.prevMedia(piece);
      } else if (event.key === 'ArrowRight') {
        this.nextMedia(piece);
      }
    }
  }

  openDetail(piece: ProductDoc): void {
    this.activeMediaIndex.set(0);
    this.lightboxOpen.set(false);
    this.selectedItem.set(piece);
  }

  closeDetail(): void {
    this.lightboxOpen.set(false);
    this.selectedItem.set(null);
    this.seo.upsertProductJsonLd(null, this.i18n.lang());
  }

  activeMedia(piece: ProductDoc): ProductMedia | undefined {
    return piece.media[this.activeMediaIndex()] ?? piece.media[0];
  }

  selectMedia(idx: number): void {
    this.activeMediaIndex.set(idx);
  }

  prevMedia(piece: ProductDoc, event?: Event): void {
    event?.stopPropagation();
    const len = piece.media.length;
    if (len <= 1) return;
    this.activeMediaIndex.update((i) => (i - 1 + len) % len);
  }

  nextMedia(piece: ProductDoc, event?: Event): void {
    event?.stopPropagation();
    const len = piece.media.length;
    if (len <= 1) return;
    this.activeMediaIndex.update((i) => (i + 1) % len);
  }

  openLightbox(): void {
    this.lightboxOpen.set(true);
  }

  closeLightbox(): void {
    this.lightboxOpen.set(false);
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
