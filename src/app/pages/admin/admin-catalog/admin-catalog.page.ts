import { CommonModule } from '@angular/common';
import { Component, computed, effect, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  CategoryDoc,
  ProductDoc,
  ProductMedia,
  ProductStatus,
  StoreShippingConfig,
} from '../../../core/models/catalog.models';
import { AuthService } from '../../../core/services/auth.service';
import { CatalogService } from '../../../core/services/catalog.service';
import { I18nService } from '../../../core/services/i18n.service';
import { SeoService } from '../../../core/services/seo.service';
import { PhotoStudioComponent } from '../components/photo-studio.component';

type CatalogTab = 'products' | 'categories' | 'settings';

@Component({
  selector: 'app-admin-catalog-page',
  standalone: true,
  imports: [CommonModule, FormsModule, PhotoStudioComponent],
  template: `
    <section class="ma-acat">
      <div class="ma-acat__head">
        <div>
          <p class="ma-eyebrow">BACKOFFICE · CATALOGO &amp; PHOTO STUDIO</p>
          <h1 class="ma-h2">Gestione Prodotti</h1>
        </div>

        <div class="ma-acat__head-actions">
          <span
            class="ma-pill"
            [class.ma-pill--stone]="catalog.loadedFromFirestore()"
          >
            {{ catalog.loadedFromFirestore() ? 'FIRESTORE LIVE' : 'SEED LOCALE (NON ANCORA SU DB)' }}
          </span>
          @if (auth.isSuperAdmin()) {
            <button
              type="button"
              class="ma-btn ma-btn--outline ma-btn--sm"
              [disabled]="catalog.seeding()"
              (click)="runSeed()"
            >
              @if (catalog.seeding()) {
                Importazione...
              } @else {
                Importa Catalogo Iniziale su DB &amp; Storage
              }
            </button>
          }
          <button type="button" class="ma-btn ma-btn--sm" (click)="openNewProduct()">
            + Nuovo Prodotto
          </button>
        </div>
      </div>

      @if (catalog.seeding() || seedMessage()) {
        <p class="ma-acat__toast ma-mono">
          {{ catalog.seeding() ? catalog.seedProgress() : seedMessage() }}
        </p>
      }

      <div class="ma-acat__tabs" role="tablist">
        <button
          type="button"
          class="ma-tab-btn"
          [class.is-active]="activeTab() === 'products'"
          (click)="activeTab.set('products')"
        >
          Prodotti ({{ catalog.products().length }})
        </button>
        <button
          type="button"
          class="ma-tab-btn"
          [class.is-active]="activeTab() === 'categories'"
          (click)="activeTab.set('categories')"
        >
          Categorie ({{ catalog.categories().length }})
        </button>
        <button
          type="button"
          class="ma-tab-btn"
          [class.is-active]="activeTab() === 'settings'"
          (click)="activeTab.set('settings')"
        >
          Impostazioni Shop &amp; Spedizioni
        </button>
      </div>

      @if (activeTab() === 'products') {
        @if (editingProduct()) {
          <div class="ma-editor-card">
            <div class="ma-editor-card__head">
              <h2 class="ma-h3">{{ prodFormId ? 'Modifica Prodotto' : 'Nuovo Prodotto' }}</h2>
              <button type="button" class="ma-btn ma-btn--outline ma-btn--sm" (click)="editingProduct.set(false)">
                Annulla
              </button>
            </div>

            <div class="ma-editor-grid">
              <div class="ma-form-col">
                <label class="ma-field">
                  <span class="ma-mono">Nome Prodotto *</span>
                  <input type="text" [(ngModel)]="prodName" name="prodName" class="ma-input" />
                </label>

                <div class="ma-row2">
                  <label class="ma-field">
                    <span class="ma-mono">Slug URL</span>
                    <input type="text" [(ngModel)]="prodSlug" name="prodSlug" class="ma-input" />
                  </label>
                  <label class="ma-field">
                    <span class="ma-mono">Prezzo (€) *</span>
                    <input type="number" [(ngModel)]="prodPriceEur" name="prodPrice" class="ma-input" />
                  </label>
                </div>

                <div class="ma-row2">
                  <label class="ma-field">
                    <span class="ma-mono">Etichetta prezzo card (IT)</span>
                    <input type="text" [(ngModel)]="prodPriceShortIt" name="pShortIt" class="ma-input" />
                  </label>
                  <label class="ma-field">
                    <span class="ma-mono">Etichetta prezzo card (EN)</span>
                    <input type="text" [(ngModel)]="prodPriceShortEn" name="pShortEn" class="ma-input" />
                  </label>
                </div>

                <div class="ma-row2">
                  <label class="ma-field">
                    <span class="ma-mono">Categoria *</span>
                    <select [(ngModel)]="prodCategoryId" name="prodCat" class="ma-input">
                      @for (cat of rootCategories(); track cat.id) {
                        <option [value]="cat.id">{{ cat.name.it }}</option>
                      }
                    </select>
                  </label>
                  <label class="ma-field">
                    <span class="ma-mono">Sottocategoria</span>
                    <select [(ngModel)]="prodSubcategoryId" name="prodSubcat" class="ma-input">
                      <option value="">Nessuna</option>
                      @for (sub of subcategories(); track sub.id) {
                        <option [value]="sub.id">{{ sub.name.it }}</option>
                      }
                    </select>
                  </label>
                </div>

                <div class="ma-row2">
                  <label class="ma-field">
                    <span class="ma-mono">Stato disponibilità</span>
                    <select [(ngModel)]="prodStatus" name="prodStatus" class="ma-input">
                      <option value="unique_available">Pezzo unico disponibile</option>
                      <option value="available">Disponibile (multiplo)</option>
                      <option value="made_to_order">Su ordinazione (2–3 sett.)</option>
                      <option value="sold">Venduto · Archivio</option>
                    </select>
                  </label>
                  <label class="ma-field">
                    <span class="ma-mono">Stock</span>
                    <input type="number" [(ngModel)]="prodStock" name="prodStock" class="ma-input" [disabled]="prodIsUnique" />
                  </label>
                </div>

                <div class="ma-checks-row">
                  <label class="ma-check">
                    <input type="checkbox" [(ngModel)]="prodIsUnique" name="prodUnique" />
                    <span>Pezzo unico</span>
                  </label>
                  <label class="ma-check">
                    <input type="checkbox" [(ngModel)]="prodFeatured" name="prodFeatured" />
                    <span>In evidenza in Home</span>
                  </label>
                </div>

                <label class="ma-field">
                  <span class="ma-mono">Descrizione IT *</span>
                  <textarea [(ngModel)]="prodDescIt" name="prodDescIt" rows="3" class="ma-input"></textarea>
                </label>
                <label class="ma-field">
                  <span class="ma-mono">Descrizione EN</span>
                  <textarea [(ngModel)]="prodDescEn" name="prodDescEn" rows="3" class="ma-input"></textarea>
                </label>

                <div class="ma-row2">
                  <label class="ma-field">
                    <span class="ma-mono">Dimensioni (IT)</span>
                    <input type="text" [(ngModel)]="prodDimIt" name="prodDimIt" class="ma-input" />
                  </label>
                  <label class="ma-field">
                    <span class="ma-mono">Materiali (IT)</span>
                    <input type="text" [(ngModel)]="prodMatIt" name="prodMatIt" class="ma-input" />
                  </label>
                </div>
                <div class="ma-row2">
                  <label class="ma-field">
                    <span class="ma-mono">Tecnica (IT)</span>
                    <input type="text" [(ngModel)]="prodTechIt" name="prodTechIt" class="ma-input" />
                  </label>
                  <label class="ma-field">
                    <span class="ma-mono">Smalto / Cura (IT)</span>
                    <input type="text" [(ngModel)]="prodGlazeIt" name="prodGlazeIt" class="ma-input" />
                  </label>
                </div>
              </div>

              <div class="ma-media-col">
                <app-photo-studio
                  [suggestedSlug]="prodSlug || prodName"
                  [suggestedName]="prodName"
                  (mediaUploaded)="onMediaUploaded($event)"
                />

                <div class="ma-media-list">
                  <p class="ma-eyebrow">IMMAGINI PRODOTTO ({{ prodMedia().length }})</p>
                  @for (m of prodMedia(); track m.url; let idx = $index) {
                    <div class="ma-media-item">
                      <img [src]="m.url" [alt]="m.alt.it" />
                      <div class="ma-media-item__info">
                        <span class="ma-mono">{{ m.filename }}</span>
                        <span class="ma-muted">{{ m.alt.it }}</span>
                      </div>
                      <div class="ma-media-item__actions">
                        <button
                          type="button"
                          class="ma-btn ma-btn--outline ma-btn--sm"
                          [disabled]="m.isPrimary"
                          (click)="setPrimaryMedia(idx)"
                        >
                          {{ m.isPrimary ? 'Principale' : 'Imposta 1ª' }}
                        </button>
                        <button
                          type="button"
                          class="ma-btn ma-btn--outline ma-btn--sm"
                          (click)="removeMedia(idx)"
                        >
                          Rimuovi
                        </button>
                      </div>
                    </div>
                  }
                </div>
              </div>
            </div>

            @if (formError(); as ferr) {
              <p class="ma-error" role="alert">{{ ferr }}</p>
            }

            <div class="ma-editor-foot">
              <button type="button" class="ma-btn" [disabled]="saving()" (click)="saveProduct()">
                {{ saving() ? 'Salvataggio...' : 'Salva Prodotto su Firestore' }}
              </button>
            </div>
          </div>
        }

        <div class="ma-prod-list">
          @for (p of catalog.products(); track p.id) {
            <article class="ma-prod-row">
              <img [src]="catalog.getPrimaryImageUrl(p)" [alt]="p.name" class="ma-prod-row__img" />
              <div class="ma-prod-row__info">
                <div class="ma-prod-row__top">
                  <strong>{{ p.name }}</strong>
                  <span class="ma-pill" [class.ma-pill--stone]="p.status !== 'sold'">
                    {{ p.status === 'sold' ? 'VENDUTO' : p.status }} · stock {{ p.stock }}
                  </span>
                </div>
                <span class="ma-mono ma-muted">
                  {{ p.priceShort.it }} · {{ p.categoryId }}
                  @if (p.featured) {
                    · HOME
                  }
                </span>
              </div>
              <div class="ma-prod-row__actions">
                <button
                  type="button"
                  class="ma-btn ma-btn--outline ma-btn--sm"
                  (click)="toggleSold(p)"
                >
                  {{ p.status === 'sold' ? 'Rimetti disp.' : 'Segna venduto' }}
                </button>
                <button type="button" class="ma-btn ma-btn--outline ma-btn--sm" (click)="editProduct(p)">
                  Modifica
                </button>
                <button type="button" class="ma-btn ma-btn--outline ma-btn--sm" (click)="deleteProduct(p)">
                  Elimina
                </button>
              </div>
            </article>
          }
        </div>
      } @else if (activeTab() === 'categories') {
        <div class="ma-editor-card">
          <h2 class="ma-h3">Nuova / Modifica Categoria o Sottocategoria</h2>
          <div class="ma-row3">
            <input type="text" [(ngModel)]="catNameIt" name="catNameIt" placeholder="Nome IT *" class="ma-input" />
            <input type="text" [(ngModel)]="catNameEn" name="catNameEn" placeholder="Nome EN" class="ma-input" />
            <select [(ngModel)]="catParentId" name="catParent" class="ma-input">
              <option value="">Categoria principale</option>
              @for (root of rootCategories(); track root.id) {
                <option [value]="root.id">Sotto di: {{ root.name.it }}</option>
              }
            </select>
          </div>
          <div class="ma-row2" style="margin-top: 0.75rem;">
            <input type="text" [(ngModel)]="catDescIt" name="catDescIt" placeholder="Descrizione IT" class="ma-input" />
            <button type="button" class="ma-btn ma-btn--sm" (click)="saveCategory()">Salva Categoria</button>
          </div>

          <div class="ma-cat-list">
            @for (cat of catalog.categories(); track cat.id) {
              <div class="ma-cat-row">
                <div>
                  <strong>{{ cat.name.it }}</strong>
                  <span class="ma-mono ma-muted">
                    ({{ cat.slug }})
                    @if (cat.parentId) {
                      · sub di {{ cat.parentId }}
                    }
                  </span>
                </div>
                <button type="button" class="ma-btn ma-btn--outline ma-btn--sm" (click)="deleteCategory(cat)">
                  Elimina
                </button>
              </div>
            }
          </div>
        </div>
      } @else {
        <div class="ma-editor-card">
          <h2 class="ma-h3">Impostazioni Spedizioni &amp; Mailing List Checkout</h2>
          <div class="ma-settings-grid">
            <label class="ma-check">
              <input type="checkbox" [(ngModel)]="shipConfig.pickupRomaEnabled" name="sPickup" />
              <span>Abilita Ritiro gratuito in studio (Roma)</span>
            </label>
            <label class="ma-check">
              <input type="checkbox" [(ngModel)]="shipConfig.newsletterOptInDefault" name="sNlDefault" />
              <span>Spunta Mailing List attiva di default su Ordini &amp; Corsi</span>
            </label>

            <div class="ma-row3">
              <label class="ma-field">
                <span class="ma-mono">Spedizione Italia (€)</span>
                <input type="number" [(ngModel)]="shipConfig.shippingItalyEur" name="sIt" class="ma-input" />
              </label>
              <label class="ma-field">
                <span class="ma-mono">Spedizione UE (€)</span>
                <input type="number" [(ngModel)]="shipConfig.shippingEuEur" name="sEu" class="ma-input" />
              </label>
              <label class="ma-field">
                <span class="ma-mono">Spedizione IT gratis oltre (€)</span>
                <input type="number" [(ngModel)]="shipConfig.freeShippingOverEur" name="sFree" class="ma-input" />
              </label>
            </div>

            <div style="margin-top: 0.75rem; padding-top: 1rem; border-top: 1px solid #eaeae4;">
              <p class="ma-eyebrow">Coordinate Pagamento (mostrate in conferma Ordini, Corsi &amp; Buoni Regalo)</p>
              <div class="ma-row2" style="margin-top: 0.5rem;">
                <label class="ma-field">
                  <span class="ma-mono">Intestatario Bonifico</span>
                  <input type="text" [(ngModel)]="shipConfig.bankHolder" name="sBankHolder" class="ma-input" placeholder="MEA ASTRA — Barbara Muratori" />
                </label>
                <label class="ma-field">
                  <span class="ma-mono">IBAN</span>
                  <input type="text" [(ngModel)]="shipConfig.bankIban" name="sBankIban" class="ma-input" placeholder="IT00 X000 0000 0000 0000 0000 000" />
                </label>
              </div>
              <div class="ma-row2" style="margin-top: 0.65rem;">
                <label class="ma-field">
                  <span class="ma-mono">Link Satispay (opzionale)</span>
                  <input type="url" [(ngModel)]="shipConfig.satispayUrl" name="sSatispay" class="ma-input" placeholder="https://www.satispay.com/..." />
                </label>
                <label class="ma-field">
                  <span class="ma-mono">Nota causale / istruzioni</span>
                  <input type="text" [(ngModel)]="shipConfig.paymentInstructionsNote" name="sPayNote" class="ma-input" />
                </label>
              </div>
            </div>

            <button type="button" class="ma-btn ma-btn--sm" (click)="saveSettings()">
              Salva Impostazioni
            </button>
            @if (settingsSaved()) {
              <span class="ma-mono">Impostazioni salvate!</span>
            }
          </div>
        </div>
      }
    </section>
  `,
  styles: [
    `
      .ma-acat__head {
        display: flex;
        justify-content: space-between;
        align-items: flex-end;
        gap: 1rem;
        flex-wrap: wrap;
        margin-bottom: 1.25rem;
      }

      .ma-acat__head-actions {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        gap: 0.65rem;
      }

      .ma-acat__toast {
        padding: 0.85rem 1.1rem;
        background: #f2f1ec;
        border: 1px solid #d8d8cf;
        border-radius: 10px;
        margin-bottom: 1rem;
      }

      .ma-acat__tabs {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem;
        margin-bottom: 1.25rem;
      }

      .ma-tab-btn {
        padding: 0.55rem 1.05rem;
        border: 1px solid #e2e2da;
        border-radius: 8px;
        background: var(--ma-white);
        color: #52524c;
        font-family: var(--ma-font-sans);
        font-size: 0.88rem;
        font-weight: 500;
        cursor: pointer;
        transition: background-color 150ms ease, color 150ms ease, border-color 150ms ease;

        &:hover {
          background: #f5f4ef;
          color: #1c1c1a;
        }

        &.is-active {
          background: #1c1c1a;
          border-color: #1c1c1a;
          color: var(--ma-white);
        }
      }

      .ma-editor-card {
        background: var(--ma-white);
        border: 1px solid #e5e5df;
        border-radius: 12px;
        box-shadow: 0 1px 2px rgba(0, 0, 0, 0.03), 0 6px 18px rgba(0, 0, 0, 0.025);
        padding: 1.5rem;
        margin-bottom: 1.5rem;
      }

      .ma-editor-card__head {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 1rem;
      }

      .ma-editor-grid {
        display: grid;
        gap: 1.5rem;

        @media (min-width: 960px) {
          grid-template-columns: 1.1fr 0.9fr;
        }
      }

      .ma-form-col,
      .ma-media-col,
      .ma-settings-grid {
        display: flex;
        flex-direction: column;
        gap: 0.8rem;
      }

      .ma-row2 {
        display: grid;
        gap: 0.75rem;
        @media (min-width: 640px) {
          grid-template-columns: 1fr 1fr;
        }
      }

      .ma-row3 {
        display: grid;
        gap: 0.75rem;
        @media (min-width: 768px) {
          grid-template-columns: repeat(3, 1fr);
        }
      }

      .ma-field {
        display: flex;
        flex-direction: column;
        gap: 0.25rem;
      }

      .ma-input {
        width: 100%;
        padding: 0.64rem 0.85rem;
        border: 1px solid #d5d5cd;
        border-radius: 8px;
        background: var(--ma-white);
        color: var(--ma-black);
        font-family: var(--ma-font-sans);
        font-size: 0.94rem;
        transition: border-color 150ms ease, box-shadow 150ms ease;

        &:focus {
          outline: none;
          border-color: #1c1c1a;
          box-shadow: 0 0 0 3px rgba(28, 28, 26, 0.08);
        }
      }

      .ma-checks-row {
        display: flex;
        gap: 1.25rem;
        flex-wrap: wrap;
      }

      .ma-check {
        display: flex;
        align-items: center;
        gap: 0.45rem;
        cursor: pointer;
      }

      .ma-media-list {
        display: flex;
        flex-direction: column;
        gap: 0.6rem;
      }

      .ma-media-item {
        display: grid;
        grid-template-columns: 56px 1fr auto;
        gap: 0.65rem;
        align-items: center;
        padding: 0.5rem;
        border: 1px solid var(--ma-border);

        img {
          width: 56px;
          height: 64px;
          object-fit: cover;
          background: var(--ma-gallery);
        }
      }

      .ma-media-item__info {
        display: flex;
        flex-direction: column;
        min-width: 0;
        overflow: hidden;
      }

      .ma-media-item__actions {
        display: flex;
        gap: 0.4rem;
      }

      .ma-editor-foot {
        margin-top: 1.25rem;
        padding-top: 1rem;
        border-top: 1px solid var(--ma-border);
      }

      .ma-error {
        margin-top: 0.85rem;
        padding: 0.7rem 0.9rem;
        background: var(--ma-danger-bg);
        color: var(--ma-danger);
        border: 1px solid var(--ma-danger);
      }

      .ma-prod-list,
      .ma-cat-list {
        display: flex;
        flex-direction: column;
        gap: 0.75rem;
        margin-top: 1.25rem;
      }

      .ma-prod-row,
      .ma-cat-row {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 1rem;
        background: var(--ma-white);
        border: 1px solid #e5e5df;
        border-radius: 12px;
        box-shadow: 0 1px 2px rgba(0, 0, 0, 0.025);
        padding: 1rem 1.1rem;
      }

      .ma-prod-row__img {
        width: 64px;
        height: 76px;
        object-fit: cover;
        background: var(--ma-gallery);
      }

      .ma-prod-row__info {
        flex: 1;
        min-width: 200px;
        display: flex;
        flex-direction: column;
        gap: 0.3rem;
      }

      .ma-prod-row__top {
        display: flex;
        align-items: center;
        gap: 0.65rem;
        flex-wrap: wrap;
      }

      .ma-prod-row__actions {
        display: flex;
        flex-wrap: wrap;
        gap: 0.45rem;
      }

      .ma-muted {
        color: var(--ma-muted);
      }
    `,
  ],
})
export class AdminCatalogPage {
  readonly catalog = inject(CatalogService);
  readonly auth = inject(AuthService);
  private readonly i18n = inject(I18nService);
  private readonly seo = inject(SeoService);

