# MEA ASTRA — Changelog & Note di Release

Registro delle modifiche e delle release del progetto **MEA ASTRA**.

---

## [v1.0.3] — 2026-12-10 (Release PROD + DEV)

### Modifiche incluse
- **Copy pagina Missione e pulizia termine "funzionale" (IT + EN)**:
  - `src/app/core/i18n/translations.ts` & `src/app/pages/mission/mission.page.ts`: titolo blocco 03 aggiornato in **Il valore del tempo** (`The value of time`), blocco 02 aggiornato in **Forme autentiche e scultoree** (`Authentic sculptural forms`).
  - `src/app/core/i18n/translations.ts`, `src/app/core/services/catalog.service.ts`, `src/app/pages/home/home.page.ts` & `src/index.html`: rimosso il termine "funzionale/funzionali" dai testi di Archivio, categoria Oggetti Domestici, alt immagini e metadati SEO.
- **Foto box Buoni Regalo / Promo fallback**:
  - `src/app/core/services/promos.service.ts`, `src/app/pages/admin/admin-promos-gifts/admin-promos-gifts.page.ts` & `src/app/pages/home/home.page.ts`: sostituita la foto di default del box *Regala esperienze o buoni acquisto* con l'oggetto ceramico (`assets/images/barattolo-rosso-metallizzato.jpg`, evitando la ripetizione della foto studio usata subito sotto nei Corsi) e ripristinata la centratura `object-position: center`.
- **Header logo ingrandito**:
  - `src/app/shared/components/site-header.component.ts`: `.ma-header__logo` portato da `22px` a `28px` su mobile e `36px` su desktop (`min-height` header portato a `76px`).

---

## [v1.0.2] — 2026-12-02 (Bulk Release PROD + DEV)

### Modifiche incluse
- **Fix #1 — Foto prodotti in `object-fit: cover` (fill pieno)**:
  - `src/app/pages/home/home.page.ts`: `.ma-showcase-card__img img` portato a `object-fit: cover; object-position: center;` per riempire completamente gli slot quadrati senza bande laterali/superiori.
  - `src/app/pages/archive/archive.page.ts`: `.ma-product-card__media img`, `.ma-modal__stage img` e `.ma-thumb img` portati a `object-fit: cover; object-position: center;` (mantenendo `object-fit: contain` solo sullo zoom fullscreen `.ma-lightbox__img`).
- **Fix #2 — Testo Buoni Regalo pulito + Sezione dedicata Commissioni su misura**:
  - `src/app/core/services/promos.service.ts`: `DEFAULT_FALLBACK_PROMO` aggiornato con badge nero `Buoni regalo personalizzabili`, titolo `Regala esperienze o buoni acquisto` e sottotitolo dedicato esclusivamente ai buoni regalo.
  - `src/app/core/i18n/translations.ts` & `src/app/pages/home/home.page.ts`: aggiunta sezione separata **"Sono aperta a commissioni su misura."** con bottoni diretti WhatsApp ed Email + centrata meglio l'inquadratura del ritratto di Barbara (`.ma-promo__poster img`).
- **Fix #3 — Rimossa dicitura "Airbnb-Style" dal Backoffice**:
  - `src/app/pages/admin/admin-courses/admin-courses.page.ts`: tab rinominata in `Calendario Disponibilità`.
  - `src/app/pages/admin/admin-dashboard/admin-dashboard.page.ts` & `src/app/core/services/version.service.ts`: rimosso `Airbnb-Style` da card Panoramica e titolo Milestone M3.
- **Fix #4 — Anteprima live della Promo Home nel Backoffice**:
  - `src/app/pages/admin/admin-promos-gifts/admin-promos-gifts.page.ts`: aggiunto pannello **Anteprima live in Home** sopra le promo configurate con aggiornamento in tempo reale di locandina WebP, badge nero, countdown giorni residui, titolo, sottotitolo e bottoni CTA.
- **Feature #5 — Calendario Disponibilità completo (Orari Standard Settimanali + Limiti + Blocca Orari / Ferie)**:
  - `src/app/core/models/courses.models.ts` & `src/app/core/services/courses.service.ts`: aggiunti orari settimanali ricorrenti (Lun–Dom, sincronizzazione automatica sicura `std-*` su `course_slots` senza toccare slot prenotati o manuali), limiti globali di pianificazione (`24h` anticipo minimo, `60gg` massimo, riprogrammazione/annullamento `12h`) e regole `blockedTimes` (fasce orarie o ferie multi-giorno) applicate automaticamente su `/corsi`.
  - `src/app/pages/admin/admin-courses/admin-courses.page.ts`: aggiunte 3 sottotab pulite in **Calendario Disponibilità**: `Orari Standard & Calendario`, `Blocca Orari / Ferie` e `Limiti di Pianificazione` con stepper `− / +`.
  - `src/app/pages/courses/courses.page.ts`: aggiunta nota informativa live sulle regole di anticipo e spostamento/annullamento nel pannello di prenotazione.

