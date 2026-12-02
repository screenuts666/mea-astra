# MEA ASTRA — Blueprint Architetturale & Roadmap di Progetto

> **Single Source of Truth** per lo sviluppo della nuova web app / PWA di **MEA ASTRA** (laboratorio di ceramiche artigianali di design e corsi di ceramica a Roma).
> Tutti i dettagli tecnici, di brand, architetturali e di rilascio sono consolidati qui prima dell'avvio dello scaffolding.

---

## 1. Intestazione & Visione di Progetto

* **Brand**: **MEA ASTRA** — Studio di ceramica artistica e design fondato a Roma nel 2024 da **Barbara Muratori** (formazione ISIA Roma, Design del prodotto e Servizi).
* **Sede Studio**: Via Giuseppe Cei 23, zona Torpignattara — Roma.
* **Repository Git**: `https://github.com/screenuts666/mea-astra.git`
* **Dominio Target**: `https://www.mea-astra.com`
* **Obiettivo**: Sostituire l'attuale sito **Squarespace + Acuity Scheduling** partendo da una copia fedele dell'estetica e dei contenuti attuali, evoluta in una **Web App / PWA proprietaria Mobile-First** dotata di:
  * **Front Office** ad alta conversione (Vetrina, Archivio/Shop con Carrello richiesta d'ordine, Calendario Corsi interattivo, Promo Stagionali, Buoni Regalo, Mailing List, multilingua IT/EN, SEO totale).
  * **Back Office** mobile-first (usabile comodamente da smartphone e Mac) per gestire Calendario slot Airbnb-style, stati ritiro ceramiche allievi, Catalogo Prodotti con Photo Studio AI client-side, Promo con fallback automatico, Buoni Regalo, Mailing List e Registro Fiscale con export CSV/Excel per il commercialista.

---

## 2. Analisi del Sito Attuale (`https://www.mea-astra.com`) & Brand System

### Stato attuale e gap rilevati
* **Piattaforma esistente**: **Squarespace 7.1** con widget esterni **Acuity Scheduling** (`/lezione-singola`, `/lezione-coppia`, `/pacchetto`) e vendita prodotti puramente manuale via `mailto:` / telefono.
* **Gap tecnici & SEO**:
  * Titoli pagina lasciati di default (`About 5`, `Appointments 1`).
  * Favicon standard Squarespace.
  * Assenza di Structured Data JSON-LD (`LocalBusiness`, `Course`, `Product`), gestione stock/pezzo unico, promo dinamiche e tracciabilità ordini/fiscale.

### Brand System estratto dal CSS esistente
* **Palette ufficiale**:
  * **Bianco puro**: `#FFFFFF`
  * **Grigio galleria / off-white**: `#F3F3F3` (sfondo primario di default per catalogazione foto)
  * **Neutro pietra / argilla chiara**: `#D5D5C3` (`hsl(60, 17%, 80%)`)
  * **Nero pieno ad alto contrasto**: `#000000`
* **Tipografia**:
  * **Titoli & Navigazione**: `Karla` (sans-serif geometrico-umanista pulito)
  * **Metadati, Etichette & Dettagli tecnici**: `IBM Plex Mono` (monospace editoriale)
* **Logo**: Wordmark lineare minimalista orizzontale (*"One line horizontal"*).
* **Tono di voce & Posizionamento**: Editoriale, poetico, intimo e contemporaneo (*"Extraordinary everyday objects"*, *"Designing for lived-in homes"*, *"meno, ma meglio"*), con valore identitario dichiarato di **spazio sicuro e inclusivo**.
* **Contatti e canali ufficiali**:
  * Email studio: `mea.astra.ceramic@gmail.com`
  * Telefono / WhatsApp: `+39 389 551 9583`
  * Instagram: `@mea.astra` (`https://www.instagram.com/mea.astra/`)

### Contenuti esistenti da preservare (parità v1)
* **Home**: Hero editoriale, manifesto, CTA Archivio, teaser collezione (*"Feeling thorn?"*), sezione Corsi a Roma, footer minimal.
* **Archivio (`/archivio-ceramiche-artigianali-shop`)**:
  * **Oggetti domestici** (5 creazioni attuali): *I'm thorn espresso cup*, *Angel thorns mug* (35€), *Nocturne - bloom cups*, *White dove bowl*, *White dove plate*.
  * **Sculture** (2 opere attuali): *Ti voglio lontano*, *Un posto sicuro*.
  * Schede con descrizione narrativa, prezzo, dimensioni, materiali/argilla, smalto e tecnica (*tornio e modellazione manuale*).
* **Corsi (`/corsi`)** — materiali inclusi:
  * **Lezione singola**: 2 ore — `45€`
  * **Pacchetto 4 lezioni**: 4 × 2 ore — `120€`
  * **Lezione di coppia con aperitivo**: 3 ore — `90€` (con gestione segnalazione allergie/intolleranze).
* **Pagine istituzionali**: *Chi sono* (`/about`), *Missione* (`/missione`), *Privacy Policy* (`/privacy-policy`).

---

## 3. Stack Tecnico Vincolante & Architettura Dual-Environment

### Frontend
* **Framework**: **Ionic + Angular** (ultima versione stabile), **100% Angular Standalone Components** (NO NgModules, NO React).
* **Linguaggio**: TypeScript con configurazione `strict: true`.
* **UX/UI**: Estremamente responsive e **Mobile-First** sia lato Front Office che lato Back Office (operatività fluida da smartphone iOS/Android e da Mac).
* **Direzione Estetica**: Fedeltà rigorosa al brand attuale (`#FFFFFF`, `#F3F3F3`, `#D5D5C3`, `#000000`, `Karla` + `IBM Plex Mono`) elevata a UX gallery-editorial contemporanea.
* **Multilingua**: **IT (principale) + EN**, con switcher fluido e meta/URL/contenuti localizzati.

### Backend, Hosting & Dual-Environment su Progetto Unico Firebase
* **Piano Firebase**: **Blaze (pay-as-you-go)** su **unico progetto Firebase `mea-astra`**.
* **Regione confermata**: `europe-west8` (Milano) — sia per Firestore che per Cloud Functions v2.
* **Isolamento completo DEV vs PROD nello stesso progetto**:

| Risorsa | Ambiente **DEV** (`environment.ts`) | Ambiente **PROD** (`environment.prod.ts`) |
|---|---|---|
| **Firestore Database** | `mea-astra-dev` (`getFirestore(app, 'mea-astra-dev')`) | `(default)` (`getFirestore(app)`) |
| **Firebase Storage** | Cartella `dev/...` con Storage Rules dedicate | Cartella `prod/...` con Storage Rules dedicate |
| **Firebase Hosting** | Site `mea-astra-dev` (`https://mea-astra-dev.web.app`) | Site `mea-astra` (`https://www.mea-astra.com`) |
| **Cloud Functions v2** | Instradamento esplicito al DB `mea-astra-dev` e prefix `dev/` | Instradamento al DB `(default)` e prefix `prod/` |
| **Script npm dedicati** | `npm run build:dev`, `npm run deploy:dev` | `npm run build:prod`, `npm run deploy:prod` |

### Configurazione Firebase Produzione (`mea-astra`)
```ts
export const firebaseConfig = {
  apiKey: "AIzaSyDEBwr9W-GHXdFEPw6ZWEzRM9f-o9rffKM",
  authDomain: "mea-astra.firebaseapp.com",
  projectId: "mea-astra",
  storageBucket: "mea-astra.firebasestorage.app",
  messagingSenderId: "823455374579",
  appId: "1:823455374579:web:912c39b845df3ee1422b86"
};
```

### Autenticazione & Ruoli (Google Auth)
* **Admin (Titolare / Backoffice)**: `mea.astra.ceramic@gmail.com`
* **Super Admin / Architect Dev**: `giradischi666@gmail.com`
* **Sicurezza**:
  * **Firestore Security Rules** identiche e rigorose applicate su **entrambi i database** (`(default)` e `mea-astra-dev`).
  * **Firebase Storage Rules** separate per i prefissi `prod/` e `dev/`.
  * Accesso Backoffice protetto da Route Guard Angular + verifica claim/email lato Rules e Cloud Functions.

---

## 4. Decisioni Funzionali & Integrazioni Approvate

### 4.1 Email Transazionali & Newsletter
* **Provider**: **Resend** via **Cloud Functions v2** (template HTML brandizzati MEA ASTRA, dominio autenticato SPF/DKIM).
* **Multi-destinatario da Backoffice**: configurazione dinamica di più indirizzi email admin per ricevere notifiche prenotazioni, ordini, richieste promo e buoni regalo.
* **Disiscrizione**: link 1-click presente in ogni email promozionale/newsletter.

### 4.2 Integrazione WhatsApp
* **Strategia**: **Ibrido gratuito `wa.me` smart** (zero costi ricorrenti, zero approvazioni Meta):
  * **Lato Cliente**: al termine della prenotazione/richiesta compare un pulsante WhatsApp con messaggio riepilogativo già precompilato verso `+39 389 551 9583`.
  * **Lato Backoffice**: pulsante one-tap su prenotazioni, ordini, ritiro ceramiche e buoni regalo per aprire la chat WhatsApp verso il cliente con messaggio precompilato e personalizzabile.

### 4.3 Sincronizzazione Apple Calendar + Google Calendar
* **Allegato `.ics`** nelle email di conferma (aggiunta evento in 1 tap su iPhone, Mac e Android).
* **Feed iCal privato (`.ics` via URL tokenizzato su Cloud Function v2)**: sottoscrivibile da **Apple Calendar** e **Google Calendar** da parte dell'admin e di tutti gli indirizzi configurati nel Backoffice (Firebase resta la sorgente di verità unica).

### 4.4 Pagamenti & Tracciabilità Fiscale
* **V1 senza gateway online**: pagamento **in loco / Bonifico / Satispay** con predisposizione architetturale per attivare **Stripe Checkout** in futuro.
* **Registro Vendite / Fiscale (`fiscal_ledger`)**:
  * Progressivo ordine/vendita annuo, data/ora, anagrafica cliente, dettaglio voci (prodotti, corsi, buoni regalo), imponibile/totale, metodo di pagamento, stato pagamento (`In attesa`, `Caparra ricevuta`, `Saldato`, `Rimborsato`), stato consegna/ritiro.
  * **Export CSV / Excel** filtrabile per intervallo date, tipologia e stato, pronto da consegnare al commercialista.

### 4.5 Catalogo Prodotti, Stock & Spedizioni
* **Esperienza d'acquisto**: **Carrello "Richiesta d'ordine"** con scelta tra:
  * *Ritiro gratuito in studio* (Via Giuseppe Cei 23, Roma)
  * *Spedizione Italia / UE* (tariffe configurabili dal Backoffice)
* **Gestione pezzi unici e stock**:
  * Stati prodotto: `Disponibile`, `Pezzo unico – Venduto` (mantenuto visibile come **archivio SEO** con stato venduto), `Su ordinazione` (con tempi di cottura indicativi 2–3 settimane).
  * Blocco stock / pezzo unico **atomico via transazione Firestore** all'invio dell'ordine.
* **Scheda tecnica ceramica strutturata**: dimensioni, argilla/materiali, smalto, tecnica di lavorazione, note cura/idoneità alimenti e lavastoviglie (mappate anche nei JSON-LD `Product`).

### 4.6 Photo Studio Integrato nel Backoffice
* **Motore 100% Client-Side gratuito**: `@imgly/background-removal` (WebAssembly/ONNX) + algoritmo **Auto White Balance & Esposizione** su HTML5 Canvas + **slider Prima / Dopo** + compressione ed export **WebP**.
* **Architettura pluggabile**: predisposta per eventuale provider API esterno (es. Photoroom / remove.bg) tramite API key opzionale in configurazione.
* **Preset sfondo coerenti col brand**: `#F3F3F3` (grigio galleria default), `#FFFFFF` (bianco puro), `#D5D5C3` (pietra calda) o colore custom.
* **SEO Immagini obbligatoria/assistita in upload**: nome file semantico (slug), `alt` text IT/EN, `title`, dimensioni e lazy loading nativo.

### 4.7 Corsi, Calendario Airbnb-Style, Pacchetti & Stato "Pronto per il ritiro"
* **Calendario Backoffice Airbnb-Style** (mobile-first): apertura/chiusura giorni, creazione slot orari, gestione capienza massima per slot, blocco/sblocco rapido, vista slot prenotati.
* **Catalogo Corsi Dinamico**: gestione durate (`2h`, `3h`, `4h`), prezzi, formati, lingue IT/EN, flag aperitivo con **campo allergie/intolleranze** nel form di prenotazione.
* **Pacchetto 4 lezioni**: il cliente prenota la **1ª data** dal calendario pubblico; l'admin assegna e gestisce manualmente le **successive 3 date** direttamente dal calendario Backoffice.
* **Workflow Allievi — Tracking Cottura & Ritiro Pezzo**:
  * Stati per ogni prenotazione/allievo: `In lavorazione` → `In cottura` → **`Pronto per il ritiro`** → `Ritirato`.
  * Pulsante one-tap nel Backoffice per notificare l'allievo via **Email (Resend)** o **WhatsApp (`wa.me`)** appena il pezzo è pronto per il ritiro in studio.
* **Esclusioni confermate**: **nessuna lista d'attesa** automatica sugli slot pieni.

### 4.8 Homepage Promo Stagionali & Fallback Automatico
* **Gestione Promo a tempo** nel Backoffice (es. San Valentino, Natale, Workshop speciali): locandina WebP dedicata, titoli/testi IT/EN, data inizio e data fine, countdown opzionale, form di richiesta/supporto veloce integrato.
* **Fallback Automatico**: locandina/offerta di default configurata nel Backoffice che viene mostrata automaticamente in Homepage quando nessuna promo temporizzata è attiva nel periodo corrente.

### 4.9 Buoni Regalo / Gift Card
* Acquisto/emissione buono regalo con codice univoco riscattabile su corsi o shop (es. *Lezione di coppia con aperitivo*).
* **Editor Bozza Biglietto**: template di default personalizzabile dall'admin nelle impostazioni; alla creazione/gestione di un buono il biglietto si **autocompila** con i dati (destinatario, mittente, corso/importo, codice, dedica), ma resta **liberamente modificabile** prima dell'invio via Email (Resend) o WhatsApp (`wa.me`).

### 4.10 Mailing List / Newsletter
* **Opt-in su Acquisti e Corsi**: checkbox integrata nei flussi di checkout Ordini Prodotti e Prenotazione Corsi, con **stato di default configurabile dal Backoffice** (attiva di default, con riferimento GDPR / soft-spam Art. 130 c.4 Codice Privacy, log consenso con timestamp e link disiscrizione 1-click).
* **Iscrizione Standalone**: form dedicato nel Footer / Homepage per iscriversi liberamente anche senza effettuare acquisti o prenotare corsi (email, nome opzionale, lingua IT/EN).
* **Gestione nel Backoffice**: elenco iscritti filtrabile (attivi/disiscritti, origine `order` / `course` / `standalone`, lingua IT/EN), aggiunta/rimozione manuale, export CSV e **compositore invio newsletter/promo** tramite **Resend**.

### 4.11 SEO Totale & Versionamento PWA Auto-Update
* **SEO**: Meta tag dinamici per rotta e lingua, OpenGraph/Twitter Card, URL parlanti, `sitemap.xml`, `robots.txt`, Structured Data **JSON-LD** (`LocalBusiness`, `Product`, `Course`), immagini WebP con `alt`/`title` e filename semantici.
* **Versionamento & Auto-Update**:
  * **Semantic Versioning** (`version.json` + configurazione versione su Firestore) + Angular Service Worker (`SwUpdate`) con rilevamento automatico di nuovi deploy e aggiornamento/refresh pulito della cache.
  * **Sezione Tecnica Backoffice (Super Admin)**: espone versione corrente, ambiente attivo (`DEV` / `PROD`), ID database Firestore connesso, stato Service Worker e **log delle Milestone**.

---

## 5. Modello Dati Firestore (High-Level)

Le seguenti collezioni vivono in forma isolata sia su `(default)` (PROD) che su `mea-astra-dev` (DEV):

| Collezione | Scopo Principale |
|---|---|
| `app_config` | Configurazioni globali: versione corrente, log Milestone, email notifiche/calendari, token feed iCal, tariffe spedizione, stato default opt-in mailing list, template biglietto Gift Card, locandina promo fallback. |
| `categories` | Alberatura categorie e sottocategorie prodotti IT/EN (es. *Oggetti domestici*, *Sculture*, *Tazze*, *Pezzi Unici*) e ordinamento. |
| `products` | Schede prodotto IT/EN, prezzo, stato (`available` / `sold` / `made_to_order`), stock, scheda tecnica ceramica, array media WebP con metadati SEO (`filename`, `alt`, `title`). |
| `courses` | Tipologie corsi IT/EN, durata, prezzo, descrizione, numero lezioni (es. `1` o `4`), flag `hasAperitivo`, visibilità. |
| `course_slots` | Slot calendario Airbnb-style: data, ora inizio/fine, `courseId` (o aperto), capienza massima, posti occupati, stato (`open` / `closed` / `blocked`). |
| `bookings` | Prenotazioni corsi: dati cliente, lingua, `slotId`, eventuali date successive assegnate (pacchetti 4 lezioni), note/allergie, stato pagamento, **stato ritiro pezzo** (`working` / `firing` / `ready_for_pickup` / `picked_up`), opt-in newsletter. |
| `orders` | Ordini prodotti da carrello: progressivo, righe ordine, metodo consegna (ritiro studio / spedizione), tariffe, dati spedizione, stato pagamento/ordine, opt-in newsletter. |
| `gift_cards` | Buoni regalo: codice univoco, importo/corso associato, mittente/destinatario, dedica, bozza biglietto personalizzata, stato (`pending` / `active` / `redeemed`), data invio. |
| `promos` | Offerte/promo stagionali Homepage: titolo/testo IT/EN, locandina WebP, `startDate`, `endDate`, flag countdown, priorità e richieste supporto collegate. |
| `fiscal_ledger` | Registro immutabile vendite per il commercialista: progressivo fiscale annuo, riferimento (`order` / `booking` / `gift_card`), cliente, imponibile/totale, metodo e stato pagamento, timestamp. |
| `newsletter_subscribers` | Iscritti mailing list: email, nome, lingua (`it`/`en`), origine (`standalone` / `order` / `course`), stato (`subscribed` / `unsubscribed`), timestamp consenso, `unsubscribeToken`. |

---

## 6. Roadmap Operativa per Milestone

### Milestone 1 (`v0.1.0`) — Fondamenta, Dual-Env, Auth, Design System & Sito Vetrina IT/EN
- [x] Inizializzazione progetto Ionic + Angular (ultima stabile, 100% Standalone Components, TypeScript `strict`) e setup Git su `screenuts666/mea-astra.git`.
- [x] Configurazione Dual-Environment su progetto unico `mea-astra`: `environment.ts` (`mea-astra-dev`, Storage `dev/`, Hosting `mea-astra-dev`) e `environment.prod.ts` (`(default)`, Storage `prod/`, Hosting `mea-astra`), script npm `build:dev` / `build:prod` / `deploy:dev` / `deploy:prod`.
- [x] Setup Google Auth con controllo ruoli (`mea.astra.ceramic@gmail.com` Admin, `giradischi666@gmail.com` Super Admin) + Firestore Rules (su entrambi i DB) e Storage Rules (`dev/` vs `prod/`).
- [x] Design System MEA ASTRA (`#FFFFFF`, `#F3F3F3`, `#D5D5C3`, `#000000`, `Karla`, `IBM Plex Mono`) e sistema i18n **IT (principale) / EN**.
- [x] Pagine Front Office fedeli a `mea-astra.com`: Home, Archivio (struttura *Oggetti domestici* e *Sculture*), Corsi (panoramica), Chi sono, Missione, Privacy Policy, Contatti.
- [x] Form **iscrizione Mailing List standalone** nel Footer / Home.
- [x] SEO base (meta/OG dinamici IT/EN, `robots.txt`, `sitemap.xml`, JSON-LD `LocalBusiness`).
- [x] Setup PWA (`@angular/pwa`) + sistema **Versionamento & Auto-Update** (`version.json` + Firestore + `SwUpdate`) + sezione tecnica **Super Admin** nel Backoffice (versione, ambiente, DB attivo, log Milestone).
- [x] Utility Super Admin **DEV-only `Clona PROD → DEV`** (`v0.1.1`) in `/admin/sistema`: lettura da `(default)` PROD verso `mea-astra-dev` DEV con scelta collezioni, opzione mirror sicuro e conferma esplicita.

### Milestone 2 (`v0.2.0`) — Backoffice Catalogo Prodotti, Photo Studio AI & Carrello
- [x] Backoffice mobile-first: CRUD categorie/sottocategorie e prodotti con campi tecnici ceramica, gestione stock e stato `Pezzo unico – Venduto` / `Su ordinazione`.
- [x] **Photo Studio integrato**: rimozione sfondo client-side (`@imgly/background-removal` WASM/ONNX) + Auto White Balance & Esposizione su Canvas + preset sfondi brand (`#F3F3F3`, `#FFFFFF`, `#D5D5C3`, custom) + slider Prima/Dopo + export WebP.
- [x] Validazione SEO immagini in upload (filename semantico, `alt` IT/EN, `title`) e salvataggio isolato su Firebase Storage (`dev/` o `prod/`).
- [x] Front Office Catalogo & Schede Prodotto: filtri categoria/disponibilità, archivio SEO per pezzi venduti, JSON-LD `Product`.
- [x] **Carrello "Richiesta d'ordine"**: scelta Ritiro gratuito in studio Roma o Spedizione IT/UE (tariffe da Backoffice), checkbox opt-in Mailing List (default configurabile), blocco atomico stock/pezzo unico via transazione Firestore.
- [x] **Seed 1-click DB & Storage** + **Gestione Ordini Backoffice** con reply WhatsApp one-tap.

### Milestone 3 (`v0.3.0`) — Calendario Corsi Airbnb-Style, Prenotazioni, Ritiro Pezzi & Sync Calendari
- [x] Backoffice Catalogo Corsi dinamico (durate, prezzi, lingue IT/EN, flag aperitivo/allergie, lezioni incluse).
- [x] **Calendario Backoffice Airbnb-Style** (mobile-first): apertura/chiusura giorni, slot orari, capienza massima, blocco slot, assegnazione manuale delle 3 date successive per *Pacchetto 4 lezioni*.
- [x] Front Office Prenotazione Corsi: vista slot disponibili live, campo allergie/intolleranze (se aperitivo), checkbox opt-in Mailing List, JSON-LD `Course`.
- [x] **Workflow Allievi — Stato `Pronto per il ritiro`**: tracciamento avanzamento ceramica (`In lavorazione` → `In cottura` → `Pronto per il ritiro` → `Ritirato`) con invio notifica one-tap Email/WhatsApp.
- [x] **Cloud Functions v2**:
  * Invio email transazionali via **Resend** (conferma cliente + multi-destinatario admin configurabile da Backoffice).
  * Generazione **allegato `.ics`** nelle email + **Feed iCal privato tokenizzato** per sincronizzazione **Apple Calendar** e **Google Calendar**.
  * Generazione smart link **`wa.me`** precompilati (lato cliente al checkout e one-tap lato Backoffice).

### Milestone 4 (`v0.4.0`) — Promo Stagionali, Buoni Regalo, Mailing List Backoffice & Registro Fiscale
- [x] **Landing Vetrina Animata**: Hero gallery a 3 foto, vetrina 6 pezzi + dittico Sculture con animazioni delicate `RevealOnScroll` (`IntersectionObserver`).
- [x] **Homepage Promo Stagionali**: CRUD offerte temporizzate nel Backoffice (locandina WebP, date inizio/fine, countdown opzionale, form richiesta veloce) + **Fallback automatico** alla locandina di default fuori periodo promo.
- [x] **Buoni Regalo / Gift Card**: creazione/acquisto buono con codice univoco, gestione stato, **editor bozza biglietto** autocompilato da template di default personalizzabile e modificabile prima dell'invio via Email (Resend) o WhatsApp (`wa.me`).
- [x] **Gestione Mailing List Backoffice**: lista iscritti con filtri (stato, origine, lingua), gestione manuale, export CSV e **compositore campagne/promo** inviate via Resend con disiscrizione 1-click.
- [x] **Registro Fiscale & Export Commercialista**: consolidamento automatico vendite (ordini, corsi, buoni regalo) in `fiscal_ledger`, gestione metodi/stati pagamento (`In attesa`, `Caparra ricevuta`, `Saldato`, `Rimborsato`), **export CSV / Excel** filtrabile per periodo.

### Milestone 5 (`v1.0.0`) — Audit SEO/Performance, Hardening & Go-Live PROD
- [x] Coordinate pagamento configurabili da Backoffice (IBAN, Intestatario, Satispay, causale) su conferme Ordini, Corsi & Buoni Regalo.
- [x] Galleria multifoto con miniature e **Zoom Lightbox** fullscreen su Archivio prodotti.
- [x] Azione rapida **`Avvisa ritiro su WhatsApp`** su ogni prenotazione corsi in Backoffice (aggiorna stato `Pronto per il ritiro` + apre WhatsApp).
- [x] Audit sicurezza Firestore Rules (entrambi i DB), Storage Rules (`dev/` vs `prod/`), Security HTTP Headers e `X-Robots-Tag: noindex` su DEV.
- [x] Deploy finale su ambiente PROD `(default)` (seed iniziale 7 prodotti + 2 categorie + 3 corsi) + Hosting `mea-astra` (`v1.0.0`) e `GO_LIVE_GUIDE.md` per switch DNS `mea-astra.com` e attivazione futura Resend.

---

## 7. Workflow Git & Convenzioni di Rilascio

* **Branch principali**:
  * `main` → Codice stabile di **Produzione** (deploy verso DB `(default)` e Hosting `mea-astra`).
  * `develop` → Integrazione **Sviluppo/Test** (deploy verso DB `mea-astra-dev` e Hosting `mea-astra-dev`).
  * `feat/m<N>-<descrizione>` → Branch di lavorazione per singola feature/milestone (es. `feat/m1-scaffolding-auth`).
* **Versioning & Tag**: Semantic Versioning allineato alle Milestone (`v0.1.0`, `v0.2.0`, `v0.3.0`, `v0.4.0`, `v1.0.0`) sincronizzato con `package.json`, `version.json` e `app_config`.
* **Commit**: Conventional Commits (`feat:`, `fix:`, `chore:`, `docs:`, `refactor:`).

---

## 8. Prerequisiti Firebase Console (prima del primo deploy DEV)

Checklist da completare sul progetto `mea-astra` prima di eseguire il primo deploy della Milestone 1:
1. **Piano Blaze**: verificare/attivare il piano Blaze sul progetto `mea-astra` (necessario per Cloud Functions v2 e DB Firestore multipli).
2. **Cloud Firestore**: abilitare Firestore API e creare i due database in **`europe-west8` (Milano)**:
   * `(default)` — Produzione
   * `mea-astra-dev` — Sviluppo / Test
3. **Authentication**: abilitare il provider **Google** in Firebase Authentication.
4. **Cloud Storage**: inizializzare il bucket `mea-astra.firebasestorage.app`.
5. **Firebase Hosting**: creare il secondo Hosting site `mea-astra-dev` sullo stesso progetto `mea-astra`.
6. **Resend** *(necessario da M3/M4)*: creare account Resend, verificare i record DNS SPF/DKIM su `mea-astra.com` e salvare la API key come Firebase Secret (`RESEND_API_KEY`).