  readonly activeTab = signal<CatalogTab>('products');
  readonly editingProduct = signal<boolean>(false);
  readonly saving = signal<boolean>(false);
  readonly formError = signal<string | null>(null);
  readonly seedMessage = signal<string | null>(null);
  readonly settingsSaved = signal<boolean>(false);
  readonly prodMedia = signal<ProductMedia[]>([]);

  readonly rootCategories = computed(() =>
    this.catalog.categories().filter((c) => c.parentId === null),
  );
  readonly subcategories = computed(() =>
    this.catalog.categories().filter((c) => c.parentId === this.prodCategoryId),
  );

  // Product form fields
  prodFormId = '';
  prodName = '';
  prodSlug = '';
  prodPriceEur = 35;
  prodPriceShortIt = '35 €';
  prodPriceShortEn = '35 €';
  prodCategoryId = 'domestic';
  prodSubcategoryId = '';
  prodStatus: ProductStatus = 'unique_available';
  prodIsUnique = true;
  prodStock = 1;
  prodFeatured = false;
  prodSortOrder = 10;
  prodDescIt = '';
  prodDescEn = '';
  prodDimIt = '';
  prodMatIt = '';
  prodTechIt = '';
  prodGlazeIt = '';

  // Category form fields
  catNameIt = '';
  catNameEn = '';
  catParentId = '';
  catDescIt = '';