---

## [v1.0.1] — 2026-12-02 (Hotfix PROD + DEV, commit `81595e4`)
- **Protezione globale `ignoreUndefinedProperties: true`** su Firestore in `src/app/core/services/firebase.service.ts`.
- **Fix salvataggio prodotti con campi opzionali vuoti (`specs.glaze`)** e **normalizzazione automatica stato stock** da `unique_available` ad `available` quando un pezzo non è più unico (`stock > 0`) in `src/app/core/services/catalog.service.ts` e `src/app/pages/admin/admin-catalog/admin-catalog.page.ts`.

## [v1.0.0] — 2026-12-02 (Milestone 5 — PROD Go-Live, commit `e4e47aa`)
- **Coordinate pagamento configurabili dal Backoffice** (`Intestatario`, `IBAN`, `Link Satispay`, `Nota causale`) in `app_config/public` e componente condiviso `PaymentInfoBoxComponent` (con copia IBAN 1-click) nelle conferme di Carrello, Corsi e Buoni Regalo.
- **Galleria multifoto & Zoom Lightbox fullscreen** su `/archivio` (miniature, frecce avanti/indietro, supporto tastiera `Escape` / `ArrowLeft` / `ArrowRight`).
- **Avviso rapido `Avvisa ritiro su WhatsApp`** su `/admin/corsi` con passaggio automatico a `ready_for_pickup` e timestamp su Firestore.
- **Hardening Sicurezza & SEO**: aggiornamento `storage.rules` (`create, update` vs `delete`), Security HTTP Headers in `firebase.json`, `X-Robots-Tag: noindex, nofollow` su DEV, `GO_LIVE_GUIDE.md` e seed idempotente del database PROD `(default)`.

## [v0.4.0 – v0.4.5] — 2026-12-02 (Milestone 4 & UI Polish)
- **`v0.4.5`** (`2d01157`): Menu Backoffice responsive con barra superiore flessibile su desktop e drawer mobile.
- **`v0.4.4`** (`43d1bb9`): Alleggerimento UI completo di tutto il Backoffice (card morbide, input arrotondati, design system dedicato).
- **`v0.4.3`** (`9f40f00`): Impedita spezzatura a metà parola nei titoli lunghi (`.ma-h1` / `.ma-h2` + Collage C).
- **`v0.4.2`** (`c7b246e`): Eliminata duplicazione foto/testi tra fallback promo (`Buoni Regalo & Su Misura`) e banner Corsi in Home.
- **`v0.4.1`** (`2241395`): Home Lookbook editoriale fedele a `mea-astra.com`, fix reale `RevealOnScrollDirective` su Shadow DOM `<ion-content>` ed estensione animazioni a tutte le pagine + bottoni più leggibili.
- **`v0.4.0`** (`c56614d`): Promo stagionali con fallback automatico, Buoni Regalo con biglietto editabile, Mailing List campagne Resend, Registro Fiscale con progressivo `MA-FIS-YYYY-NNNN` ed export CSV/Excel.

## [v0.3.0] — 2026-12-02 (Milestone 3)
- Calendario Corsi Airbnb-style (`/admin/corsi` e `/corsi`), gestione slot/capienza, pacchetti 4 lezioni, tracking `Pronto per il ritiro`, Cloud Functions v2 Resend + `.ics`, feed iCal tokenizzato Apple/Google Calendar e smart link WhatsApp.

## [v0.2.0 – v0.2.1] — 2026-12-02 (Milestone 2)
- Catalogo prodotti & categorie CRUD, Photo Studio AI client-side (`@imgly/background-removal` + Auto White Balance + Esposizione + Prima/Dopo + WebP Storage isolato), Carrello richiesta ordine con transazione atomica stock e gestione Ordini Backoffice.

## [v0.1.0 – v0.1.3] — 2026-12-02 (Milestone 1)
- Scaffold Ionic 9 + Angular 22 Standalone strict, Dual-Env Firebase `(default)` / `mea-astra-dev`, Google Auth RBAC, Design System MEA ASTRA, i18n IT/EN, PWA Auto-Update `VersionService`, Mailing List standalone nel footer e utility Super Admin `Clona PROD -> DEV`.
