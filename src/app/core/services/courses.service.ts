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
  BlockedTimeRange,
  CalendarNotificationConfig,
  CourseDoc,
  CourseSlotDoc,
  DEFAULT_NOTIFICATION_CONFIG,
  DEFAULT_SCHEDULING_CONFIG,
  DEFAULT_WEEKLY_HOURS,
  SchedulingConfig,
  SlotStatus,
  WeeklyDaySchedule,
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
  readonly schedulingConfig = signal<SchedulingConfig>(DEFAULT_SCHEDULING_CONFIG);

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
      const [coursesSnap, slotsSnap, pubCfgSnap] = await Promise.all([
        getDocs(query(collection(this.firebase.db, 'courses'), orderBy('sortOrder', 'asc'))),
        getDocs(query(collection(this.firebase.db, 'course_slots'), orderBy('dateIso', 'asc'))),
        getDoc(doc(this.firebase.db, 'app_config', 'public')),
      ]);

      if (pubCfgSnap.exists()) {
        const rawCfg = pubCfgSnap.data()['schedulingConfig'];
        if (rawCfg && typeof rawCfg === 'object') {
          this.schedulingConfig.set(this.deserializeSchedulingConfig(rawCfg as Record<string, unknown>));
        }
      }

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

  async saveSchedulingConfig(config: SchedulingConfig): Promise<void> {
    const clean: SchedulingConfig = {
      useWeeklyHours: config.useWeeklyHours,
      weeklyHours: config.weeklyHours.map((d) => ({
        weekday: d.weekday,
        enabled: d.enabled,
        startTime: d.startTime || '18:30',
        endTime: d.endTime || '21:30',
      })),
      defaultMaxCapacity: Math.max(1, Math.round(config.defaultMaxCapacity)),
      slotStepMinutes: Math.max(60, Math.round(config.slotStepMinutes)),
      minNoticeHours: Math.max(0, Math.round(config.minNoticeHours)),
      maxAdvanceDays: Math.max(1, Math.round(config.maxAdvanceDays)),
      allowReschedule: config.allowReschedule,
      allowCancel: config.allowCancel,
      cancelRescheduleMinHours: Math.max(0, Math.round(config.cancelRescheduleMinHours)),
      blockedTimes: config.blockedTimes.map((b) => ({
        id: b.id,
        startDateIso: b.startDateIso,
        endDateIso: b.endDateIso || b.startDateIso,
        allDay: b.allDay,
        startTime: b.startTime || '00:00',
        endTime: b.endTime || '23:59',
        note: b.note?.trim() ?? '',
      })),
    };

    await setDoc(
      doc(this.firebase.db, 'app_config', 'public'),
      {
        schedulingConfig: clean,
        updatedAt: serverTimestamp(),
      },
      { merge: true },
    );
    this.schedulingConfig.set(clean);
  }

  /**
   * Synchronizes future `std-*` slots against the saved weekly schedule while preserving all
   * manually added slots and any slots that already have bookings.
   */
  async syncWeeklyScheduleToSlots(
    config: SchedulingConfig,
  ): Promise<{ created: number; removed: number }> {
    await this.saveSchedulingConfig(config);

    const horizonDays = Math.min(Math.max(7, config.maxAdvanceDays), 90);
    const today = new Date();
    today.setHours(12, 0, 0, 0);
    const todayIso = this.toLocalDateIso(today);

    const endDay = new Date(today);
    endDay.setDate(today.getDate() + horizonDays);
    const endIso = this.toLocalDateIso(endDay);

    const desiredById = new Map<
      string,
      { dateIso: string; startTime: string; endTime: string }
    >();

    if (config.useWeeklyHours) {
      const step = Math.max(60, config.slotStepMinutes);
      const dayMap = new Map<number, WeeklyDaySchedule>(
        config.weeklyHours.map((w) => [w.weekday, w]),
      );

      for (let i = 0; i <= horizonDays; i += 1) {
        const d = new Date(today);
        d.setDate(today.getDate() + i);
        const rule = dayMap.get(d.getDay());
        if (!rule || !rule.enabled) continue;

        const startMin = this.timeToMinutes(rule.startTime);
        const endMin = this.timeToMinutes(rule.endTime);
        if (endMin <= startMin) continue;

        const dateIso = this.toLocalDateIso(d);
        if (endMin - startMin < step) {
          const hhmm = rule.startTime.replace(':', '');
          desiredById.set(`std-${dateIso}-${hhmm}`, {
            dateIso,
            startTime: rule.startTime,
            endTime: rule.endTime,
          });
        } else {
          for (let cur = startMin; cur + step <= endMin; cur += step) {
            const st = this.minutesToTime(cur);
            const et = this.minutesToTime(cur + step);
            desiredById.set(`std-${dateIso}-${st.replace(':', '')}`, {
              dateIso,
              startTime: st,
              endTime: et,
            });
          }
        }
      }
    }

    const existingStdById = new Map<string, CourseSlotDoc>();
    for (const s of this.slots()) {
      if (s.id.startsWith('std-') && s.dateIso >= todayIso && s.dateIso <= endIso) {
        existingStdById.set(s.id, s);
      }
    }

    type WriteOp =
      | { kind: 'set'; id: string; dateIso: string; startTime: string; endTime: string }
      | { kind: 'delete'; id: string };

    const ops: WriteOp[] = [];
    let created = 0;
    let removed = 0;

    for (const [id, spec] of desiredById.entries()) {
      const existing = existingStdById.get(id);
      if (!existing) {
        ops.push({ kind: 'set', id, ...spec });
        created += 1;
      } else if (
        existing.bookedCount === 0 &&
        (existing.endTime !== spec.endTime ||
          existing.maxCapacity !== config.defaultMaxCapacity)
      ) {
        ops.push({ kind: 'set', id, ...spec });
      }
    }

    for (const [id, existing] of existingStdById.entries()) {
      if (!desiredById.has(id) && existing.bookedCount === 0) {
        ops.push({ kind: 'delete', id });
        removed += 1;
      }
    }

    for (let i = 0; i < ops.length; i += 400) {
      const chunk = ops.slice(i, i + 400);
      const batch = writeBatch(this.firebase.db);
      for (const op of chunk) {
        const ref = doc(this.firebase.db, 'course_slots', op.id);
        if (op.kind === 'set') {
          batch.set(
            ref,
            {
              dateIso: op.dateIso,
              startTime: op.startTime,
              endTime: op.endTime,
              courseId: null,
              maxCapacity: Math.max(1, config.defaultMaxCapacity),
              bookedCount: 0,
              status: 'open',
              note: 'Orario standard settimanale',
              updatedAt: serverTimestamp(),
            },
            { merge: true },
          );
        } else {
          batch.delete(ref);
        }
      }
      await batch.commit();
    }

    if (ops.length > 0) {
      await this.refresh();
    }

    return { created, removed };
  }

  async addBlockedTime(block: Omit<BlockedTimeRange, 'id'>): Promise<void> {
    const current = this.schedulingConfig();
    const entry: BlockedTimeRange = {
      id: `blk-${Date.now()}`,
      startDateIso: block.startDateIso,
      endDateIso: block.endDateIso >= block.startDateIso ? block.endDateIso : block.startDateIso,
      allDay: block.allDay,
      startTime: block.startTime || '00:00',
      endTime: block.endTime || '23:59',
      note: block.note.trim(),
    };
    await this.saveSchedulingConfig({
      ...current,
      blockedTimes: [...current.blockedTimes, entry].sort((a, b) =>
        a.startDateIso.localeCompare(b.startDateIso),
      ),
    });
  }

  async removeBlockedTime(blockId: string): Promise<void> {
    const current = this.schedulingConfig();
    await this.saveSchedulingConfig({
      ...current,
      blockedTimes: current.blockedTimes.filter((b) => b.id !== blockId),
    });
  }

  getBlockedRangesForDate(dateIso: string): readonly BlockedTimeRange[] {
    return this.schedulingConfig().blockedTimes.filter(
      (b) => dateIso >= b.startDateIso && dateIso <= b.endDateIso,
    );
  }

  isSlotBlockedByRule(slot: CourseSlotDoc): BlockedTimeRange | null {
    const dayBlocks = this.getBlockedRangesForDate(slot.dateIso);
    if (dayBlocks.length === 0) return null;

    const slotStart = this.timeToMinutes(slot.startTime);
    const slotEnd = this.timeToMinutes(slot.endTime);

    for (const blk of dayBlocks) {
      if (blk.allDay) return blk;
      const blkStart = this.timeToMinutes(blk.startTime);
      const blkEnd = this.timeToMinutes(blk.endTime);
      if (slotStart < blkEnd && slotEnd > blkStart) {
        return blk;
      }
    }
    return null;
  }

  getUpcomingSlotsForCourse(courseId: string): readonly CourseSlotDoc[] {
    const cfg = this.schedulingConfig();
    const nowMs = Date.now();
    const minMs = nowMs + cfg.minNoticeHours * 3600 * 1000;
    const maxMs = nowMs + cfg.maxAdvanceDays * 86400 * 1000;

    return this.slots().filter((s) => {
      if (s.status !== 'open') return false;
      if (s.maxCapacity - s.bookedCount <= 0) return false;
      if (s.courseId !== null && s.courseId !== courseId) return false;
      if (this.isSlotBlockedByRule(s) !== null) return false;

      const slotMs = new Date(`${s.dateIso}T${s.startTime}:00`).getTime();
      if (Number.isNaN(slotMs)) return false;
      return slotMs >= minMs && slotMs <= maxMs;
    });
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

  private deserializeSchedulingConfig(raw: Record<string, unknown>): SchedulingConfig {
    const rawWeekly = Array.isArray(raw['weeklyHours']) ? raw['weeklyHours'] : [];
    const byDay = new Map<number, WeeklyDaySchedule>();
    for (const entry of rawWeekly) {
      if (entry && typeof entry === 'object') {
        const rec = entry as Record<string, unknown>;
        const wd = Number(rec['weekday']);
        if (wd >= 0 && wd <= 6) {
          byDay.set(wd, {
            weekday: wd as WeeklyDaySchedule['weekday'],
            enabled: rec['enabled'] !== false,
            startTime: typeof rec['startTime'] === 'string' ? rec['startTime'] : '18:30',
            endTime: typeof rec['endTime'] === 'string' ? rec['endTime'] : '21:30',
          });
        }
      }
    }

    const weeklyHours = DEFAULT_WEEKLY_HOURS.map((def) => byDay.get(def.weekday) ?? def);

    const rawBlocks = Array.isArray(raw['blockedTimes']) ? raw['blockedTimes'] : [];
    const blockedTimes: BlockedTimeRange[] = rawBlocks
      .map((item) => {
        if (!item || typeof item !== 'object') return null;
        const rec = item as Record<string, unknown>;
        if (typeof rec['startDateIso'] !== 'string') return null;
        return {
          id: typeof rec['id'] === 'string' ? rec['id'] : `blk-${Date.now()}`,
          startDateIso: rec['startDateIso'],
          endDateIso:
            typeof rec['endDateIso'] === 'string' ? rec['endDateIso'] : rec['startDateIso'],
          allDay: rec['allDay'] !== false,
          startTime: typeof rec['startTime'] === 'string' ? rec['startTime'] : '00:00',
          endTime: typeof rec['endTime'] === 'string' ? rec['endTime'] : '23:59',
          note: typeof rec['note'] === 'string' ? rec['note'] : '',
        };
      })
      .filter((x): x is BlockedTimeRange => x !== null);

    return {
      useWeeklyHours: raw['useWeeklyHours'] !== false,
      weeklyHours,
      defaultMaxCapacity:
        typeof raw['defaultMaxCapacity'] === 'number'
          ? raw['defaultMaxCapacity']
          : DEFAULT_SCHEDULING_CONFIG.defaultMaxCapacity,
      slotStepMinutes:
        typeof raw['slotStepMinutes'] === 'number'
          ? raw['slotStepMinutes']
          : DEFAULT_SCHEDULING_CONFIG.slotStepMinutes,
      minNoticeHours:
        typeof raw['minNoticeHours'] === 'number'
          ? raw['minNoticeHours']
          : DEFAULT_SCHEDULING_CONFIG.minNoticeHours,
      maxAdvanceDays:
        typeof raw['maxAdvanceDays'] === 'number'
          ? raw['maxAdvanceDays']
          : DEFAULT_SCHEDULING_CONFIG.maxAdvanceDays,
      allowReschedule:
        typeof raw['allowReschedule'] === 'boolean'
          ? raw['allowReschedule']
          : DEFAULT_SCHEDULING_CONFIG.allowReschedule,
      allowCancel:
        typeof raw['allowCancel'] === 'boolean'
          ? raw['allowCancel']
          : DEFAULT_SCHEDULING_CONFIG.allowCancel,
      cancelRescheduleMinHours:
        typeof raw['cancelRescheduleMinHours'] === 'number'
          ? raw['cancelRescheduleMinHours']
          : DEFAULT_SCHEDULING_CONFIG.cancelRescheduleMinHours,
      blockedTimes,
    };
  }

  private toLocalDateIso(d: Date): string {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }

  private timeToMinutes(hhmm: string): number {
    const [hStr, mStr] = hhmm.split(':');
    const h = Number.parseInt(hStr ?? '0', 10);
    const m = Number.parseInt(mStr ?? '0', 10);
    return (Number.isNaN(h) ? 0 : h) * 60 + (Number.isNaN(m) ? 0 : m);
  }

  private minutesToTime(totalMin: number): string {
    const h = Math.floor(totalMin / 60) % 24;
    const m = totalMin % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  }

  private createRandomToken(): string {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID().replace(/-/g, '');
    }
    return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 14)}`;
  }
}
