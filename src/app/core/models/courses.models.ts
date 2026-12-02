import { LocalizedText } from '../i18n/translations';

export type SlotStatus = 'open' | 'closed' | 'blocked';
export type BookingPaymentMethod = 'in_studio' | 'bank_transfer' | 'satispay';
export type BookingPaymentStatus = 'pending' | 'deposit_paid' | 'paid' | 'refunded';
export type BookingStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled';
export type PiecePickupStatus = 'working' | 'firing' | 'ready_for_pickup' | 'picked_up';

export interface CourseDoc {
  readonly id: string;
  readonly slug: string;
  readonly badge: LocalizedText;
  readonly title: LocalizedText;
  readonly duration: LocalizedText;
  readonly durationMinutes: number;
  readonly priceEur: number;
  readonly lessonsCount: number;
  readonly hasAperitivo: boolean;
  readonly active: boolean;
  readonly sortOrder: number;
  readonly description: LocalizedText;
}

export interface CourseSlotDoc {
  readonly id: string;
  readonly dateIso: string; // YYYY-MM-DD
  readonly startTime: string; // HH:mm
  readonly endTime: string; // HH:mm
  readonly courseId: string | null; // null = available for any course
  readonly maxCapacity: number;
  readonly bookedCount: number;
  readonly status: SlotStatus;
  readonly note?: string;
}

export interface AdditionalLessonDate {
  readonly dateIso: string;
  readonly startTime: string;
  readonly endTime: string;
}

export interface BookingCustomer {
  readonly fullName: string;
  readonly email: string;
  readonly phone: string;
  readonly notes?: string;
}

export interface BookingDoc {
  readonly id: string;
  readonly bookingCode: string;
  readonly courseId: string;
  readonly courseTitleIt: string;
  readonly courseTitleEn: string;
  readonly lessonsCount: number;
  readonly slotId: string;
  readonly dateIso: string;
  readonly startTime: string;
  readonly endTime: string;
  readonly additionalDates: readonly AdditionalLessonDate[];
  readonly seats: number;
  readonly totalEur: number;
  readonly paymentMethod: BookingPaymentMethod;
  readonly paymentStatus: BookingPaymentStatus;
  readonly bookingStatus: BookingStatus;
  readonly pieceStatus: PiecePickupStatus;
  readonly pickupNotifiedAtMs?: number;
  readonly allergies?: string;
  readonly newsletterOptIn: boolean;
  readonly lang: 'it' | 'en';
  readonly customer: BookingCustomer;
  readonly createdAtMs: number;
}

export interface CalendarNotificationConfig {
  readonly adminNotificationEmails: readonly string[];
  readonly senderEmail: string;
  readonly icalFeedToken: string;
}

export const DEFAULT_NOTIFICATION_CONFIG: CalendarNotificationConfig = {
  adminNotificationEmails: ['mea.astra.ceramic@gmail.com'],
  senderEmail: 'MEA ASTRA Studio <noreply@mea-astra.com>',
  icalFeedToken: '',
};

export interface WeeklyDaySchedule {
  readonly weekday: 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0 = Dom, 1 = Lun .. 6 = Sab
  readonly enabled: boolean;
  readonly startTime: string; // HH:mm
  readonly endTime: string; // HH:mm
}

export interface BlockedTimeRange {
  readonly id: string;
  readonly startDateIso: string; // YYYY-MM-DD
  readonly endDateIso: string; // YYYY-MM-DD
  readonly allDay: boolean;
  readonly startTime: string; // HH:mm
  readonly endTime: string; // HH:mm
  readonly note: string;
}

export interface SchedulingConfig {
  readonly useWeeklyHours: boolean;
  readonly weeklyHours: readonly WeeklyDaySchedule[];
  readonly defaultMaxCapacity: number;
  readonly slotStepMinutes: number;
  readonly minNoticeHours: number;
  readonly maxAdvanceDays: number;
  readonly allowReschedule: boolean;
  readonly allowCancel: boolean;
  readonly cancelRescheduleMinHours: number;
  readonly blockedTimes: readonly BlockedTimeRange[];
}

export const DEFAULT_WEEKLY_HOURS: readonly WeeklyDaySchedule[] = [
  { weekday: 1, enabled: true, startTime: '18:30', endTime: '21:30' },
  { weekday: 2, enabled: true, startTime: '18:30', endTime: '21:30' },
  { weekday: 3, enabled: true, startTime: '18:30', endTime: '21:30' },
  { weekday: 4, enabled: false, startTime: '18:30', endTime: '21:30' },
  { weekday: 5, enabled: true, startTime: '18:30', endTime: '21:30' },
  { weekday: 6, enabled: true, startTime: '10:00', endTime: '20:00' },
  { weekday: 0, enabled: false, startTime: '10:00', endTime: '20:00' },
];

export const DEFAULT_SCHEDULING_CONFIG: SchedulingConfig = {
  useWeeklyHours: true,
  weeklyHours: DEFAULT_WEEKLY_HOURS,
  defaultMaxCapacity: 6,
  slotStepMinutes: 180,
  minNoticeHours: 24,
  maxAdvanceDays: 60,
  allowReschedule: true,
  allowCancel: true,
  cancelRescheduleMinHours: 12,
  blockedTimes: [],
};
