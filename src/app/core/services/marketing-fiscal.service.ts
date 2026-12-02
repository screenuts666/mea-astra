import { Injectable, inject, signal } from '@angular/core';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import { environment } from '../../../environments/environment';
import { AppLang } from '../i18n/translations';
import { FiscalRecordRow, NewsletterSubscriberDoc } from '../models/m4.models';
import { FirebaseService } from './firebase.service';

/**
 * Manages Backoffice Mailing List (subscribers CRUD, CSV export, Resend campaign sending)
 * and the Fiscal Sales Ledger (`fiscal_ledger` consolidation + CSV / Excel accountant export).
 */
@Injectable({ providedIn: 'root' })
export class MarketingFiscalService {
  private readonly firebase = inject(FirebaseService);

  readonly subscribers = signal<readonly NewsletterSubscriberDoc[]>([]);
  readonly fiscalRows = signal<readonly FiscalRecordRow[]>([]);
  readonly loadingSubscribers = signal<boolean>(false);
  readonly loadingFiscal = signal<boolean>(false);

  async loadSubscribers(): Promise<void> {
    this.loadingSubscribers.set(true);
    try {
      const snap = await getDocs(
        query(collection(this.firebase.db, 'newsletter_subscribers'), orderBy('createdAt', 'desc')),
      );
      this.subscribers.set(
        snap.docs.map((d) => {
          const raw = d.data();
          const created = raw['createdAt'] as { toMillis?: () => number } | undefined;
          const src = raw['source'];
          return {
            id: d.id,
            email: typeof raw['email'] === 'string' ? raw['email'] : '',
            name: typeof raw['name'] === 'string' ? raw['name'] : null,
            status: raw['status'] === 'unsubscribed' ? 'unsubscribed' : 'subscribed',
            source: src === 'order' || src === 'course' ? src : 'standalone',
            lang: raw['lang'] === 'en' ? 'en' : 'it',
            unsubscribeToken:
              typeof raw['unsubscribeToken'] === 'string' ? raw['unsubscribeToken'] : '',
            createdAtMs: typeof created?.toMillis === 'function' ? created.toMillis() : Date.now(),
          };
        }),
      );
    } finally {
      this.loadingSubscribers.set(false);
    }
  }