  // Shop settings copy
  shipConfig: {
    pickupRomaEnabled: boolean;
    shippingItalyEur: number;
    shippingEuEur: number;
    freeShippingOverEur: number;
    newsletterOptInDefault: boolean;
    bankHolder: string;
    bankIban: string;
    satispayUrl: string;
    paymentInstructionsNote: string;
  } = { ...this.catalog.shippingConfig() };

  constructor() {
    effect(() => {
      const cfg = this.catalog.shippingConfig();
      this.shipConfig = { ...cfg };
    });

    effect(() => {
      this.seo.updatePage({
        title: 'Gestione Catalogo & Photo Studio',
        description: 'MEA ASTRA Backoffice Catalog',
        path: '/admin/catalogo',
        lang: this.i18n.lang(),
        noIndex: true,
      });
    });
  }

  async runSeed(): Promise<void> {
    this.seedMessage.set(null);
    try {
      const res = await this.catalog.seedInitialCatalogToDbAndStorage();
      this.seedMessage.set(
        `Seed completato: ${res.categoriesCount} categorie, ${res.productsCount} prodotti, ${res.imagesUploaded} WebP su Storage.`,
      );
    } catch {
      this.seedMessage.set(this.catalog.error() ?? 'Errore durante importazione.');
    }
  }

