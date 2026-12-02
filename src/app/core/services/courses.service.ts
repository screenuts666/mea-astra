import { Injectable, inject, signal } from '@angular/core';
import {
  DocumentData,
  addDoc,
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
  writeBatch,
} from 'firebase/firestore';
import { COURSES_SEED, CourseSeedItem } from '../data/catalog-seed.data';
import { LocalizedText } from '../i18n/translations';
import {
  CalendarNotificationConfig,
  CourseDoc,
  CourseSlotDoc,
  DEFAULT_NOTIFICATION_CONFIG,
  SlotStatus,
} from '../models/courses.models';
import { FirebaseService } from './firebase.service';

/**
 * Manages courses, Airbnb-style calendar slots, and notification/iCal configuration
 * from Firestore (`mea-astra-dev` in DEV or `(default)` in PROD).
 */
@Injectable({ providedIn: 'root' })
export class CoursesService {
  private readonly firebase = inject(FirebaseService);

  readonly courses = signal<readonly CourseDoc[]>(this.mapSeedCourses());
  readonly slots = signal<readonly CourseSlotDoc[]>([]);
  readonly notificationConfig = signal<CalendarNotificationConfig>(DEFAULT_NOTIFICATION_CONFIG);

  readonly loading = signal<boolean>(false);
  readonly loadedFromFirestore = signal<boolean>(false);
  readonly seeding = signal<boolean>(false);
  readonly seedProgress = signal<string>('');

  constructor() {
    void this.refresh();
  }

  async refresh(): Promise<void> {
    this.loading.set(true);
    try {
      const [coursesSnap, slotsSnap] = await Promise.all([
        getDocs(query(collection(this.firebase.db, 'courses'), orderBy('sortOrder', 'asc'))),
        getDocs(query(collection(this.firebase.db, 'course_slots'), orderBy('dateIso', 'asc'))),
      ]);

      if (!coursesSnap.empty) {
        this.courses.set(coursesSnap.docs.map((d) => this.deserializeCourse(d.id, d.data())));
        this.loadedFromFirestore.set(true);
      } else {
        this.courses.set(this.mapSeedCourses());
        this.loadedFromFirestore.set(false);
      }

      this.slots.set(
        slotsSnap.docs
          .map((d) => this.deserializeSlot(d.id, d.data()))
          .sort((a, b) =>
            a.dateIso === b.dateIso
              ? a.startTime.localeCompare(b.startTime)
              : a.dateIso.localeCompare(b.dateIso),
          ),
      );
    } catch {
      if (!this.loadedFromFirestore()) {
        this.courses.set(this.mapSeedCourses());
      }
    } finally {
      this.loading.set(false);
    }
  }

  async loadNotificationConfig(): Promise<void> {
    try {
      const snap = await getDoc(doc(this.firebase.db, 'app_config', 'notifications'));
      if (!snap.exists()) {
        this.notificationConfig.set(DEFAULT_NOTIFICATION_CONFIG);
        return;
      }
      const d = snap.data();
      const rawEmails = Array.isArray(d['adminNotificationEmails'])
        ? d['adminNotificationEmails'].filter((e): e is string => typeof e === 'string')
        : [...DEFAULT_NOTIFICATION_CONFIG.adminNotificationEmails];
      this.notificationConfig.set({
        adminNotificationEmails: rawEmails.length > 0 ? rawEmails : ['mea.astra.ceramic@gmail.com'],
        senderEmail:
          typeof d['senderEmail'] === 'string' && d['senderEmail'].length > 0
            ? d['senderEmail']
            : DEFAULT_NOTIFICATION_CONFIG.senderEmail,
        icalFeedToken: typeof d['icalFeedToken'] === 'string' ? d['icalFeedToken'] : '',
      });
    } catch {
      // Non-admin contexts cannot read app_config/notifications; ignore gracefully
    }
  }