  async addManualSubscriber(email: string, name: string, lang: AppLang): Promise<void> {
    const cleanEmail = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) return;
    await addDoc(collection(this.firebase.db, 'newsletter_subscribers'), {
      email: cleanEmail,
      name: name.trim() || null,
      status: 'subscribed',
      source: 'standalone',
      lang,
      consentVersion: '1.0',
      unsubscribeToken: this.createToken(),
      createdAt: serverTimestamp(),
    });
    await this.loadSubscribers();
  }

  async toggleSubscriberStatus(sub: NewsletterSubscriberDoc): Promise<void> {
    const nextStatus = sub.status === 'subscribed' ? 'unsubscribed' : 'subscribed';
    await updateDoc(doc(this.firebase.db, 'newsletter_subscribers', sub.id), {
      status: nextStatus,
      updatedAt: serverTimestamp(),
    });
    this.subscribers.set(
      this.subscribers().map((s) => (s.id === sub.id ? { ...s, status: nextStatus } : s)),
    );
  }

  async deleteSubscriber(id: string): Promise<void> {
    await deleteDoc(doc(this.firebase.db, 'newsletter_subscribers', id));
    this.subscribers.set(this.subscribers().filter((s) => s.id !== id));
  }

  async sendCampaign(input: {
    subject: string;
    bodyText: string;
    targetLang: 'all' | 'it' | 'en';
    targetSource: 'all' | 'standalone' | 'order' | 'course';
  }): Promise<{ ok: boolean; emailSent: boolean; recipientCount: number }> {
    const user = this.firebase.auth.currentUser;
    const idToken = user ? await user.getIdToken() : '';
    const res = await fetch('/api/send-newsletter', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${idToken}`,
      },
      body: JSON.stringify({
        env: environment.envName === 'DEV' ? 'dev' : 'prod',
        ...input,
      }),
    });

    if (!res.ok) {
      return { ok: false, emailSent: false, recipientCount: 0 };
    }
    const json = (await res.json()) as {
      ok?: boolean;
      emailSent?: boolean;
      recipientCount?: number;
    };
    return {
      ok: json.ok === true,
      emailSent: json.emailSent === true,
      recipientCount: json.recipientCount ?? 0,
    };
  }

  exportSubscribersCsv(list: readonly NewsletterSubscriberDoc[]): void {
    const headers = ['Email', 'Nome', 'Stato', 'Origine', 'Lingua', 'Data Iscrizione'];
    const rows = list.map((s) => [
      s.email,
      s.name ?? '',
      s.status,
      s.source,
      s.lang,
      new Date(s.createdAtMs).toISOString().slice(0, 10),
    ]);
    const csv = this.toCsvString(headers, rows);
    this.triggerDownload('mea-astra-mailing-list.csv', `\uFEFF${csv}`, 'text/csv;charset=utf-8;');
  }

  /**
   * Unifies Orders, Course Bookings, and Gift Cards alongside persisted `fiscal_ledger`
   * progressives into a chronological accounting table.
   */
  async loadFiscalRecords(): Promise<void> {
    this.loadingFiscal.set(true);
    try {
      const [ordersSnap, bookingsSnap, giftsSnap, ledgerSnap] = await Promise.all([
        getDocs(query(collection(this.firebase.db, 'orders'), orderBy('createdAt', 'desc'))),
        getDocs(query(collection(this.firebase.db, 'bookings'), orderBy('createdAt', 'desc'))),
        getDocs(query(collection(this.firebase.db, 'gift_cards'), orderBy('createdAt', 'desc'))),
        getDocs(collection(this.firebase.db, 'fiscal_ledger')),
      ]);

      const ledgerByKey = new Map<string, string>();
      for (const d of ledgerSnap.docs) {
        const raw = d.data();
        const prog = raw['fiscalProgressive'];
        if (typeof prog === 'string') {
          ledgerByKey.set(d.id, prog);
        }
      }

      const rows: FiscalRecordRow[] = [];

      for (const d of ordersSnap.docs) {
        const raw = d.data();
        const cust = (raw['customer'] as Record<string, unknown> | undefined) ?? {};
        const ms = this.extractMs(raw['createdAt']);
        const items = Array.isArray(raw['items']) ? raw['items'] : [];
        const summary = items
          .map((i) => {
            const r = i as Record<string, unknown>;
            return `${String(r['quantity'] ?? 1)}x ${String(r['name'] ?? '')}`;
          })
          .join(', ');

        rows.push({
          id: `order_${d.id}`,
          sourceType: 'order',
          sourceDocId: d.id,
          referenceCode: typeof raw['orderNumber'] === 'string' ? raw['orderNumber'] : d.id,
          fiscalProgressive: ledgerByKey.get(`order_${d.id}`),
          dateIso: new Date(ms).toISOString().slice(0, 10),
          createdAtMs: ms,
          customerName: typeof cust['fullName'] === 'string' ? cust['fullName'] : '',
          customerEmail: typeof cust['email'] === 'string' ? cust['email'] : '',
          description: `Ordine prodotti: ${summary || 'Ceramiche'}`,
          amountEur: typeof raw['totalEur'] === 'number' ? raw['totalEur'] : 0,
          paymentMethod: typeof raw['paymentMethod'] === 'string' ? raw['paymentMethod'] : '',
          paymentStatus: typeof raw['paymentStatus'] === 'string' ? raw['paymentStatus'] : 'pending',
          fulfillmentStatus: typeof raw['orderStatus'] === 'string' ? raw['orderStatus'] : 'new',
        });
      }

      for (const d of bookingsSnap.docs) {
        const raw = d.data();
        const cust = (raw['customer'] as Record<string, unknown> | undefined) ?? {};
        const ms = this.extractMs(raw['createdAt']);
        rows.push({
          id: `booking_${d.id}`,
          sourceType: 'booking',
          sourceDocId: d.id,
          referenceCode: typeof raw['bookingCode'] === 'string' ? raw['bookingCode'] : d.id,
          fiscalProgressive: ledgerByKey.get(`booking_${d.id}`),
          dateIso: new Date(ms).toISOString().slice(0, 10),
          createdAtMs: ms,
          customerName: typeof cust['fullName'] === 'string' ? cust['fullName'] : '',
          customerEmail: typeof cust['email'] === 'string' ? cust['email'] : '',
          description: `Corso: ${String(raw['courseTitleIt'] ?? '')} (${String(raw['dateIso'] ?? '')})`,
          amountEur: typeof raw['totalEur'] === 'number' ? raw['totalEur'] : 0,
          paymentMethod: typeof raw['paymentMethod'] === 'string' ? raw['paymentMethod'] : '',
          paymentStatus: typeof raw['paymentStatus'] === 'string' ? raw['paymentStatus'] : 'pending',
          fulfillmentStatus:
            typeof raw['pieceStatus'] === 'string' ? raw['pieceStatus'] : 'working',
        });
      }

      for (const d of giftsSnap.docs) {
        const raw = d.data();
        const ms = this.extractMs(raw['createdAt']);
        rows.push({
          id: `gift_${d.id}`,
          sourceType: 'gift_card',
          sourceDocId: d.id,
          referenceCode: typeof raw['code'] === 'string' ? raw['code'] : d.id,
          fiscalProgressive: ledgerByKey.get(`gift_${d.id}`),
          dateIso: new Date(ms).toISOString().slice(0, 10),
          createdAtMs: ms,
          customerName: typeof raw['buyerName'] === 'string' ? raw['buyerName'] : '',
          customerEmail: typeof raw['buyerEmail'] === 'string' ? raw['buyerEmail'] : '',
          description: `Buono Regalo: ${String(raw['experienceTitle'] ?? '')} (per ${String(raw['recipientName'] ?? '')})`,
          amountEur: typeof raw['amountEur'] === 'number' ? raw['amountEur'] : 0,
          paymentMethod: 'manual_or_studio',
          paymentStatus: typeof raw['paymentStatus'] === 'string' ? raw['paymentStatus'] : 'pending',
          fulfillmentStatus: typeof raw['status'] === 'string' ? raw['status'] : 'pending',
        });
      }

      rows.sort((a, b) => b.createdAtMs - a.createdAtMs);
      this.fiscalRows.set(rows);
    } finally {
      this.loadingFiscal.set(false);
    }
  }

  /**
   * Assigns missing progressive fiscal IDs (`MA-FIS-YYYY-NNNN`) and snapshots records
   * into Firestore `fiscal_ledger` for immutable accountant traceability.
   */
  async consolidateToFiscalLedger(): Promise<number> {
    const allAsc = [...this.fiscalRows()].sort((a, b) => a.createdAtMs - b.createdAtMs);
    const counters = new Map<string, number>();

    for (const r of allAsc) {
      if (r.fiscalProgressive) {
        const year = r.dateIso.slice(0, 4) || String(new Date().getFullYear());
        const num = Number.parseInt(r.fiscalProgressive.split('-').pop() ?? '0', 10) || 0;
        counters.set(year, Math.max(counters.get(year) ?? 0, num));
      }
    }

    const batch = writeBatch(this.firebase.db);
    let written = 0;

    for (const r of allAsc) {
      const year = r.dateIso.slice(0, 4) || String(new Date().getFullYear());
      let prog = r.fiscalProgressive;
      if (!prog) {
        const nextNum = (counters.get(year) ?? 0) + 1;
        counters.set(year, nextNum);
        prog = `MA-FIS-${year}-${String(nextNum).padStart(4, '0')}`;
      }

      batch.set(
        doc(this.firebase.db, 'fiscal_ledger', r.id),
        {
          fiscalProgressive: prog,
          sourceType: r.sourceType,
          sourceDocId: r.sourceDocId,
          referenceCode: r.referenceCode,
          dateIso: r.dateIso,
          customerName: r.customerName,
          customerEmail: r.customerEmail,
          description: r.description,
          amountEur: r.amountEur,
          paymentMethod: r.paymentMethod,
          paymentStatus: r.paymentStatus,
          fulfillmentStatus: r.fulfillmentStatus,
          consolidatedAt: serverTimestamp(),
        },
        { merge: true },
      );
      written += 1;
    }

    if (written > 0) {
      await batch.commit();
      await this.loadFiscalRecords();
    }
    return written;
  }

  exportFiscalCsv(rows: readonly FiscalRecordRow[]): void {
    const headers = [
      'Progressivo Fiscale',
      'Riferimento',
      'Data',
      'Tipologia',
      'Cliente',
      'Email',
      'Descrizione',
      'Totale EUR',
      'Metodo Pagamento',
      'Stato Pagamento',
      'Stato Evasione',
    ];
    const dataRows = rows.map((r) => [
      r.fiscalProgressive ?? 'DA CONSOLIDARE',
      r.referenceCode,
      r.dateIso,
      r.sourceType,
      r.customerName,
      r.customerEmail,
      r.description,
      r.amountEur.toFixed(2).replace('.', ','),
      r.paymentMethod,
      r.paymentStatus,
      r.fulfillmentStatus,
    ]);
    const csv = this.toCsvString(headers, dataRows);
    this.triggerDownload(
      `mea-astra-registro-fiscale-${new Date().toISOString().slice(0, 10)}.csv`,
      `\uFEFF${csv}`,
      'text/csv;charset=utf-8;',
    );
  }

  exportFiscalExcel(rows: readonly FiscalRecordRow[]): void {
    const escapeXml = (s: string) =>
      s
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');

    const headers = [
      'Progressivo Fiscale',
      'Riferimento',
      'Data',
      'Tipologia',
      'Cliente',
      'Email',
      'Descrizione',
      'Totale EUR',
      'Metodo Pagamento',
      'Stato Pagamento',
    ];

    const headerXml = `<Row>${headers.map((h) => `<Cell><Data ss:Type="String">${escapeXml(h)}</Data></Cell>`).join('')}</Row>`;
    const bodyXml = rows
      .map(
        (r) =>
          `<Row>` +
          `<Cell><Data ss:Type="String">${escapeXml(r.fiscalProgressive ?? 'DA CONSOLIDARE')}</Data></Cell>` +
          `<Cell><Data ss:Type="String">${escapeXml(r.referenceCode)}</Data></Cell>` +
          `<Cell><Data ss:Type="String">${escapeXml(r.dateIso)}</Data></Cell>` +
          `<Cell><Data ss:Type="String">${escapeXml(r.sourceType)}</Data></Cell>` +
          `<Cell><Data ss:Type="String">${escapeXml(r.customerName)}</Data></Cell>` +
          `<Cell><Data ss:Type="String">${escapeXml(r.customerEmail)}</Data></Cell>` +
          `<Cell><Data ss:Type="String">${escapeXml(r.description)}</Data></Cell>` +
          `<Cell><Data ss:Type="Number">${r.amountEur}</Data></Cell>` +
          `<Cell><Data ss:Type="String">${escapeXml(r.paymentMethod)}</Data></Cell>` +
          `<Cell><Data ss:Type="String">${escapeXml(r.paymentStatus)}</Data></Cell>` +
          `</Row>`,
      )
      .join('');

    const xls =
      `<?xml version="1.0" encoding="UTF-8"?>` +
      `<?mso-application progid="Excel.Sheet"?>` +
      `<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">` +
      `<Worksheet ss:Name="Registro Fiscale"><Table>${headerXml}${bodyXml}</Table></Worksheet></Workbook>`;

    this.triggerDownload(
      `mea-astra-registro-fiscale-${new Date().toISOString().slice(0, 10)}.xls`,
      xls,
      'application/vnd.ms-excel;charset=utf-8;',
    );
  }

  private extractMs(val: unknown): number {
    const ts = val as { toMillis?: () => number } | undefined;
    return typeof ts?.toMillis === 'function' ? ts.toMillis() : Date.now();
  }

  private toCsvString(headers: readonly string[], rows: readonly (readonly string[])[]): string {
    const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
    return [headers.map(esc).join(';'), ...rows.map((r) => r.map(esc).join(';'))].join('\r\n');
  }

  private triggerDownload(filename: string, content: string, mime: string): void {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  private createToken(): string {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID().replace(/-/g, '');
    }
    return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 14)}`;
  }
}
