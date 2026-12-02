import { LocalizedText } from '../i18n/translations';

export type CeramicCategory = 'domestic' | 'sculpture';
export type CeramicAvailability = 'available' | 'unique' | 'sold';

export interface CeramicCatalogItem {
  readonly id: string;
  readonly slug: string;
  readonly category: CeramicCategory;
  readonly name: string;
  readonly priceEur: number | null;
  readonly availability: CeramicAvailability;
  readonly image: string;
  readonly alt: LocalizedText;
  readonly description: LocalizedText;
  readonly dimensions: LocalizedText;
  readonly materials: LocalizedText;
  readonly technique: LocalizedText;
}

export interface CourseSeedItem {
  readonly id: string;
  readonly slug: string;
  readonly badge: LocalizedText;
  readonly title: LocalizedText;
  readonly duration: LocalizedText;
  readonly priceEur: number;
  readonly lessonsCount: number;
  readonly hasAperitivo: boolean;
  readonly description: LocalizedText;
}

export const CATALOG_SEED: readonly CeramicCatalogItem[] = [
  {
    id: 'angel-thorns-mug',
    slug: 'angelthornsmug',
    category: 'domestic',
    name: 'Angel Thorns Mug',
    priceEur: 35,
    availability: 'unique',
    image: 'assets/images/feeling-thorn-collection.jpg',
    alt: {
      it: 'Angel Thorns Mug — tazza scultorea in ceramica smaltata bianca fatta a mano da MEA ASTRA',
      en: 'Angel Thorns Mug — handmade white glazed sculptural ceramic mug by MEA ASTRA',
    },
    description: {
      it: 'Unisce un’eleganza eterea a un tocco di provocazione scultorea. Finitura bianco crema morbida e lattiginosa con due spine affilate al posto del manico tradizionale: un gesto quotidiano trasformato in opera d’arte.',
      en: 'Ethereal elegance meets sculptural provocation. Finished in a soft milky cream glaze with two sharp thorns replacing the traditional handle.',
    },
    dimensions: { it: '10 cm altezza · 8 cm larghezza', en: '10 cm height · 8 cm width' },
    materials: { it: 'Terracotta e smalto bianco crema', en: 'Terracotta and cream white glaze' },
    technique: { it: 'Lavorazione al tornio e modellazione manuale', en: 'Wheel-throwing and hand-building' },
  },
  {
    id: 'im-thorn-espresso-cup',
    slug: 'thornespresso-mug',
    category: 'domestic',
    name: "I'm Thorn Espresso Cup",
    priceEur: null,
    availability: 'unique',
    image: 'assets/images/oggetti-domestici-ceramica.jpg',
    alt: {
      it: "I'm Thorn Espresso Cup — tazzina da caffè in ceramica artigianale MEA ASTRA",
      en: "I'm Thorn Espresso Cup — handmade artisanal ceramic espresso cup by MEA ASTRA",
    },
    description: {
      it: 'Piccola architettura domestica per il rito del caffè. Proporzioni compatte, superfici tattili e dettagli spinati modellati a mano uno ad uno.',
      en: 'A compact domestic sculpture for the coffee ritual. Tactile surfaces and hand-built thorn details shaped one by one.',
    },
    dimensions: { it: '6,5 cm altezza · 6 cm diametro', en: '6.5 cm height · 6 cm diameter' },
    materials: { it: 'Terracotta e smalti sperimentali', en: 'Terracotta and experimental glazes' },
    technique: { it: 'Lavorazione al tornio e modellazione manuale', en: 'Wheel-throwing and hand-building' },
  },
  {
    id: 'nocturne-bloom-cups',
    slug: 'nocturne-bloom-cups',
    category: 'domestic',
    name: 'Nocturne — Bloom Cups',
    priceEur: null,
    availability: 'unique',
    image: 'assets/images/mea-astra-hero-ceramics.jpg',
    alt: {
      it: 'Nocturne Bloom Cups — coppia di tazze in ceramica artistica MEA ASTRA Roma',
      en: 'Nocturne Bloom Cups — artistic ceramic cups by MEA ASTRA Rome',
    },
    description: {
      it: 'Dialogo tra ombra e fioritura organica. Superfici profonde pensate per accompagnare la tavola e i gesti lenti della sera.',
      en: 'A dialogue between shadow and organic bloom. Deep surfaces designed to accompany slow evening rituals.',
    },
    dimensions: { it: '8,5 cm altezza · 7,5 cm larghezza', en: '8.5 cm height · 7.5 cm width' },
    materials: { it: 'Argilla refrattaria e smalto opaco', en: 'Stoneware clay and matte glaze' },
    technique: { it: 'Modellazione manuale e smaltatura artigianale', en: 'Hand-building and artisanal glazing' },
  },
  {
    id: 'white-dove-bowl',
    slug: 'whitedovebowl',
    category: 'domestic',
    name: 'White Dove Bowl',
    priceEur: null,
    availability: 'unique',
    image: 'assets/images/oggetti-domestici-ceramica.jpg',
    alt: {
      it: 'White Dove Bowl — ciotola in ceramica bianca artigianale MEA ASTRA',
      en: 'White Dove Bowl — handmade white ceramic bowl by MEA ASTRA',
    },
    description: {
      it: 'Ciotola dalle linee leggere e irregolari, pensata per portare equilibrio e materia viva al centro della tavola contemporanea.',
      en: 'An airy bowl with organic irregularities, bringing balance and living matter to the contemporary table.',
    },
    dimensions: { it: '9 cm altezza · 16 cm diametro', en: '9 cm height · 16 cm diameter' },
    materials: { it: 'Terracotta bianca e smalto lucido morbido', en: 'White terracotta and soft gloss glaze' },
    technique: { it: 'Lavorazione al tornio con rifinitura manuale', en: 'Wheel-thrown with hand-finished rim' },
  },
  {
    id: 'white-dove-plate',
    slug: 'whitedoveplate',
    category: 'domestic',
    name: 'White Dove Plate',
    priceEur: null,
    availability: 'unique',
    image: 'assets/images/mea-astra-hero-ceramics.jpg',
    alt: {
      it: 'White Dove Plate — piatto decorativo e d’uso in ceramica MEA ASTRA',
      en: 'White Dove Plate — handcrafted ceramic plate by MEA ASTRA',
    },
    description: {
      it: 'Piatto scultoreo per uso quotidiano o da esposizione. La leggerezza del bianco incontra la traccia autentica della mano.',
      en: 'Sculptural plate for daily use or display, where luminous white glaze preserves the authentic trace of the hand.',
    },
    dimensions: { it: '24 cm diametro', en: '24 cm diameter' },
    materials: { it: 'Terracotta e smalto bianco avorio', en: 'Terracotta and ivory white glaze' },
    technique: { it: 'Lastra e modellazione manuale', en: 'Slab-built and hand-shaped' },
  },
  {
    id: 'ti-voglio-lontano',
    slug: 'ti-voglio-lontano',
    category: 'sculpture',
    name: 'Ti voglio lontano',
    priceEur: null,
    availability: 'unique',
    image: 'assets/images/sculture-ceramica-roma.jpg',
    alt: {
      it: 'Ti voglio lontano — scultura in ceramica contemporanea di Barbara Muratori MEA ASTRA',
      en: 'Ti voglio lontano — contemporary ceramic sculpture by Barbara Muratori MEA ASTRA',
    },
    description: {
      it: 'Opera scultorea contemplativa che esplora distanza, confine e protezione attraverso volumi tesi e superfici materiche.',
      en: 'Contemplative sculptural work exploring distance, boundary, and protection through taut volumes and raw texture.',
    },
    dimensions: { it: 'Pezzo unico da esposizione', en: 'One-of-a-kind exhibition piece' },
    materials: { it: 'Argilla scultorea e smalti naturali', en: 'Sculptural clay and natural glazes' },
    technique: { it: 'Modellazione scultorea manuale', en: 'Manual sculptural building' },
  },
  {
    id: 'un-posto-sicuro',
    slug: 'un-posto-sicuro',
    category: 'sculpture',
    name: 'Un posto sicuro',
    priceEur: null,
    availability: 'unique',
    image: 'assets/images/barbara-muratori-atelier.jpg',
    alt: {
      it: 'Un posto sicuro — scultura in ceramica artistica MEA ASTRA Roma',
      en: 'Un posto sicuro — artistic ceramic sculpture by MEA ASTRA Rome',
    },
    description: {
      it: 'Presenza intima e raccolta, nata per abitare spazi autentici come rifugio visivo ed emotivo.',
      en: 'An intimate, enveloping presence created to inhabit authentic spaces as a visual and emotional refuge.',
    },
    dimensions: { it: 'Pezzo unico da esposizione', en: 'One-of-a-kind exhibition piece' },
    materials: { it: 'Terracotta e finitura materica', en: 'Terracotta and textured finish' },
    technique: { it: 'Modellazione manuale a colombino', en: 'Hand-coiled ceramic sculpture' },
  },
];

