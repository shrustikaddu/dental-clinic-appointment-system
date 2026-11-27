import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';
import type {
  AppointmentPayload,
  AppointmentRecord,
  ContactInquiryPayload,
  ContactInquiryRecord,
} from '../types/clinic';

export interface ClinicDataProvider {
  createAppointment(payload: AppointmentPayload): Promise<AppointmentRecord>;
  getBookedSlotsForDate(date: string): Promise<string[]>;
  listRecentAppointments(): Promise<AppointmentRecord[]>;
  createContactInquiry(payload: ContactInquiryPayload): Promise<ContactInquiryRecord>;
}

const APPOINTMENTS_STORAGE_KEY = 'dr_roopa_dental_appointments_v1';
const INQUIRIES_STORAGE_KEY = 'dr_roopa_dental_inquiries_v1';

function normalizeMobile(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  return digits.length > 10 ? digits.slice(-10) : digits;
}

function generateReferenceCode(prefix: string): string {
  const randomPart = Math.random().toString(36).substring(2, 6).toUpperCase();
  const timePart = Date.now().toString().slice(-4);
  return `${prefix}-${timePart}-${randomPart}`;
}

function readStorage<T>(key: string): T[] {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    return [];
  }
}

function writeStorage<T>(key: string, items: T[]): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

class LocalClinicRepository implements ClinicDataProvider {
  private inFlightAppointmentKeys = new Set<string>();
  private inFlightInquiryKeys = new Set<string>();

  async getBookedSlotsForDate(date: string): Promise<string[]> {
    const records = readStorage<AppointmentRecord>(APPOINTMENTS_STORAGE_KEY);
    return records
      .filter((record) => record.appointmentDate === date)
      .map((record) => record.timeSlot);
  }

  async listRecentAppointments(): Promise<AppointmentRecord[]> {
    const records = readStorage<AppointmentRecord>(APPOINTMENTS_STORAGE_KEY);
    return records.slice(0, 5);
  }

  async createAppointment(payload: AppointmentPayload): Promise<AppointmentRecord> {
    const normalizedPhone = normalizeMobile(payload.mobileNumber);
    const dedupeKey = `${normalizedPhone}|${payload.appointmentDate}|${payload.timeSlot}`;

    if (this.inFlightAppointmentKeys.has(dedupeKey)) {
      throw new Error('Your appointment request is already being processed.');
    }

    this.inFlightAppointmentKeys.add(dedupeKey);

    try {
      await delay(450);

      const existing = readStorage<AppointmentRecord>(APPOINTMENTS_STORAGE_KEY);
      const duplicateForPatient = existing.find(
        (item) =>
          normalizeMobile(item.mobileNumber) === normalizedPhone &&
          item.appointmentDate === payload.appointmentDate &&
          item.timeSlot === payload.timeSlot
      );

      if (duplicateForPatient) {
        throw new Error(
          `An appointment request for ${payload.appointmentDate} at ${payload.timeSlot} has already been submitted with this mobile number (Ref: ${duplicateForPatient.referenceCode}).`
        );
      }

      const slotTaken = existing.find(
        (item) =>
          item.appointmentDate === payload.appointmentDate &&
          item.timeSlot === payload.timeSlot
      );

      if (slotTaken) {
        throw new Error(
          `The ${payload.timeSlot} slot on ${payload.appointmentDate} has already been requested. Please select another available time slot.`
        );
      }

      const record: AppointmentRecord = {
        ...payload,
        mobileNumber: normalizedPhone,
        id: crypto.randomUUID ? crypto.randomUUID() : `apt_${Date.now()}`,
        referenceCode: generateReferenceCode('RSD'),
        status: 'requested',
        createdAt: new Date().toISOString(),
      };

      writeStorage(APPOINTMENTS_STORAGE_KEY, [record, ...existing]);
      return record;
    } finally {
      this.inFlightAppointmentKeys.delete(dedupeKey);
    }
  }

