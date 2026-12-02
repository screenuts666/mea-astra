import { Injectable, inject, signal } from '@angular/core';
import {
  DocumentData,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { CATALOG_SEED, CeramicCatalogItem } from '../data/catalog-seed.data';
import { LocalizedText } from '../i18n/translations';
import {
  CategoryDoc,
  DEFAULT_SHIPPING_CONFIG,
  ProductDoc,
  ProductMedia,
  ProductStatus,
  StoreShippingConfig,
} from '../models/catalog.models';
import { environment } from '../../../environments/environment';
import { FirebaseService } from './firebase.service';
import { PhotoStudioService } from './photo-studio.service';

const SEED_CATEGORIES: readonly CategoryDoc[] = [
  {
    id: 'domestic',
    slug: 'oggetti-domestici',
    name: { it: 'Oggetti domestici', en: 'Domestic objects' },
    description: {
      it: 'Oggetti funzionali realizzati a mano, dove uso quotidiano e ricerca formale convivono con equilibrio e attenzione al dettaglio.',
      en: 'Handmade functional objects where daily rituals meet sculptural research and attention to detail.',
    },
    parentId: null,
    sortOrder: 1,
  },
  {
    id: 'sculpture',
    slug: 'sculture',
    name: { it: 'Sculture', en: 'Sculptures' },
    description: {
      it: 'Forme scultoree in ceramica che raccontano storie interiori. Pezzi unici o piccole serie tra arte e design.',
      en: 'Sculptural ceramic forms telling inner stories. One-of-a-kind works or small series between art and design.',
    },
    parentId: null,
    sortOrder: 2,
  },
];

/**
 * Manages categories, products, and shop configuration from Firestore (`mea-astra-dev` or `(default)`),
 * falling back seamlessly to `CATALOG_SEED` before the initial DB seed is run.
 */
@Injectable({ providedIn: 'root' })
export class CatalogService {
  private readonly firebase = inject(FirebaseService);
  private readonly photoStudio = inject(PhotoStudioService);

  readonly categories = signal<readonly CategoryDoc[]>(SEED_CATEGORIES);
  readonly products = signal<readonly ProductDoc[]>(this.mapSeedToProducts());
  readonly shippingConfig = signal<StoreShippingConfig>(DEFAULT_SHIPPING_CONFIG);

  readonly loading = signal<boolean>(false);
  readonly loadedFromFirestore = signal<boolean>(false);
  readonly seeding = signal<boolean>(false);
  readonly seedProgress = signal<string>('');
  readonly error = signal<string | null>(null);

  constructor() {
    void this.refresh();
  }

  async refresh(): Promise<void> {
    this.loading.set(true);
    this.error.set(null);
    try {
      const [catSnap, prodSnap, cfgSnap] = await Promise.all([
        getDocs(query(collection(this.firebase.db, 'categories'), orderBy('sortOrder', 'asc'))),
        getDocs(query(collection(this.firebase.db, 'products'), orderBy('sortOrder', 'asc'))),
        getDoc(doc(this.firebase.db, 'app_config', 'public')),
      ]);

      if (!catSnap.empty) {
        this.categories.set(catSnap.docs.map((d) => this.deserializeCategory(d.id, d.data())));
      } else {
        this.categories.set(SEED_CATEGORIES);
      }

      if (!prodSnap.empty) {
        this.products.set(prodSnap.docs.map((d) => this.deserializeProduct(d.id, d.data())));
        this.loadedFromFirestore.set(true);
      } else {
        this.products.set(this.mapSeedToProducts());
        this.loadedFromFirestore.set(false);
      }

      if (cfgSnap.exists()) {
        const d = cfgSnap.data();
        const ship = this.asRecord(d['shippingConfig']);
        const pay = this.asRecord(d['paymentConfig']);
        this.shippingConfig.set({
          pickupRomaEnabled:
            typeof ship?.['pickupRomaEnabled'] === 'boolean'
              ? ship['pickupRomaEnabled']
              : DEFAULT_SHIPPING_CONFIG.pickupRomaEnabled,
          shippingItalyEur:
            typeof ship?.['shippingItalyEur'] === 'number'
              ? ship['shippingItalyEur']
              : DEFAULT_SHIPPING_CONFIG.shippingItalyEur,
          shippingEuEur:
            typeof ship?.['shippingEuEur'] === 'number'
              ? ship['shippingEuEur']
              : DEFAULT_SHIPPING_CONFIG.shippingEuEur,
          freeShippingOverEur:
            typeof ship?.['freeShippingOverEur'] === 'number'
              ? ship['freeShippingOverEur']
              : DEFAULT_SHIPPING_CONFIG.freeShippingOverEur,
          newsletterOptInDefault:
            typeof d['newsletterOptInDefault'] === 'boolean'
              ? d['newsletterOptInDefault']
              : DEFAULT_SHIPPING_CONFIG.newsletterOptInDefault,
          bankHolder:
            typeof pay?.['bankHolder'] === 'string'
              ? pay['bankHolder']
              : DEFAULT_SHIPPING_CONFIG.bankHolder,
          bankIban:
            typeof pay?.['bankIban'] === 'string'
              ? pay['bankIban']
              : DEFAULT_SHIPPING_CONFIG.bankIban,
          satispayUrl:
            typeof pay?.['satispayUrl'] === 'string'
              ? pay['satispayUrl']
              : DEFAULT_SHIPPING_CONFIG.satispayUrl,
          paymentInstructionsNote:
            typeof pay?.['paymentInstructionsNote'] === 'string'
              ? pay['paymentInstructionsNote']
              : DEFAULT_SHIPPING_CONFIG.paymentInstructionsNote,
        });
      }
    } catch {
      // Keep fallback seed visible if offline or Firestore unseeded
      if (!this.loadedFromFirestore()) {
        this.categories.set(SEED_CATEGORIES);
        this.products.set(this.mapSeedToProducts());
      }
    } finally {
      this.loading.set(false);
    }
  }

  async saveCategory(category: Omit<CategoryDoc, 'id'> & { id?: string }): Promise<string> {
    const id = category.id?.trim() || this.slugifyId(category.slug || category.name.it);
    await setDoc(
      doc(this.firebase.db, 'categories', id),
      {
        slug: this.slugifyId(category.slug || category.name.it),
        name: category.name,
        description: category.description,
        parentId: category.parentId ?? null,
        sortOrder: category.sortOrder,
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );
    await this.refresh();
    return id;
  }

  async deleteCategory(id: string): Promise<void> {
    await deleteDoc(doc(this.firebase.db, 'categories', id));
    await this.refresh();
  }

  async saveProduct(product: Omit<ProductDoc, 'id' | 'fromFirestore'> & { id?: string }): Promise<string> {
    const id = product.id?.trim() || this.slugifyId(product.slug || product.name);
    const slug = this.slugifyId(product.slug || product.name);
    const cleanStock = product.isUniquePiece
      ? product.status === 'sold'
        ? 0
        : 1
      : Math.max(0, Math.round(product.stock));

    const normalizedStatus: ProductStatus =
      !product.isUniquePiece && product.status === 'unique_available' && cleanStock > 0
        ? 'available'
        : product.status;

    const cleanSpecs: Record<string, unknown> = {
      dimensions: product.specs.dimensions,
      materials: product.specs.materials,
      technique: product.specs.technique,
    };
    if (product.specs.glaze && (product.specs.glaze.it.trim() || product.specs.glaze.en.trim())) {
      cleanSpecs['glaze'] = product.specs.glaze;
    }
    if (product.specs.careNote && (product.specs.careNote.it.trim() || product.specs.careNote.en.trim())) {
      cleanSpecs['careNote'] = product.specs.careNote;
    }

    const cleanMedia = product.media.map((m) => {
      const entry: Record<string, unknown> = {
        url: m.url,
        storagePath: m.storagePath,
        filename: m.filename,
        alt: m.alt,
        title: m.title,
        isPrimary: m.isPrimary === true,
      };
      if (typeof m.width === 'number') entry['width'] = m.width;
      if (typeof m.height === 'number') entry['height'] = m.height;
      return entry;
    });

    await setDoc(
      doc(this.firebase.db, 'products', id),
      {
        slug,
        categoryId: product.categoryId,
        subcategoryId: product.subcategoryId ?? null,
        name: product.name.trim(),
        priceEur: Number(product.priceEur),
        priceShort: product.priceShort,
        priceDetail: product.priceDetail,
        status: normalizedStatus,
        isUniquePiece: product.isUniquePiece,
        stock: cleanStock,
        featured: product.featured,
        sortOrder: product.sortOrder,
        description: product.description,
        specs: cleanSpecs,
        media: cleanMedia,
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );
    await this.refresh();
    return id;
  }

  async quickToggleStatus(product: ProductDoc, nextStatus: ProductStatus): Promise<void> {
    const nextStock =
      nextStatus === 'sold' ? 0 : product.isUniquePiece ? 1 : Math.max(1, product.stock);
    await updateDoc(doc(this.firebase.db, 'products', product.id), {
      status: nextStatus,
      stock: nextStock,
      updatedAt: serverTimestamp(),
    });
    await this.refresh();
  }

  async deleteProduct(id: string): Promise<void> {
    await deleteDoc(doc(this.firebase.db, 'products', id));
    await this.refresh();
  }

  async saveShippingConfig(config: StoreShippingConfig): Promise<void> {
    await setDoc(
      doc(this.firebase.db, 'app_config', 'public'),
      {
        latestVersion: environment.appVersion,
        newsletterOptInDefault: config.newsletterOptInDefault,
        shippingConfig: {
          pickupRomaEnabled: config.pickupRomaEnabled,
          shippingItalyEur: Number(config.shippingItalyEur),
          shippingEuEur: Number(config.shippingEuEur),
          freeShippingOverEur: Number(config.freeShippingOverEur),
        },
        paymentConfig: {
          bankHolder: config.bankHolder.trim(),
          bankIban: config.bankIban.trim().toUpperCase(),
          satispayUrl: config.satispayUrl.trim(),
          paymentInstructionsNote: config.paymentInstructionsNote.trim(),
        },
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );
    this.shippingConfig.set(config);
  }

  /**
   * Idempotently seeds the initial 2 categories, 7 authentic MEA ASTRA products (converting photos
   * to WebP and uploading to Firebase Storage), and default public store config on the active DB.
   */
  async seedInitialCatalogToDbAndStorage(): Promise<{
    categoriesCount: number;
    productsCount: number;
    imagesUploaded: number;
  }> {
    if (this.seeding()) {
      throw new Error('Importazione già in corso.');
    }

    this.seeding.set(true);
    this.error.set(null);
    let imagesUploaded = 0;

    try {
      this.seedProgress.set('Creazione categorie base su Firestore...');
      for (const cat of SEED_CATEGORIES) {
        await setDoc(
          doc(this.firebase.db, 'categories', cat.id),
          {
            slug: cat.slug,
            name: cat.name,
            description: cat.description,
            parentId: null,
            sortOrder: cat.sortOrder,
            updatedAt: serverTimestamp(),
          },
          { merge: true },
        );
      }

      for (let i = 0; i < CATALOG_SEED.length; i += 1) {
        const item = CATALOG_SEED[i];
        if (!item) continue;

        this.seedProgress.set(`Ottimizzazione WebP & Storage (${i + 1}/${CATALOG_SEED.length}): ${item.name}...`);
        const webp = await this.photoStudio.convertUrlToWebpBlob(item.image, 1400, 0.88);
        const uploaded = await this.photoStudio.uploadProductWebp(webp.blob, item.slug);
        imagesUploaded += 1;

        const media: ProductMedia[] = [
          {
            url: uploaded.url,
            storagePath: uploaded.storagePath,
            filename: uploaded.filename,
            alt: item.alt,
            title: `${item.name} — MEA ASTRA Roma`,
            width: webp.width,
            height: webp.height,
            isPrimary: true,
          },
        ];

        await setDoc(
          doc(this.firebase.db, 'products', item.id),
          {
            slug: item.slug,
            categoryId: item.category,
            subcategoryId: null,
            name: item.name,
            priceEur: item.priceEur,
            priceShort: item.priceShort,
            priceDetail: item.priceDetail,
            status: 'unique_available',
            isUniquePiece: true,
            stock: 1,
            featured: i < 2,
            sortOrder: i + 1,
            description: item.description,
            specs: {
              dimensions: item.dimensions,
              materials: item.materials,
              technique: item.technique,
            },
            media,
            updatedAt: serverTimestamp(),
          },
          { merge: true },
        );
      }

      this.seedProgress.set('Salvataggio configurazione shop & versione...');
      await setDoc(
        doc(this.firebase.db, 'app_config', 'public'),
        {
          latestVersion: environment.appVersion,
          minVersion: '0.1.0',
          newsletterOptInDefault: DEFAULT_SHIPPING_CONFIG.newsletterOptInDefault,
          shippingConfig: {
            pickupRomaEnabled: DEFAULT_SHIPPING_CONFIG.pickupRomaEnabled,
            shippingItalyEur: DEFAULT_SHIPPING_CONFIG.shippingItalyEur,
            shippingEuEur: DEFAULT_SHIPPING_CONFIG.shippingEuEur,
            freeShippingOverEur: DEFAULT_SHIPPING_CONFIG.freeShippingOverEur,
          },
          updatedAt: serverTimestamp(),
        },
        { merge: true },
      );

      this.seedProgress.set('Aggiornamento catalogo live...');
      await this.refresh();
      this.seedProgress.set('Catalogo iniziale importato con successo!');

      return {
        categoriesCount: SEED_CATEGORIES.length,
        productsCount: CATALOG_SEED.length,
        imagesUploaded,
      };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Errore durante il seed del catalogo.';
      this.error.set(msg);
      throw err;
    } finally {
      this.seeding.set(false);
    }
  }

  getPrimaryImageUrl(product: ProductDoc): string {
    const primary = product.media.find((m) => m.isPrimary) ?? product.media[0];
    return primary?.url ?? 'assets/images/mea-astra-hero-ceramics.jpg';
  }

  getPrimaryAlt(product: ProductDoc): LocalizedText {
    const primary = product.media.find((m) => m.isPrimary) ?? product.media[0];
    return primary?.alt ?? { it: product.name, en: product.name };
  }

  private mapSeedToProducts(): ProductDoc[] {
    return CATALOG_SEED.map((item: CeramicCatalogItem, idx: number) => ({
      id: item.id,
      slug: item.slug,
      categoryId: item.category,
      subcategoryId: null,
      name: item.name,
      priceEur: item.priceEur,
      priceShort: item.priceShort,
      priceDetail: item.priceDetail,
      status: 'unique_available',
      isUniquePiece: true,
      stock: 1,
      featured: idx < 2,
      sortOrder: idx + 1,
      description: item.description,
      specs: {
        dimensions: item.dimensions,
        materials: item.materials,
        technique: item.technique,
      },
      media: [
        {
          url: item.image,
          storagePath: '',
          filename: `${item.slug}.jpg`,
          alt: item.alt,
          title: `${item.name} — MEA ASTRA`,
          isPrimary: true,
        },
      ],
      fromFirestore: false,
    }));
  }

  private deserializeCategory(id: string, raw: DocumentData): CategoryDoc {
    return {
      id,
      slug: typeof raw['slug'] === 'string' ? raw['slug'] : id,
      name: this.asLocalized(raw['name'], id),
      description: this.asLocalized(raw['description'], ''),
      parentId: typeof raw['parentId'] === 'string' ? raw['parentId'] : null,
      sortOrder: typeof raw['sortOrder'] === 'number' ? raw['sortOrder'] : 99,
    };
  }

  private deserializeProduct(id: string, raw: DocumentData): ProductDoc {
    const specsRaw = this.asRecord(raw['specs']) ?? {};
    const mediaRaw = Array.isArray(raw['media']) ? raw['media'] : [];
    const media: ProductMedia[] = mediaRaw
      .map((entry): ProductMedia | null => {
        const m = this.asRecord(entry);
        if (!m || typeof m['url'] !== 'string') {
          return null;
        }
        return {
          url: m['url'],
          storagePath: typeof m['storagePath'] === 'string' ? m['storagePath'] : '',
          filename: typeof m['filename'] === 'string' ? m['filename'] : `${id}.webp`,
          alt: this.asLocalized(m['alt'], typeof raw['name'] === 'string' ? raw['name'] : id),
          title: typeof m['title'] === 'string' ? m['title'] : '',
          width: typeof m['width'] === 'number' ? m['width'] : undefined,
          height: typeof m['height'] === 'number' ? m['height'] : undefined,
          isPrimary: m['isPrimary'] === true,
        };
      })
      .filter((m): m is ProductMedia => m !== null);

    const statusVal = raw['status'];
    const status: ProductStatus =
      statusVal === 'available' ||
      statusVal === 'unique_available' ||
      statusVal === 'sold' ||
      statusVal === 'made_to_order'
        ? statusVal
        : 'unique_available';

    const priceEur = typeof raw['priceEur'] === 'number' ? raw['priceEur'] : 0;

    return {
      id,
      slug: typeof raw['slug'] === 'string' ? raw['slug'] : id,
      categoryId: typeof raw['categoryId'] === 'string' ? raw['categoryId'] : 'domestic',
      subcategoryId: typeof raw['subcategoryId'] === 'string' ? raw['subcategoryId'] : null,
      name: typeof raw['name'] === 'string' ? raw['name'] : id,
      priceEur,
      priceShort: this.asLocalized(raw['priceShort'], `${priceEur} €`),
      priceDetail: this.asLocalized(raw['priceDetail'], `${priceEur} €`),
      status,
      isUniquePiece: raw['isUniquePiece'] !== false,
      stock: typeof raw['stock'] === 'number' ? raw['stock'] : status === 'sold' ? 0 : 1,
      featured: raw['featured'] === true,
      sortOrder: typeof raw['sortOrder'] === 'number' ? raw['sortOrder'] : 99,
      description: this.asLocalized(raw['description'], ''),
      specs: {
        dimensions: this.asLocalized(specsRaw['dimensions'], '—'),
        materials: this.asLocalized(specsRaw['materials'], '—'),
        glaze: specsRaw['glaze'] ? this.asLocalized(specsRaw['glaze'], '') : undefined,
        technique: this.asLocalized(specsRaw['technique'], '—'),
        careNote: specsRaw['careNote'] ? this.asLocalized(specsRaw['careNote'], '') : undefined,
      },
      media,
      fromFirestore: true,
    };
  }

  private asRecord(val: unknown): Record<string, unknown> | null {
    return typeof val === 'object' && val !== null && !Array.isArray(val)
      ? (val as Record<string, unknown>)
      : null;
  }

  private asLocalized(val: unknown, fallback: string): LocalizedText {
    const rec = this.asRecord(val);
    const it = typeof rec?.['it'] === 'string' ? rec['it'] : fallback;
    const en = typeof rec?.['en'] === 'string' ? rec['en'] : it;
    return { it, en };
  }

  private slugifyId(raw: string): string {
    return raw
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || `item-${Date.now()}`;
  }
}
