# MEA ASTRA — Guida Go-Live `v1.0.0` (DNS `mea-astra.com`, Email Resend & Setup Barbara)

Questa guida raccoglie i passaggi operativi rapidi per completare lo switch finale dal vecchio sito Squarespace e attivare i servizi opzionali post-lancio.

---

## 1. Stato attuale degli ambienti (Live)

| Ambiente | URL Live | Database Firestore | Storage Prefix | Stato |
|---|---|---|---|---|
| **Produzione (PROD)** | `https://mea-astra.web.app` | `(default)` (`europe-west8`) | `prod/` | Live `v1.0.0` — indicizzabile Google |
| **Sviluppo / Test (DEV)** | `https://mea-astra-dev.web.app` | `mea-astra-dev` (`europe-west8`) | `dev/` | Live `v1.0.0` — bloccato con `X-Robots-Tag: noindex, nofollow` |

Account autorizzati nel Backoffice (`/admin`):
- **Admin Titolare**: `mea.astra.ceramic@gmail.com`
- **Super Admin (Tecnico)**: `giradischi666@gmail.com`

---

## 2. Configurazione iniziale rapida per Barbara (Backoffice)

Accedi su `https://mea-astra.web.app/admin` (o su `www.mea-astra.com/admin` dopo lo switch DNS) con Google (`mea.astra.ceramic@gmail.com`):

1. **Inserire IBAN e link Satispay**
   - Vai in **Catalogo & Foto → Impostazioni**.
   - Compila *Intestatario Bonifico*, *IBAN*, *Link Satispay* (opzionale) e *Nota causale*.
   - Clicca **Salva Impostazioni**: verranno mostrati automaticamente con pulsante **Copia IBAN** nella conferma di Ordini, Corsi e Buoni Regalo.
2. **Aprire le prime date dei Corsi**
   - Vai in **Corsi & Calendario → Calendario Slot**.
   - Seleziona uno o più giorni o usa il generatore ricorrente (es. ogni Sabato/Domenica) per aprire i primi slot prenotabili dai clienti.
3. **Verificare i 7 prodotti iniziali & aggiungere nuove foto**
   - In **Catalogo & Foto**, i 7 pezzi iniziali e le 2 categorie radice (*Oggetti domestici*, *Sculture*) sono già caricati in Produzione.
   - Puoi aggiungere altre foto dello stesso pezzo tramite **Photo Studio AI** (appareranno nella nuova **Galleria multifoto + Zoom Lightbox** dell'Archivio).

---

## 3. Switch del Dominio Custom `www.mea-astra.com` (quando sei pronto)

La webapp in Produzione è già attiva e servita su `https://mea-astra.web.app` (SSL automatico). Quando vuoi spostare `www.mea-astra.com` da Squarespace a Firebase Hosting senza downtime:

1. Apri **Firebase Console → Progetto `mea-astra` → Hosting → sito `mea-astra`**.
2. Clicca **Aggiungi dominio personalizzato** e inserisci:
   - `www.mea-astra.com` (dominio primario, oppure redirect da apex `mea-astra.com` -> `www.mea-astra.com`).
3. Firebase ti mostrerà:
   - Un record **`TXT`** di verifica proprietà (da aggiungere una volta sola nel pannello DNS del registrar di `mea-astra.com`).
   - 1 o 2 record **`A`** (indirizzi IP Firebase Hosting) da impostare al posto dei vecchi record `A` / `CNAME` di Squarespace per `@` e `www`.
4. **Non toccare eventuali record `MX` / `TXT SPF/DKIM` della posta esistente!**
5. Attendi 15–60 minuti per il provisioning automatico del certificato SSL gratuito su Firebase.
6. Anche se il dominio è già autorizzato su Firebase Auth (`mea-astra.com` e `www.mea-astra.com`), fai un test rapido di accesso `/admin` da `https://www.mea-astra.com/admin` subito dopo lo switch.

---

## 4. Attivazione Email Automatiche con Resend (Post-Lancio)

Tutte e 6 le Cloud Functions (`europe-west8`) sono già deployate e attive; finché `RESEND_API_KEY` non è impostata restituiscono senza errori il flag `emailSent: false` e tutti i flussi continuano via WhatsApp + Backoffice. Quando vorrai attivare le email automatiche:

1. Crea un account su [resend.com](https://resend.com) e verifica il dominio `mea-astra.com` (inserendo i record DNS DKIM/SPF richiesti).
2. Genera una API Key Resend (`re_...`).
3. Imposta la secret su Firebase Cloud Functions v2 e ridistribuisci le functions:
   ```powershell
   npx firebase functions:secrets:set RESEND_API_KEY --project mea-astra
   npx firebase deploy --only functions --project mea-astra
   ```
4. Opzionale — se vuoi personalizzare il mittente (`"MEA ASTRA <studio@mea-astra.com>"`), aggiorna `RESEND_FROM_EMAIL` nelle variabili ambiente di Cloud Run / Functions `europe-west8`.

---

## 5. Sincronizzazione Calendari Apple & Google Calendar

1. Vai in **Corsi & Calendario → Email & Sync Calendari**.
2. Copia il link privato **Feed iCal (.ics)**.
3. Su **Apple Calendar** (Mac/iPhone): *File → Nuova iscrizione calendario* ed incolla l'URL.
4. Su **Google Calendar**: *Altri calendari (+) → Da URL* ed incolla l'URL.