  openNewProduct(): void {
    this.activeTab.set('products');
    this.formError.set(null);
    this.prodFormId = '';
    this.prodName = '';
    this.prodSlug = '';
    this.prodPriceEur = 40;
    this.prodPriceShortIt = '40 €';
    this.prodPriceShortEn = '40 €';
    this.prodCategoryId = this.rootCategories()[0]?.id ?? 'domestic';
    this.prodSubcategoryId = '';
    this.prodStatus = 'unique_available';
    this.prodIsUnique = true;
    this.prodStock = 1;
    this.prodFeatured = false;
    this.prodSortOrder = this.catalog.products().length + 1;
    this.prodDescIt = '';
    this.prodDescEn = '';
    this.prodDimIt = '';
    this.prodMatIt = 'Terracotta e smalto';
    this.prodTechIt = 'Modellazione manuale';
    this.prodGlazeIt = '';
    this.prodMedia.set([]);
    this.editingProduct.set(true);
  }

  editProduct(p: ProductDoc): void {
    this.formError.set(null);
    this.prodFormId = p.id;
    this.prodName = p.name;
    this.prodSlug = p.slug;
    this.prodPriceEur = p.priceEur;
    this.prodPriceShortIt = p.priceShort.it;
    this.prodPriceShortEn = p.priceShort.en;
    this.prodCategoryId = p.categoryId;
    this.prodSubcategoryId = p.subcategoryId ?? '';
    this.prodStatus = p.status;
    this.prodIsUnique = p.isUniquePiece;
    this.prodStock = p.stock;
    this.prodFeatured = p.featured;
    this.prodSortOrder = p.sortOrder;
    this.prodDescIt = p.description.it;
    this.prodDescEn = p.description.en;
    this.prodDimIt = p.specs.dimensions.it;
    this.prodMatIt = p.specs.materials.it;
    this.prodTechIt = p.specs.technique.it;
    this.prodGlazeIt = p.specs.glaze?.it ?? '';
    this.prodMedia.set([...p.media]);
    this.editingProduct.set(true);
  }