  async saveNotificationConfig(config: CalendarNotificationConfig): Promise<void> {
    const token = config.icalFeedToken.trim() || this.createRandomToken();
    const cleanEmails = config.adminNotificationEmails
      .map((e) => e.trim().toLowerCase())
      .filter((e) => e.includes('@'));

    const payload: CalendarNotificationConfig = {
      adminNotificationEmails:
        cleanEmails.length > 0 ? cleanEmails : ['mea.astra.ceramic@gmail.com'],
      senderEmail: config.senderEmail.trim() || DEFAULT_NOTIFICATION_CONFIG.senderEmail,
      icalFeedToken: token,
    };

    await setDoc(
      doc(this.firebase.db, 'app_config', 'notifications'),
      {
        ...payload,
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );
    this.notificationConfig.set(payload);
  }

  async regenerateIcalToken(): Promise<string> {
    const nextToken = this.createRandomToken();
    const current = this.notificationConfig();
    await this.saveNotificationConfig({ ...current, icalFeedToken: nextToken });
    return nextToken;
  }

  async saveCourse(course: Omit<CourseDoc, 'id'> & { id?: string }): Promise<string> {
    const id = course.id?.trim() || this.slugify(course.slug || course.title.it);
    await setDoc(
      doc(this.firebase.db, 'courses', id),
      {
        slug: this.slugify(course.slug || course.title.it),
        badge: course.badge,
        title: course.title,
        duration: course.duration,
        durationMinutes: Number(course.durationMinutes),
        priceEur: Number(course.priceEur),
        lessonsCount: Math.max(1, Math.round(course.lessonsCount)),
        hasAperitivo: course.hasAperitivo,
        active: course.active,
        sortOrder: Number(course.sortOrder),
        description: course.description,
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );
    await this.refresh();
    return id;
  }

  async deleteCourse(id: string): Promise<void> {
    await deleteDoc(doc(this.firebase.db, 'courses', id));
    await this.refresh();
  }

  async saveSlot(slot: Omit<CourseSlotDoc, 'id' | 'bookedCount'> & { id?: string; bookedCount?: number }): Promise<string> {
    const payload = {
      dateIso: slot.dateIso,
      startTime: slot.startTime,
      endTime: slot.endTime,
      courseId: slot.courseId || null,
      maxCapacity: Math.max(1, Math.round(slot.maxCapacity)),
      bookedCount: Math.max(0, Math.round(slot.bookedCount ?? 0)),
      status: slot.status,
      note: slot.note?.trim() ?? '',
      updatedAt: serverTimestamp(),
    };

    if (slot.id) {
      await setDoc(doc(this.firebase.db, 'course_slots', slot.id), payload, { merge: true });
      await this.refresh();
      return slot.id;
    }

    const ref = await addDoc(collection(this.firebase.db, 'course_slots'), payload);
    await this.refresh();
    return ref.id;
  }

  async toggleSlotStatus(slot: CourseSlotDoc, nextStatus: SlotStatus): Promise<void> {
    await updateDoc(doc(this.firebase.db, 'course_slots', slot.id), {
      status: nextStatus,
      updatedAt: serverTimestamp(),
    });
    await this.refresh();
  }

  async deleteSlot(slotId: string): Promise<void> {
    await deleteDoc(doc(this.firebase.db, 'course_slots', slotId));
    await this.refresh();
  }

  async bulkCreateSlots(input: {
    startDateIso: string;
    weeks: number;
    weekdays: readonly number[]; // 0 Sun .. 6 Sat
    startTime: string;
    endTime: string;
    maxCapacity: number;
    courseId: string | null;
  }): Promise<number> {
    const start = new Date(`${input.startDateIso}T12:00:00`);
    if (Number.isNaN(start.getTime())) {
      return 0;
    }

    const totalDays = Math.max(1, input.weeks) * 7;
    const weekdaySet = new Set(input.weekdays);
    const batch = writeBatch(this.firebase.db);
    let created = 0;

    for (let i = 0; i < totalDays; i += 1) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      if (!weekdaySet.has(d.getDay())) {
        continue;
      }
      const dateIso = d.toISOString().slice(0, 10);
      const slotRef = doc(collection(this.firebase.db, 'course_slots'));
      batch.set(slotRef, {
        dateIso,
        startTime: input.startTime,
        endTime: input.endTime,
        courseId: input.courseId || null,
        maxCapacity: Math.max(1, input.maxCapacity),
        bookedCount: 0,
        status: 'open',
        note: '',
        updatedAt: serverTimestamp(),
      });
      created += 1;
    }

    if (created > 0) {
      await batch.commit();
      await this.refresh();
    }
    return created;
  }

  /**
   * Idempotently seeds the 3 authentic courses, sample open calendar slots for the next 21 days,
   * and default notification + iCal token config.
   */
  async seedInitialCoursesAndSlots(): Promise<{ coursesCount: number; slotsCreated: number }> {
    this.seeding.set(true);
    this.seedProgress.set('Scrittura corsi su Firestore...');
    try {
      const seedCourses = this.mapSeedCourses();
      for (const c of seedCourses) {
        await setDoc(
          doc(this.firebase.db, 'courses', c.id),
          {
            slug: c.slug,
            badge: c.badge,
            title: c.title,
            duration: c.duration,
            durationMinutes: c.durationMinutes,
            priceEur: c.priceEur,
            lessonsCount: c.lessonsCount,
            hasAperitivo: c.hasAperitivo,
            active: c.active,
            sortOrder: c.sortOrder,
            description: c.description,
            updatedAt: serverTimestamp(),
          },
          { merge: true },
        );
      }

      let slotsCreated = 0;
      const existingSlots = await getDocs(collection(this.firebase.db, 'course_slots'));
      if (existingSlots.empty) {
        this.seedProgress.set('Creazione slot calendario iniziali (prossime 3 settimane)...');
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);
        const startIso = tomorrow.toISOString().slice(0, 10);
        slotsCreated = await this.bulkCreateSlots({
          startDateIso: startIso,
          weeks: 3,
          weekdays: [4, 6], // Giovedì e Sabato
          startTime: '18:00',
          endTime: '20:00',
          maxCapacity: 6,
          courseId: null,
        });
      }

      this.seedProgress.set('Configurazione token iCal & notifiche admin...');
      await this.loadNotificationConfig();
      if (!this.notificationConfig().icalFeedToken) {
        await this.saveNotificationConfig({
          ...this.notificationConfig(),
          icalFeedToken: this.createRandomToken(),
        });
      }

      await this.refresh();
      this.seedProgress.set('Corsi e calendario inizializzati!');
      return { coursesCount: seedCourses.length, slotsCreated };
    } finally {
      this.seeding.set(false);
    }
  }