  async createContactInquiry(
    payload: ContactInquiryPayload
  ): Promise<ContactInquiryRecord> {
    const dedupeKey = `${payload.phoneOrEmail.trim().toLowerCase()}|${payload.subject.trim().toLowerCase()}|${payload.message.trim().toLowerCase()}`;

    if (this.inFlightInquiryKeys.has(dedupeKey)) {
      throw new Error('Your inquiry is already being sent.');
    }

    this.inFlightInquiryKeys.add(dedupeKey);

    try {
      await delay(450);

      const existing = readStorage<ContactInquiryRecord>(INQUIRIES_STORAGE_KEY);
      const recentDuplicate = existing.find((item) => {
        const ageMs = Date.now() - new Date(item.createdAt).getTime();
        return (
          ageMs < 5 * 60 * 1000 &&
          item.phoneOrEmail.trim().toLowerCase() ===
            payload.phoneOrEmail.trim().toLowerCase() &&
          item.message.trim().toLowerCase() === payload.message.trim().toLowerCase()
        );
      });

      if (recentDuplicate) {
        throw new Error(
          `This message was already submitted (Ref: ${recentDuplicate.referenceCode}). For urgent assistance, please call +91 94498 56474.`
        );
      }

      const record: ContactInquiryRecord = {
        ...payload,
        id: crypto.randomUUID ? crypto.randomUUID() : `inq_${Date.now()}`,
        referenceCode: generateReferenceCode('MSG'),
        createdAt: new Date().toISOString(),
      };

      writeStorage(INQUIRIES_STORAGE_KEY, [record, ...existing]);
      return record;
    } finally {
      this.inFlightInquiryKeys.delete(dedupeKey);
    }
  }
}

class SupabaseClinicRepository implements ClinicDataProvider {
  private inFlightAppointmentKeys = new Set<string>();
  private inFlightInquiryKeys = new Set<string>();

  async getBookedSlotsForDate(date: string): Promise<string[]> {
    const localSlots = readStorage<AppointmentRecord>(APPOINTMENTS_STORAGE_KEY)
      .filter((record) => record.appointmentDate === date)
      .map((record) => record.timeSlot);

    if (!supabase) return localSlots;

    try {
      const { data, error } = await supabase.rpc('get_booked_slots', {
        target_date: date,
      });

      if (error || !Array.isArray(data)) {
        return localSlots;
      }

      const remoteSlots = data
        .map((row: { time_slot?: string }) => row.time_slot)
        .filter((slot): slot is string => typeof slot === 'string' && slot.length > 0);

      return Array.from(new Set([...remoteSlots, ...localSlots]));
    } catch {
      return localSlots;
    }
  }

  async listRecentAppointments(): Promise<AppointmentRecord[]> {
    // Only return the patient's own receipts stored on their browser; never expose other patients' PII.
    return readStorage<AppointmentRecord>(APPOINTMENTS_STORAGE_KEY).slice(0, 5);
  }

  async createAppointment(payload: AppointmentPayload): Promise<AppointmentRecord> {
    if (!supabase) {
      throw new Error('Supabase client is not configured.');
    }

    const normalizedPhone = normalizeMobile(payload.mobileNumber);
    const dedupeKey = `${normalizedPhone}|${payload.appointmentDate}|${payload.timeSlot}`;

    if (this.inFlightAppointmentKeys.has(dedupeKey)) {
      throw new Error('Your appointment request is already being processed.');
    }

    const existingLocal = readStorage<AppointmentRecord>(APPOINTMENTS_STORAGE_KEY);
    const duplicateLocal = existingLocal.find(
      (item) =>
        normalizeMobile(item.mobileNumber) === normalizedPhone &&
        item.appointmentDate === payload.appointmentDate &&
        item.timeSlot === payload.timeSlot
    );

    if (duplicateLocal) {
      throw new Error(
        `An appointment request for ${payload.appointmentDate} at ${payload.timeSlot} has already been submitted with this mobile number (Ref: ${duplicateLocal.referenceCode}).`
      );
    }

    this.inFlightAppointmentKeys.add(dedupeKey);

    try {
      const referenceCode = generateReferenceCode('RSD');
      const createdAt = new Date().toISOString();

      const { error } = await supabase.from('appointments').insert({
        reference_code: referenceCode,
        patient_name: payload.patientName,
        mobile_number: normalizedPhone,
        email: payload.email ?? null,
        service_id: payload.serviceId,
        service_title: payload.serviceTitle,
        appointment_date: payload.appointmentDate,
        time_slot: payload.timeSlot,
        message: payload.message ?? null,
        status: 'requested',
      });

      if (error) {
        if (error.code === '23505') {
          throw new Error(
            `The ${payload.timeSlot} slot on ${payload.appointmentDate} has already been booked. Please select another available time slot.`
          );
        }
        if (error.code === 'PGRST205' || error.code === '42P01') {
          throw new Error(
            'Supabase connection is active, but the "appointments" table has not been created yet. Please run supabase/schema.sql in your Supabase SQL Editor.'
          );
        }
        if (error.code === '42501') {
          throw new Error(
            'Supabase Row Level Security blocked the booking insert. Please apply the RLS policies in supabase/schema.sql.'
          );
        }
        throw new Error(
          error.message ||
            'Unable to save your appointment to Supabase. Please call +91 94498 56474.'
        );
      }

      const record: AppointmentRecord = {
        ...payload,
        mobileNumber: normalizedPhone,
        id: crypto.randomUUID ? crypto.randomUUID() : referenceCode,
        referenceCode,
        status: 'requested',
        createdAt,
      };

      writeStorage(APPOINTMENTS_STORAGE_KEY, [record, ...existingLocal]);
      return record;
    } finally {
      this.inFlightAppointmentKeys.delete(dedupeKey);
    }
  }

