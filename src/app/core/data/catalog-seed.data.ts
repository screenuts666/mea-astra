import { LocalizedText } from '../i18n/translations';

export type CeramicCategory = 'domestic' | 'sculpture';
export type CeramicAvailability = 'available' | 'unique' | 'sold';

export interface CeramicCatalogItem {
  readonly id: string;
  readonly slug: string;
  readonly category: CeramicCategory;
  readonly name: string;
  readonly priceEur: number;
  readonly priceShort: LocalizedText;
  readonly priceDetail: LocalizedText;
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
    priceShort: { it: '35 €', en: '35 €' },
    priceDetail: { it: '35 €', en: '35 €' },
    availability: 'unique',
    image: 'assets/images/products/angel-thorns-mug.jpg',
    alt: {
      it: 'Angel Thorns Mug — tazza scultorea in ceramica smaltata bianca fatta a mano da MEA ASTRA',
      en: 'Angel Thorns Mug — handmade white glazed sculptural ceramic mug by MEA ASTRA',
    },
    description: {
      it: 'Unisce un’eleganza eterea a un tocco di provocazione scultorea. Realizzata in ceramica smaltata con finitura bianco crema morbida e lattiginosa e due spine affilate al posto del manico tradizionale.',
      en: 'Ethereal elegance meets sculptural provocation. Finished in a soft milky cream glaze with two sharp thorns replacing the traditional handle.',
    },
    dimensions: { it: '10 cm altezza · 8 cm larghezza', en: '10 cm height · 8 cm width' },
    materials: { it: 'Terracotta e smalto bianco', en: 'Terracotta and white glaze' },
    technique: { it: 'Lavorazione tornio e modellazione manuale', en: 'Wheel-throwing and hand-building' },
  },
  {
    id: 'im-thorn-espresso-cup',
    slug: 'thornespresso-mug',
    category: 'domestic',
    name: "I'm Thorn Espresso Cup",
    priceEur: 50,
    priceShort: { it: '50 € · set 2 pz', en: '50 € · set of 2' },
    priceDetail: { it: '50 € (set due pezzi)', en: '50 € (set of two)' },
    availability: 'unique',
    image: 'assets/images/products/im-thorn-espresso-cup.jpg',
    alt: {
      it: "I'm Thorn Espresso Cup — set due tazzine da caffè in ceramica nera lucida MEA ASTRA",
      en: "I'm Thorn Espresso Cup — set of two glossy black handmade ceramic espresso cups by MEA ASTRA",
    },
    description: {
      it: 'Scure, lucide e affilate per scelta: una ribellione silenziosa contro l’ordinario. Scolpite con spine e rivestite da smalto nero profondo effetto specchio, trasformano il caffè in un rito tattile e audace.',
      en: 'Dark, glossy and sharp by design: a quiet rebellion against the ordinary. Sculpted with thorns and finished in mirror-deep black glaze.',
    },
    dimensions: { it: '5 cm diametro', en: '5 cm diameter' },
    materials: { it: 'Terracotta e smalto nero lucido', en: 'Terracotta and glossy black glaze' },
    technique: { it: 'Lavorazione manuale', en: 'Hand-building' },
  },
  {
    id: 'nocturne-bloom-cups',
    slug: 'nocturne-bloom-cups',
    category: 'domestic',
    name: 'Nocturne — Bloom Cups',
    priceEur: 50,
    priceShort: { it: '50 € · set 2 pz', en: '50 € · set of 2' },
    priceDetail: { it: '50 € (set due pezzi)', en: '50 € (set of two)' },
    availability: 'unique',
    image: 'assets/images/products/nocturne-bloom-cups.jpg',
    alt: {
      it: 'Nocturne Bloom Cups — set due tazze nere incise a mano MEA ASTRA Roma',
      en: 'Nocturne Bloom Cups — set of two hand-carved black ceramic cups by MEA ASTRA Rome',
    },
    description: {
      it: 'Celebra una bellezza discreta. Forme simili a petali incise a mano sulla superficie nera profonda, ispirata alla laccatura giapponese e alla ceramica minimalista.',
      en: 'A celebration of understated beauty. Petal-like shapes hand-carved into a silky deep black surface inspired by Japanese lacquerware.',
    },
    dimensions: { it: '8 cm diametro', en: '8 cm diameter' },
    materials: {
      it: 'Terracotta, engobbio nero lucido e cristallina',
      en: 'Terracotta, glossy black engobe and clear glaze',
    },
    technique: {
      it: 'Lavorazione tornio ed incisione a mano',
      en: 'Wheel-throwing and hand carving',
    },
  },
  {
    id: 'white-dove-bowl',
    slug: 'whitedovebowl',
    category: 'domestic',
    name: 'White Dove Bowl',
    priceEur: 20,
    priceShort: { it: 'da 20 €', en: 'from 20 €' },
    priceDetail: { it: '20 € Small · 35 € Medium', en: '20 € Small · 35 € Medium' },
    availability: 'unique',
    image: 'assets/images/products/white-dove-bowl.jpg',
    alt: {
      it: 'White Dove Bowl — ciotola in ceramica bianca artigianale MEA ASTRA',
      en: 'White Dove Bowl — handmade white ceramic bowl by MEA ASTRA',
    },
    description: {
      it: 'Morbida nelle forme e dall’espressività discreta, la ciotola White Dove è realizzata a mano e rifinita con un delicato smalto bianco dalla texture irregolare.',
      en: 'Soft in silhouette and quietly expressive, the White Dove bowl is handmade and finished with a delicate textured white glaze.',
    },
    dimensions: {
      it: '12 cm (Small) · 18 cm (Medium)',
      en: '12 cm (Small) · 18 cm (Medium)',
    },
    materials: { it: 'Terracotta e smalto bianco', en: 'Terracotta and white glaze' },
    technique: { it: 'Lavorazione manuale pizzicato', en: 'Hand-pinched ceramic work' },
  },
  {
    id: 'white-dove-plate',
    slug: 'whitedoveplate',
    category: 'domestic',
    name: 'White Dove Plate',
    priceEur: 20,
    priceShort: { it: 'da 20 €', en: 'from 20 €' },
    priceDetail: { it: '20 € Small · 35 € Medium', en: '20 € Small · 35 € Medium' },
    availability: 'unique',
    image: 'assets/images/products/white-dove-plate.jpg',
    alt: {
      it: 'White Dove Plate — piatto decorativo e d’uso in ceramica bianca MEA ASTRA',
      en: 'White Dove Plate — handcrafted white ceramic plate by MEA ASTRA',
    },
    description: {
      it: 'Morbido nelle forme e dall’espressività discreta, il piatto White Dove è realizzato a mano con un delicato smalto bianco dalla texture irregolare.',
      en: 'Soft in silhouette and quietly expressive, the White Dove plate is handmade with a delicate textured white glaze.',
    },
    dimensions: {
      it: '18 cm (Small) · 26 cm (Medium)',
      en: '18 cm (Small) · 26 cm (Medium)',
    },
    materials: { it: 'Terracotta e smalto bianco', en: 'Terracotta and white glaze' },
    technique: { it: 'Lavorazione manuale pizzicato', en: 'Hand-pinched ceramic work' },
  },
  {
    id: 'ti-voglio-lontano',
    slug: 'ti-voglio-lontano',
    category: 'sculpture',
    name: 'Ti voglio lontano',
    priceEur: 400,
    priceShort: { it: '400 €', en: '400 €' },
    priceDetail: { it: '400 €', en: '400 €' },
    availability: 'unique',
    image: 'assets/images/products/ti-voglio-lontano.jpg',
    alt: {
      it: 'Ti voglio lontano — scultura in ceramica contemporanea di Barbara Muratori MEA ASTRA',
      en: 'Ti voglio lontano — contemporary ceramic sculpture by Barbara Muratori MEA ASTRA',
    },
    description: {
      it: 'Stringimi, prendimi, amami da lontano. Quest’opera incarna il conflitto interiore tra desiderio e dolore: le spine non sono un’arma, ma uno strumento per creare la giusta distanza.',
      en: 'Embodying the inner tension between desire and pain: the thorns are not a weapon, but a boundary protecting from what is most desired.',
    },
    dimensions: { it: '30 × 40 cm', en: '30 × 40 cm' },
    materials: { it: 'Ceramica smaltata', en: 'Glazed ceramic' },
    technique: { it: 'Modellazione manuale', en: 'Hand-building' },
  },
  {
    id: 'un-posto-sicuro',
    slug: 'un-posto-sicuro',
    category: 'sculpture',
    name: 'Un posto sicuro',
    priceEur: 450,
    priceShort: { it: '450 €', en: '450 €' },
    priceDetail: { it: '450 €', en: '450 €' },
    availability: 'unique',
    image: 'assets/images/products/un-posto-sicuro.jpg',
    alt: {
      it: 'Un posto sicuro — scultura in ceramica artistica MEA ASTRA Roma',
      en: 'Un posto sicuro — artistic ceramic sculpture by MEA ASTRA Rome',
    },
    description: {
      it: 'Trattengo tutto, i sogni, le paure, i segreti. Racconta il bisogno di proteggere una parte intima di noi e custodisce i biglietti scritti dai visitatori della mostra “Sacra la mia spina”.',
      en: 'Holding dreams, fears, and secrets inside an armor of protective thorns, preserving handwritten notes from visitors of the exhibition “Sacra la mia spina”.',
    },
    dimensions: { it: '35 × 35 cm', en: '35 × 35 cm' },
    materials: { it: 'Ceramica smaltata', en: 'Glazed ceramic' },
    technique: { it: 'Modellazione manuale', en: 'Hand-building' },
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