  getUpcomingSlotsForCourse(courseId: string): readonly CourseSlotDoc[] {
    const todayIso = new Date().toISOString().slice(0, 10);
    return this.slots().filter(
      (s) =>
        s.status === 'open' &&
        s.dateIso >= todayIso &&
        s.maxCapacity - s.bookedCount > 0 &&
        (s.courseId === null || s.courseId === courseId),
    );
  }

  private mapSeedCourses(): CourseDoc[] {
    return COURSES_SEED.map((c: CourseSeedItem, idx: number) => ({
      id: c.id,
      slug: c.slug,
      badge: c.badge,
      title: c.title,
      duration: c.duration,
      durationMinutes: c.hasAperitivo ? 180 : 120,
      priceEur: c.priceEur,
      lessonsCount: c.lessonsCount,
      hasAperitivo: c.hasAperitivo,
      active: true,
      sortOrder: idx + 1,
      description: c.description,
    }));
  }

  private deserializeCourse(id: string, raw: DocumentData): CourseDoc {
    return {
      id,
      slug: typeof raw['slug'] === 'string' ? raw['slug'] : id,
      badge: this.asLocalized(raw['badge'], 'CORSO'),
      title: this.asLocalized(raw['title'], id),
      duration: this.asLocalized(raw['duration'], '2 ore · Roma'),
      durationMinutes: typeof raw['durationMinutes'] === 'number' ? raw['durationMinutes'] : 120,
      priceEur: typeof raw['priceEur'] === 'number' ? raw['priceEur'] : 45,
      lessonsCount: typeof raw['lessonsCount'] === 'number' ? raw['lessonsCount'] : 1,
      hasAperitivo: raw['hasAperitivo'] === true,
      active: raw['active'] !== false,
      sortOrder: typeof raw['sortOrder'] === 'number' ? raw['sortOrder'] : 99,
      description: this.asLocalized(raw['description'], ''),
    };
  }

  private deserializeSlot(id: string, raw: DocumentData): CourseSlotDoc {
    const statusVal = raw['status'];
    const status: SlotStatus =
      statusVal === 'open' || statusVal === 'closed' || statusVal === 'blocked'
        ? statusVal
        : 'open';

    return {
      id,
      dateIso: typeof raw['dateIso'] === 'string' ? raw['dateIso'] : '2026-12-01',
      startTime: typeof raw['startTime'] === 'string' ? raw['startTime'] : '18:00',
      endTime: typeof raw['endTime'] === 'string' ? raw['endTime'] : '20:00',
      courseId: typeof raw['courseId'] === 'string' ? raw['courseId'] : null,
      maxCapacity: typeof raw['maxCapacity'] === 'number' ? raw['maxCapacity'] : 6,
      bookedCount: typeof raw['bookedCount'] === 'number' ? raw['bookedCount'] : 0,
      status,
      note: typeof raw['note'] === 'string' ? raw['note'] : '',
    };
  }

  private asLocalized(val: unknown, fallback: string): LocalizedText {
    const rec = typeof val === 'object' && val !== null ? (val as Record<string, unknown>) : null;
    const it = typeof rec?.['it'] === 'string' ? rec['it'] : fallback;
    const en = typeof rec?.['en'] === 'string' ? rec['en'] : it;
    return { it, en };
  }

  private slugify(raw: string): string {
    return (
      raw
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '') || `corso-${Date.now()}`
    );
  }

  private createRandomToken(): string {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID().replace(/-/g, '');
    }
    return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 14)}`;
  }
}