  onMediaUploaded(media: ProductMedia): void {
    const current = [...this.prodMedia()];
    const isPrimary = current.length === 0;
    current.push({ ...media, isPrimary });
    this.prodMedia.set(current);
  }

  setPrimaryMedia(index: number): void {
    this.prodMedia.set(
      this.prodMedia().map((m, i) => ({ ...m, isPrimary: i === index })),
    );
  }

  removeMedia(index: number): void {
    const next = this.prodMedia().filter((_, i) => i !== index);
    if (next.length > 0 && !next.some((m) => m.isPrimary)) {
      const first = next[0];
      if (first) next[0] = { ...first, isPrimary: true };
    }
    this.prodMedia.set(next);
  }

  async saveProduct(): Promise<void> {
    if (this.prodName.trim().length < 2 || this.prodDescIt.trim().length < 4) {
      this.formError.set('Inserisci almeno nome prodotto e descrizione IT.');
      return;
    }

    this.formError.set(null);
    this.saving.set(true);
    try {
      const shortIt = this.prodPriceShortIt.trim() || `${this.prodPriceEur} €`;
      const shortEn = this.prodPriceShortEn.trim() || shortIt;

      await this.catalog.saveProduct({
        id: this.prodFormId || undefined,
        slug: this.prodSlug || this.prodName,
        categoryId: this.prodCategoryId,
        subcategoryId: this.prodSubcategoryId || null,
        name: this.prodName,
        priceEur: this.prodPriceEur,
        priceShort: { it: shortIt, en: shortEn },
        priceDetail: { it: shortIt, en: shortEn },
        status: this.prodStatus,
        isUniquePiece: this.prodIsUnique,
        stock: this.prodStock,
        featured: this.prodFeatured,
        sortOrder: this.prodSortOrder,
        description: {
          it: this.prodDescIt.trim(),
          en: this.prodDescEn.trim() || this.prodDescIt.trim(),
        },
        specs: {
          dimensions: { it: this.prodDimIt || '—', en: this.prodDimIt || '—' },
          materials: { it: this.prodMatIt || '—', en: this.prodMatIt || '—' },
          technique: { it: this.prodTechIt || '—', en: this.prodTechIt || '—' },
          ...(this.prodGlazeIt.trim()
            ? { glaze: { it: this.prodGlazeIt.trim(), en: this.prodGlazeIt.trim() } }
            : {}),
        },
        media: this.prodMedia(),
      });
      this.editingProduct.set(false);
    } catch (err: unknown) {
      this.formError.set(err instanceof Error ? err.message : 'Errore salvataggio prodotto.');
    } finally {
      this.saving.set(false);
    }
  }