  async createContactInquiry(
    payload: ContactInquiryPayload
  ): Promise<ContactInquiryRecord> {
    if (!supabase) {
      throw new Error('Supabase client is not configured.');
    }

    const dedupeKey = `${payload.phoneOrEmail.trim().toLowerCase()}|${payload.subject.trim().toLowerCase()}|${payload.message.trim().toLowerCase()}`;

    if (this.inFlightInquiryKeys.has(dedupeKey)) {
      throw new Error('Your inquiry is already being sent.');
    }

    const existingLocal = readStorage<ContactInquiryRecord>(INQUIRIES_STORAGE_KEY);
    const recentDuplicate = existingLocal.find((item) => {
      const ageMs = Date.now() - new Date(item.createdAt).getTime();
      return (
        ageMs < 5 * 60 * 1000 &&
        item.phoneOrEmail.trim().toLowerCase() ===
          payload.phoneOrEmail.trim().toLowerCase() &&
        item.message.trim().toLowerCase() === payload.message.trim().toLowerCase()
      );
    });

    if (recentDuplicate) {
      throw new Error(
        `This message was already submitted (Ref: ${recentDuplicate.referenceCode}). For urgent assistance, please call +91 94498 56474.`
      );
    }

    this.inFlightInquiryKeys.add(dedupeKey);

    try {
      const referenceCode = generateReferenceCode('MSG');
      const createdAt = new Date().toISOString();

      const { error } = await supabase.from('contact_inquiries').insert({
        reference_code: referenceCode,
        full_name: payload.fullName,
        phone_or_email: payload.phoneOrEmail,
        subject: payload.subject,
        message: payload.message,
      });

      if (error) {
        if (error.code === 'PGRST205' || error.code === '42P01') {
          throw new Error(
            'Supabase connection is active, but the "contact_inquiries" table has not been created yet. Please run supabase/schema.sql in your Supabase SQL Editor.'
          );
        }
        if (error.code === '42501') {
          throw new Error(
            'Supabase Row Level Security blocked the inquiry insert. Please apply the RLS policies in supabase/schema.sql.'
          );
        }
        throw new Error(
          error.message ||
            'Unable to send your inquiry right now. Please call +91 94498 56474.'
        );
      }

      const record: ContactInquiryRecord = {
        ...payload,
        id: crypto.randomUUID ? crypto.randomUUID() : referenceCode,
        referenceCode,
        createdAt,
      };

      writeStorage(INQUIRIES_STORAGE_KEY, [record, ...existingLocal]);
      return record;
    } finally {
      this.inFlightInquiryKeys.delete(dedupeKey);
    }
  }
}

export const clinicRepository: ClinicDataProvider = isSupabaseConfigured
  ? new SupabaseClinicRepository()
  : new LocalClinicRepository();
