export type AppLang = 'it' | 'en';

export interface LocalizedText {
  readonly it: string;
  readonly en: string;
}

export const TRANSLATIONS = {
  nav: {
    archive: { it: 'Archivio', en: 'Archive' },
    courses: { it: 'Corsi', en: 'Courses' },
    about: { it: 'Chi sono', en: 'About' },
    mission: { it: 'Missione', en: 'Mission' },
    privacy: { it: 'Privacy Policy', en: 'Privacy Policy' },
    backoffice: { it: 'Backoffice', en: 'Backoffice' },
    openMenu: { it: 'Apri menu', en: 'Open menu' },
    closeMenu: { it: 'Chiudi menu', en: 'Close menu' },
  },
  home: {
    eyebrow: { it: 'ROMA · STUDIO DI CERAMICA', en: 'ROME · CERAMIC STUDIO' },
    heroTitle: { it: 'Extraordinary everyday objects', en: 'Extraordinary everyday objects' },
    heroSubtitle: {
      it: 'Designing for lived-in homes: ceramiche scultoree e artigianali per spazi autentici.',
      en: 'Designing for lived-in homes: sculptural, handcrafted ceramics for authentic spaces.',
    },
    heroBody: {
      it: 'Vivi una casa straordinariamente unica, tutti i giorni. Acquista ceramiche artigianali fatte a mano a Roma.',
      en: 'Experience an extraordinarily unique home, every day. Shop handmade sculptural ceramics crafted in Rome.',
    },
    ctaArchive: { it: "Visita l'archivio", en: 'Explore the archive' },
    ctaCourses: { it: 'Scopri i corsi', en: 'Discover courses' },
    featuredEyebrow: { it: 'COLLEZIONE IN EVIDENZA', en: 'FEATURED COLLECTION' },
    featuredTitle: { it: 'Feeling thorn?', en: 'Feeling thorn?' },
    featuredBody: {
      it: 'Forme organiche dove la delicatezza della terracotta smaltata incontra spine scultoree. Oggetti d’uso quotidiano che diventano piccole presenze simboliche.',
      en: 'Organic silhouettes where glazed terracotta meets sculptural thorns. Everyday objects transformed into intimate symbolic presences.',
    },
    coursesEyebrow: { it: 'TORPIGNATTARA · VIA GIUSEPPE CEI 23', en: 'TORPIGNATTARA · VIA GIUSEPPE CEI 23' },
    coursesTitle: { it: 'Dai forma alla casa con le tue mani.', en: 'Shape your home with your own hands.' },
    coursesSubtitle: {
      it: 'Scopri i nostri corsi di ceramica su Roma. Nessuna esperienza richiesta: materiali inclusi, ambiente rilassato e inclusivo.',
      en: 'Discover our pottery workshops in Rome. No experience needed: all materials included in a relaxed, inclusive studio.',
    },
    inclusiveBanner: {
      it: 'Questo è uno spazio sicuro e inclusivo. Tutte le persone sono benvenute, senza discriminazioni di alcun tipo.',
      en: 'This is a safe and inclusive space. Everyone is welcome, without discrimination of any kind.',
    },
  },
  archive: {
    eyebrow: { it: 'ARCHIVIO CERAMICHE ARTIGIANALI', en: 'HANDCRAFTED CERAMICS ARCHIVE' },
    title: { it: 'Archivio', en: 'Archive' },
    subtitle: {
      it: 'Oggetti domestici funzionali e sculture contemplative, realizzati a mano tra tornio e modellazione manuale.',
      en: 'Functional domestic objects and contemplative sculptures, handmade through wheel-throwing and hand-building.',
    },
    filterAll: { it: 'Tutti i pezzi', en: 'All pieces' },
    filterDomestic: { it: 'Oggetti domestici', en: 'Domestic objects' },
    filterSculptures: { it: 'Sculture', en: 'Sculptures' },
    domesticDesc: {
      it: 'Oggetti funzionali realizzati a mano, dove uso quotidiano e ricerca formale convivono con equilibrio e attenzione al dettaglio.',
      en: 'Handmade functional objects where daily rituals meet sculptural research and attention to detail.',
    },
    sculptureDesc: {
      it: 'Forme scultoree in ceramica che raccontano storie interiori. Pezzi unici o piccole serie tra arte e design.',
      en: 'Sculptural ceramic forms telling inner stories. One-of-a-kind works or small series between art and design.',
    },
    statusAvailable: { it: 'Disponibile', en: 'Available' },
    statusUnique: { it: 'Pezzo unico', en: 'One of a kind' },
    statusSold: { it: 'Venduto · Archivio', en: 'Sold · Archive' },
    specsDimensions: { it: 'Dimensioni', en: 'Dimensions' },
    specsMaterials: { it: 'Materiali', en: 'Materials' },
    specsTechnique: { it: 'Tecnica', en: 'Technique' },
    priceLabel: { it: 'Prezzo', en: 'Price' },
    priceOnRequest: { it: 'Su richiesta', en: 'On request' },
    inquireBtn: { it: 'Richiedi questo oggetto', en: 'Inquire about this piece' },
    whatsappCta: { it: 'Scrivici su WhatsApp', en: 'Message on WhatsApp' },
    emailCta: { it: 'Invia email', en: 'Send email' },
    closeDetail: { it: 'Chiudi scheda', en: 'Close details' },
    m2Note: {
      it: 'In Milestone 2 sarà attivo il carrello diretto “Richiesta d’ordine” con ritiro in studio o spedizione.',
      en: 'Direct “Order Request” cart with studio pickup or shipping will launch in Milestone 2.',
    },
  },
  courses: {
    eyebrow: { it: 'CORSI DI CERAMICA A ROMA', en: 'POTTERY WORKSHOPS IN ROME' },
    title: { it: 'Rendi il mondo unico con le tue mani', en: 'Make the world unique with your hands' },
    subtitle: {
      it: 'Presso lo studio in Via Giuseppe Cei 23, zona Torpignattara — Roma. Tutti i materiali e le cotture sono inclusi.',
      en: 'At our studio in Via Giuseppe Cei 23, Torpignattara — Rome. All clay, glazes, and kiln firings are included.',
    },
    materialsIncluded: { it: 'Materiali e cotture inclusi', en: 'Materials & firings included' },
    bookNow: { it: 'Richiedi prenotazione', en: 'Request booking' },
    bookWhatsapp: { it: 'Prenota via WhatsApp', en: 'Book via WhatsApp' },
    bookEmail: { it: 'Richiedi via Email', en: 'Inquire via Email' },
    allergyNote: {
      it: 'L’aperitivo è servito durante la lezione: in caso di allergie o intolleranze segnalalo al momento della richiesta.',
      en: 'Aperitivo is served during the session: please let us know of any allergies or intolerances when booking.',
    },
    stepsTitle: { it: 'Creare con le mani', en: 'Creating with your hands' },
    step1Title: { it: '01 · Conoscere il materiale', en: '01 · Meet the clay' },
    step1Body: {
      it: 'Un primo approccio tattile con la terracotta e le tecniche di modellazione manuale.',
      en: 'A tactile introduction to terracotta and hand-building techniques.',
    },
    step2Title: { it: '02 · Progettare un oggetto unico', en: '02 · Shape a unique piece' },
    step2Body: {
      it: 'Dai forma a un manufatto personale seguendo il tuo tempo e la tua sensibilità.',
      en: 'Shape a personal piece following your own rhythm and sensibility.',
    },
    step3Title: { it: '03 · Decorare e cuocere', en: '03 · Glaze & kiln firing' },
    step3Body: {
      it: 'Rifinitura, smaltatura e doppia cottura in forno fino al ritiro del tuo pezzo finito.',
      en: 'Finishing, glazing, and double kiln firing until your finished piece is ready for pickup.',
    },
    m3CalendarNote: {
      it: 'Il calendario interattivo con slot live in tempo reale e stato “Pronto per il ritiro” sarà attivo in Milestone 3.',
      en: 'Interactive live slot calendar and “Ready for pickup” piece tracking will launch in Milestone 3.',
    },
  },
  about: {
    eyebrow: { it: 'LO STUDIO & L’ARTISTA', en: 'THE STUDIO & ARTIST' },
    title: { it: 'Chi sono', en: 'About' },
    headline: { it: 'Extraordinary everyday objects.', en: 'Extraordinary everyday objects.' },
    p1: {
      it: 'Ogni pezzo nasce da un paesaggio interiore: forme scultoree, simboliche, realizzate con cura per creare una connessione con le nostre emozioni più profonde. Il lavoro di Mea Astra si muove all’intersezione tra design e arte visiva, dove l’eleganza incontra l’inaspettato e la materia diventa racconto.',
      en: 'Each piece is born from an inner landscape: sculptural, symbolic forms crafted with care to connect with our deepest emotions. Mea Astra works at the intersection of design and visual art, where elegance meets the unexpected.',
    },
    p2: {
      it: 'Attraverso la ceramica, Mea Astra trasforma l’ordinario in un contenitore di senso, dando forma a oggetti d’uso che riflettono l’unicità dei mondi interiori che ciascuno porta con sé. MEA ASTRA è uno studio di ceramica artistica fondato da Barbara Muratori a Roma nel 2024.',
      en: 'Through ceramics, Mea Astra turns the ordinary into a vessel of meaning, shaping everyday objects that echo our inner worlds. MEA ASTRA is an artistic ceramic studio founded by Barbara Muratori in Rome in 2024.',
    },
    role: { it: 'Artista e designer · Fondatrice', en: 'Artist & designer · Founder' },
    bio: {
      it: 'Barbara si è formata all’ISIA di Roma in Design del Prodotto e Servizi, percorso che le ha permesso di studiare a fondo il rapporto tra arte e design. Il suo lavoro unisce ricerca formale, sensibilità scultorea e visione narrativa.',
      en: 'Barbara trained at ISIA Rome in Product and Service Design, exploring the dialogue between art and design. Her practice blends formal research, sculptural sensibility, and narrative vision.',
    },
  },
  mission: {
    eyebrow: { it: 'MANIFESTO MEA ASTRA', en: 'MEA ASTRA MANIFESTO' },
    title: { it: 'Lived-in homes: ceramiche scultoree e artigianali per la casa', en: 'Lived-in homes: sculptural handcrafted ceramics' },
    intro: {
      it: 'Con le sue linee scultoree, ogni pezzo di ceramica artigianale è progettato per durare e rendere straordinario anche l’uso quotidiano. La nostra missione è trasformare la casa in un luogo unico, dove gli oggetti raccontano storie.',
      en: 'With sculptural silhouettes, every handcrafted ceramic piece is designed to endure and elevate daily rituals. Our mission is to turn the home into a unique space where objects tell stories.',
    },
    block1Title: { it: 'Rendere la casa un luogo unico', en: 'Making home a unique place' },
    block1Body: {
      it: 'Ogni creazione è un mezzo per condividere emozioni: tazze, piatti, ciotole e sculture progettate per case vissute, autentiche e personali.',
      en: 'Each creation is a medium to share emotion: mugs, plates, bowls, and sculptures designed for lived-in, authentic homes.',
    },
    block2Title: { it: 'Cosa le rende diverse', en: 'What makes them different' },
    block2Items: {
      it: 'Forme studiate e funzionali · Smalti frutto di sperimentazione · Imperfezioni che diventano linguaggio. Il design artigianale punta alla coerenza, non alla perfezione.',
      en: 'Thoughtful functional forms · Experimental glazes · Imperfections turned into language. Craft design values coherence over industrial perfection.',
    },
    block3Title: { it: 'Una scelta consapevole: meno, ma meglio', en: 'A conscious choice: less, but better' },
    block3Body: {
      it: 'Scegliere ceramiche artigianali di design significa scegliere oggetti con senso, storia e presenza. Rifiutare la velocità non è solo una scelta estetica: è una presa di posizione.',
      en: 'Choosing handcrafted design ceramics means choosing objects with meaning, story, and presence. Rejecting speed is not merely aesthetic—it is a stance.',
    },
  },
  newsletter: {
    eyebrow: { it: 'MAILING LIST DI STUDIO', en: 'STUDIO MAILING LIST' },
    title: {
      it: 'Nuove cotture, pezzi unici e date dei corsi prima di tutti.',
      en: 'New kiln openings, one-of-a-kind drops, and workshop dates first.',
    },
    subtitle: {
      it: 'Niente spam: solo aggiornamenti lenti dallo studio di Roma e promozioni stagionali.',
      en: 'No spam: only thoughtful updates from the Rome studio and seasonal releases.',
    },
    emailPlaceholder: { it: 'La tua email *', en: 'Your email *' },
    namePlaceholder: { it: 'Nome (opzionale)', en: 'Name (optional)' },
    submit: { it: 'Iscriviti', en: 'Subscribe' },
    submitting: { it: 'Invio...', en: 'Sending...' },
    consentNote: {
      it: 'Iscrivendoti accetti l’Informativa sulla Privacy. Potrai disiscriverti con 1 click in ogni momento.',
      en: 'By subscribing you accept our Privacy Policy. You can unsubscribe with 1 click at any time.',
    },
    successMsg: {
      it: 'Grazie! Sei nella mailing list di MEA ASTRA.',
      en: 'Thank you! You are subscribed to the MEA ASTRA mailing list.',
    },
    invalidEmail: {
      it: 'Inserisci un indirizzo email valido.',
      en: 'Please enter a valid email address.',
    },
    errorGeneric: {
      it: 'Impossibile completare l’iscrizione al momento. Riprova tra poco o scrivici via email.',
      en: 'Unable to complete subscription right now. Please try again shortly or email us.',
    },
  },
  update: {
    available: {
      it: 'È disponibile una nuova versione dell’app MEA ASTRA',
      en: 'A new version of MEA ASTRA is available',
    },
    forced: {
      it: 'Aggiornamento consigliato per caricare le ultime novità',
      en: 'Update recommended to load the latest release',
    },
    button: { it: 'Aggiorna ora', en: 'Update now' },
  },
  admin: {
    loginTitle: { it: 'Accesso Backoffice MEA ASTRA', en: 'MEA ASTRA Backoffice Login' },
    loginSubtitle: {
      it: 'Area riservata alla titolare e al team tecnico autorizzato tramite Google Auth.',
      en: 'Restricted area for the studio owner and authorized staff via Google Auth.',
    },
    signInGoogle: { it: 'Accedi con Google', en: 'Sign in with Google' },
    backToSite: { it: 'Torna al sito pubblico', en: 'Back to public site' },
    unauthorizedError: {
      it: 'Questo account Google non è autorizzato ad accedere al Backoffice MEA ASTRA.',
      en: 'This Google account is not authorized to access the MEA ASTRA Backoffice.',
    },
    popupClosed: { it: 'Accesso annullato.', en: 'Sign-in cancelled.' },
    providerDisabled: {
      it: 'Provider Google Auth non ancora attivato nella console Firebase del progetto.',
      en: 'Google Auth provider is not enabled yet in the Firebase Console.',
    },
    loginFailed: {
      it: 'Errore durante l’autenticazione. Riprova.',
      en: 'Authentication error. Please try again.',
    },
    dashboard: { it: 'Panoramica', en: 'Dashboard' },
    system: { it: 'Sistema & Versioni', en: 'System & Versions' },
    logout: { it: 'Esci', en: 'Sign out' },
    checkUpdates: { it: 'Verifica Aggiornamenti', en: 'Check for Updates' },
    forceRefresh: { it: 'Forza Refresh Cache', en: 'Force Cache Refresh' },
  },
} as const;