export const COURSES_SEED: readonly CourseSeedItem[] = [
  {
    id: 'lezione-singola',
    slug: 'lezione-singola',
    badge: { it: 'PER INIZIARE', en: 'BEGINNERS' },
    title: { it: 'Lezione singola', en: 'Single session' },
    duration: { it: '2 ore · Roma', en: '2 hours · Rome' },
    priceEur: 45,
    lessonsCount: 1,
    hasAperitivo: false,
    description: {
      it: 'Un primo approccio alla ceramica per sperimentare la modellazione manuale e realizzare un pezzo unico, senza bisogno di esperienza. Materiali inclusi.',
      en: 'A welcoming first step into ceramics to explore hand-building and shape your own unique piece, no experience required. Materials included.',
    },
  },
  {
    id: 'pacchetto-4-lezioni',
    slug: 'pacchetto-4-lezioni',
    badge: { it: 'CONVENIENZA', en: 'BEST VALUE' },
    title: { it: 'Pacchetto 4 lezioni', en: '4-Session Pack' },
    duration: { it: '4 × 2 ore · Roma', en: '4 × 2 hours · Rome' },
    priceEur: 120,
    lessonsCount: 4,
    hasAperitivo: false,
    description: {
      it: 'Un percorso continuativo per approfondire le tecniche di base di modellazione e decorazione, prendere confidenza con la materia e sviluppare il tuo ritmo creativo.',
      en: 'A continuous path to deepen hand-building and glazing techniques, gain confidence with clay, and find your creative rhythm.',
    },
  },
  {
    id: 'lezione-coppia-aperitivo',
    slug: 'lezione-coppia',
    badge: { it: 'IDEALE COME REGALO', en: 'IDEAL GIFT' },
    title: { it: 'Lezione di coppia con aperitivo', en: 'Couple workshop with aperitivo' },
    duration: { it: '3 ore · Roma', en: '3 hours · Rome' },
    priceEur: 90,
    lessonsCount: 1,
    hasAperitivo: true,
    description: {
      it: 'Un momento da condividere: modellate insieme, rilassatevi e godetevi un aperitivo mentre create con le mani. Materiali e cotture inclusi.',
      en: 'A shared experience: sculpt together, unwind, and enjoy an aperitivo while creating with your hands. Materials and kiln firings included.',
    },
  },
];
