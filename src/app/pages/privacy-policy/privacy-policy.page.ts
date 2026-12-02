import { CommonModule } from '@angular/common';
import { Component, effect, inject } from '@angular/core';
import { IonContent } from '@ionic/angular';
import { I18nService } from '../../core/services/i18n.service';
import { SeoService } from '../../core/services/seo.service';
import { SiteFooterComponent } from '../../shared/components/site-footer.component';
import { SiteHeaderComponent } from '../../shared/components/site-header.component';
import { UpdateBannerComponent } from '../../shared/components/update-banner.component';

@Component({
  selector: 'app-privacy-policy-page',
  standalone: true,
  imports: [
    CommonModule,
    IonContent,
    UpdateBannerComponent,
    SiteHeaderComponent,
    SiteFooterComponent,
  ],
  template: `
    <ion-content>
      <app-update-banner />
      <app-site-header />

      <main class="ma-section">
        <div class="ma-container ma-legal">
          <p class="ma-eyebrow">GDPR · INFORMATIVA PRIVACY</p>
          @if (i18n.lang() === 'it') {
            <h1 class="ma-h1">Informativa sulla Privacy</h1>
            <p class="ma-body">
              Ai sensi del Regolamento (UE) 2016/679 (GDPR) e del D.Lgs. 196/2003 (Codice Privacy),
              questa informativa descrive il trattamento dei dati personali raccolti tramite la web
              app <strong>MEA ASTRA</strong>.
            </p>

            <h2 class="ma-h3">1. Titolare del Trattamento</h2>
            <p class="ma-body">
              <strong>MEA ASTRA — Studio di Ceramica di Barbara Muratori</strong><br />
              Via Giuseppe Cei 23, 00176 Roma (RM)<br />
              Email: mea.astra.ceramic&#64;gmail.com · Tel: +39 389 551 9583
            </p>

            <h2 class="ma-h3">2. Finalità e Base Giuridica</h2>
            <p class="ma-body">
              <strong>Prenotazioni corsi e richieste d’ordine:</strong> esecuzione di misure
              precontrattuali/contrattuali (art. 6.1.b GDPR) e adempimenti contabili/fiscali (art.
              6.1.c GDPR).<br />
              <strong>Mailing List &amp; Promozioni Stagionali:</strong> consenso espresso tramite
              iscrizione autonoma (art. 6.1.a GDPR) oppure regime di <em>soft spam</em> verso
              clienti esistenti per prodotti/corsi analoghi (art. 130 c.4 Codice Privacy), con
              facoltà di opposizione e disiscrizione immediata con 1 click in ogni email.
            </p>

            <h2 class="ma-h3">3. Responsabili Tecnici &amp; Conservazione</h2>
            <p class="ma-body">
              I dati sono ospitati su infrastruttura cloud Google Firebase (regione europea
              <code>europe-west8</code> Milano) e inviati per comunicazioni transazionali/newsletter
              tramite Resend. I dati fiscali sono conservati per i termini di legge; gli iscritti
              alla mailing list fino a revoca del consenso.
            </p>

            <h2 class="ma-h3">4. Diritti dell’Interessato</h2>
            <p class="ma-body">
              Puoi richiedere accesso, rettifica, cancellazione, limitazione o portabilità dei tuoi
              dati scrivendo a <strong>mea.astra.ceramic&#64;gmail.com</strong>.
            </p>
          } @else {
            <h1 class="ma-h1">Privacy Policy</h1>
            <p class="ma-body">
              Pursuant to Regulation (EU) 2016/679 (GDPR), this policy describes how personal data
              are processed through the <strong>MEA ASTRA</strong> web application.
            </p>

            <h2 class="ma-h3">1. Data Controller</h2>
            <p class="ma-body">
              <strong>MEA ASTRA — Ceramic Studio by Barbara Muratori</strong><br />
              Via Giuseppe Cei 23, 00176 Rome, Italy<br />
              Email: mea.astra.ceramic&#64;gmail.com · Phone: +39 389 551 9583
            </p>

            <h2 class="ma-h3">2. Purposes &amp; Legal Basis</h2>
            <p class="ma-body">
              <strong>Course bookings and order requests:</strong> contract performance (Art. 6.1.b
              GDPR) and legal/tax obligations (Art. 6.1.c GDPR).<br />
              <strong>Mailing list &amp; seasonal promotions:</strong> explicit opt-in consent (Art.
              6.1.a GDPR) or customer soft-spam for similar studio offerings, always with a 1-click
              unsubscribe option in every message.
            </p>

            <h2 class="ma-h3">3. Infrastructure &amp; Rights</h2>
            <p class="ma-body">
              Data are stored on Google Firebase (EU region <code>europe-west8</code> Milan) and
              transactional emails are delivered via Resend. You may exercise your GDPR rights
              (access, rectification, erasure) anytime by emailing
              <strong>mea.astra.ceramic&#64;gmail.com</strong>.
            </p>
          }
        </div>
      </main>

      <app-site-footer />
    </ion-content>
  `,
  styles: [
    `
      .ma-legal {
        max-width: 780px;

        .ma-h3 {
          margin-top: 2rem;
        }
      }
    `,
  ],
})
export class PrivacyPolicyPage {
  readonly i18n = inject(I18nService);
  private readonly seo = inject(SeoService);

  constructor() {
    effect(() => {
      const lang = this.i18n.lang();
      this.seo.updatePage({
        title: 'Privacy Policy',
        description:
          lang === 'en'
            ? 'GDPR Privacy Policy for MEA ASTRA ceramic studio and workshops in Rome.'
            : 'Informativa sulla Privacy GDPR di MEA ASTRA — studio di ceramica artigianale a Roma.',
        path: '/privacy-policy',
        lang,
      });
    });
  }
}
