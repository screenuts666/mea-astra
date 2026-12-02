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
    coursesEyebrow: { it: 'ROMA · VIA GIUSEPPE CEI 23', en: 'ROME · VIA GIUSEPPE CEI 23' },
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
    statusMadeToOrder: { it: 'Su ordinazione (2–3 sett.)', en: 'Made to order (2–3 wks)' },
    specsDimensions: { it: 'Dimensioni', en: 'Dimensions' },
    specsMaterials: { it: 'Materiali', en: 'Materials' },
    specsGlaze: { it: 'Smalto', en: 'Glaze' },
    specsTechnique: { it: 'Tecnica', en: 'Technique' },
    specsCare: { it: 'Cura', en: 'Care' },
    priceLabel: { it: 'Prezzo', en: 'Price' },
    priceOnRequest: { it: 'Su richiesta', en: 'On request' },
    addToCart: { it: 'Aggiungi al carrello', en: 'Add to cart' },
    inCart: { it: 'Nel carrello', en: 'In cart' },
    soldArchiveNote: {
      it: 'Pezzo unico già venduto. Scrivici se desideri commissionare un oggetto simile.',
      en: 'One-of-a-kind piece already sold. Message us to commission a similar work.',
    },
    inquireBtn: { it: 'Dettagli', en: 'Details' },
    whatsappCta: { it: 'Richiedi su WhatsApp', en: 'Inquire on WhatsApp' },
    emailCta: { it: 'Invia email', en: 'Send email' },
    closeDetail: { it: 'Chiudi scheda', en: 'Close details' },
  },
  courses: {
    eyebrow: { it: 'CORSI DI CERAMICA A ROMA', en: 'POTTERY WORKSHOPS IN ROME' },
    title: { it: 'Rendi il mondo unico con le tue mani', en: 'Make the world unique with your hands' },
    subtitle: {
      it: 'Presso lo studio in Via Giuseppe Cei 23, zona Torpignattara — Roma. Tutti i materiali e le cotture sono inclusi.',
      en: 'At our studio in Via Giuseppe Cei 23, Torpignattara — Rome. All clay, glazes, and kiln firings are included.',
    },
    materialsIncluded: { it: 'Materiali e cotture inclusi', en: 'Materials & firings included' },
    bookNow: { it: 'Scegli data e prenota', en: 'Choose date & book' },
    bookWhatsapp: { it: 'Prenota via WhatsApp', en: 'Book via WhatsApp' },
    bookEmail: { it: 'Richiedi via Email', en: 'Inquire via Email' },
    slotsAvailableLabel: { it: 'date disponibili', en: 'dates available' },
    noSlotsYet: {
      it: 'Nessuna data aperta in calendario al momento per questo corso: scrivici su WhatsApp o Email per concordare una sessione.',
      en: 'No open dates in calendar right now for this course: message us via WhatsApp or Email to schedule a session.',
    },
    selectDateTitle: { it: '1. Seleziona una data disponibile', en: '1. Select an available date' },
    seatsLeft: { it: 'posti liberi', en: 'seats left' },
    seatsLabel: { it: 'Numero partecipanti', en: 'Number of participants' },
    allergiesPlaceholder: {
      it: 'Allergie o intolleranze alimentari per l’aperitivo (opzionale)',
      en: 'Food allergies or intolerances for the aperitivo (optional)',
    },
    packFourNote: {
      it: 'Pacchetto 4 lezioni: prenoti ora la 1ª data e concorderai le 3 date successive direttamente in studio con Barbara.',
      en: '4-Session Pack: you book your 1st date now and arrange the remaining 3 sessions directly with Barbara at the studio.',
    },
    confirmBookingBtn: { it: 'Conferma richiesta prenotazione', en: 'Confirm booking request' },
    bookingSubmitting: { it: 'Prenotazione in corso...', en: 'Booking...' },
    bookingConfirmedTitle: { it: 'Prenotazione registrata!', en: 'Booking registered!' },
    bookingConfirmedBody: {
      it: 'Il tuo posto è stato riservato. Aggiungi subito la data al tuo calendario o invia il riepilogo su WhatsApp allo studio.',
      en: 'Your spot is reserved. Add the date to your calendar or send the summary on WhatsApp to the studio.',
    },
    downloadIcs: { it: 'Aggiungi a Apple / Google Calendar (.ics)', en: 'Add to Apple / Google Calendar (.ics)' },
    errSlotFull: {
      it: 'Spiacenti, questo orario si è appena riempito. Scegli un’altra data disponibile.',
      en: 'Sorry, this slot just filled up. Please pick another available date.',
    },
    allergyNote: {
      it: 'L’aperitivo è servito durante la lezione: in caso di allergie o intolleranze segnalalo nel modulo di prenotazione.',
      en: 'Aperitivo is served during the session: please let us know of any allergies or intolerances in the booking form.',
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
    catalog: { it: 'Catalogo & Photo Studio', en: 'Catalog & Photo Studio' },
    orders: { it: 'Ordini', en: 'Orders' },
    courses: { it: 'Corsi & Calendario', en: 'Courses & Calendar' },
    system: { it: 'Sistema & Versioni', en: 'System & Versions' },
    logout: { it: 'Esci', en: 'Sign out' },
    checkUpdates: { it: 'Verifica Aggiornamenti', en: 'Check for Updates' },
    forceRefresh: { it: 'Forza Refresh Cache', en: 'Force Cache Refresh' },
  },
  cart: {
    buttonLabel: { it: 'Carrello', en: 'Cart' },
    title: { it: 'Richiesta d’ordine', en: 'Order Request' },
    empty: {
      it: 'Il tuo carrello è vuoto. Esplora l’archivio per aggiungere ceramiche disponibili.',
      en: 'Your cart is empty. Explore the archive to add available ceramics.',
    },
    exploreBtn: { it: 'Vai all’archivio', en: 'Explore archive' },
    uniqueLabel: { it: 'Pezzo unico', en: 'One of a kind' },
    subtotal: { it: 'Subtotale', en: 'Subtotal' },
    shipping: { it: 'Consegna', en: 'Delivery' },
    free: { it: 'Gratis', en: 'Free' },
    total: { it: 'Totale stimato', en: 'Estimated total' },
    deliveryTitle: { it: 'Modalità di consegna', en: 'Delivery option' },
    pickupRoma: { it: 'Ritiro in studio (Roma · Gratis)', en: 'Studio pickup (Rome · Free)' },
    shippingIt: { it: 'Spedizione Italia', en: 'Italy shipping' },
    shippingEu: { it: 'Spedizione Unione Europea', en: 'European Union shipping' },
    paymentTitle: { it: 'Metodo di pagamento preferito', en: 'Preferred payment method' },
    payStudio: { it: 'In studio (al ritiro)', en: 'At studio (upon pickup)' },
    payBank: { it: 'Bonifico bancario', en: 'Bank transfer' },
    paySatispay: { it: 'Satispay', en: 'Satispay' },
    customerTitle: { it: 'I tuoi dati', en: 'Your details' },
    fullName: { it: 'Nome e Cognome *', en: 'Full name *' },
    email: { it: 'Email *', en: 'Email *' },
    phone: { it: 'Telefono / WhatsApp *', en: 'Phone / WhatsApp *' },
    address: { it: 'Indirizzo di spedizione *', en: 'Shipping address *' },
    city: { it: 'Città *', en: 'City *' },
    postalCode: { it: 'CAP', en: 'Postal code' },
    notes: { it: 'Note (es. confezione regalo, orari ritiro)', en: 'Notes (e.g. gift wrap, pickup time)' },
    newsletterOptIn: {
      it: 'Desidero ricevere aggiornamenti su nuove cotture, pezzi unici e corsi MEA ASTRA (disiscrizione con 1 click in ogni email).',
      en: 'Keep me updated on new kiln releases, unique pieces and MEA ASTRA workshops (1-click unsubscribe anytime).',
    },
    submit: { it: 'Invia richiesta d’ordine', en: 'Submit order request' },
    submitting: { it: 'Invio ordine...', en: 'Submitting order...' },
    errValidation: {
      it: 'Compila tutti i campi obbligatori (nome, email valida, telefono e indirizzo se con spedizione).',
      en: 'Please fill in all required fields (name, valid email, phone, and address for shipping).',
    },
    errOutOfStock: {
      it: 'Uno dei pezzi selezionati non è più disponibile. Il catalogo è stato aggiornato.',
      en: 'One of the selected items is no longer available. The catalog has been refreshed.',
    },
    errFailed: {
      it: 'Errore durante l’invio della richiesta. Riprova o scrivici su WhatsApp.',
      en: 'Error submitting your request. Please try again or message us on WhatsApp.',
    },
    confirmedTitle: { it: 'Richiesta registrata!', en: 'Order request received!' },
    confirmedBody: {
      it: 'Abbiamo riservato i pezzi e salvato la tua richiesta. Conferma rapidamente su WhatsApp per ricevere gli estremi di pagamento o fissare il ritiro in studio.',
      en: 'We have reserved your pieces and logged your request. Confirm quickly on WhatsApp to arrange payment details or studio pickup.',
    },
    orderRef: { it: 'Riferimento ordine', en: 'Order reference' },
    confirmWhatsapp: { it: 'Invia riepilogo su WhatsApp', en: 'Send summary on WhatsApp' },
    close: { it: 'Chiudi', en: 'Close' },
  },
} as const;