  async toggleSold(p: ProductDoc): Promise<void> {
    const next: ProductStatus = p.status === 'sold' ? 'unique_available' : 'sold';
    await this.catalog.quickToggleStatus(p, next);
  }

  async deleteProduct(p: ProductDoc): Promise<void> {
    await this.catalog.deleteProduct(p.id);
  }

  async saveCategory(): Promise<void> {
    if (this.catNameIt.trim().length < 2) {
      return;
    }
    await this.catalog.saveCategory({
      slug: this.catNameIt,
      name: { it: this.catNameIt.trim(), en: this.catNameEn.trim() || this.catNameIt.trim() },
      description: { it: this.catDescIt.trim(), en: this.catDescIt.trim() },
      parentId: this.catParentId || null,
      sortOrder: this.catalog.categories().length + 1,
    });
    this.catNameIt = '';
    this.catNameEn = '';
    this.catDescIt = '';
    this.catParentId = '';
  }

  async deleteCategory(cat: CategoryDoc): Promise<void> {
    await this.catalog.deleteCategory(cat.id);
  }

  async saveSettings(): Promise<void> {
    this.settingsSaved.set(false);
    const next: StoreShippingConfig = { ...this.shipConfig };
    await this.catalog.saveShippingConfig(next);
    this.settingsSaved.set(true);
  }
}
