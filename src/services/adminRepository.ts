import type { Session, User } from '@supabase/supabase-js';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient';
import type {
  AdminUserSession,
  AppointmentRecord,
  AppointmentStatus,
  AppointmentUpdatePayload,
  ContactInquiryRecord,
} from '../types/clinic';

interface AppointmentDbRow {
  id: string;
  reference_code: string;
  patient_name: string;
  mobile_number: string;
  email: string | null;
  service_id: string;
  service_title: string;
  appointment_date: string;
  time_slot: string;
  message: string | null;
  status: AppointmentStatus;
  created_at: string;
}

interface InquiryDbRow {
  id: string;
  reference_code: string;
  full_name: string;
  phone_or_email: string;
  subject: string;
  message: string;
  created_at: string;
}

function mapAppointmentRow(row: AppointmentDbRow): AppointmentRecord {
  return {
    id: row.id,
    referenceCode: row.reference_code,
    patientName: row.patient_name,
    mobileNumber: row.mobile_number,
    email: row.email ?? undefined,
    serviceId: row.service_id,
    serviceTitle: row.service_title,
    appointmentDate: row.appointment_date,
    timeSlot: row.time_slot,
    message: row.message ?? undefined,
    status: row.status,
    createdAt: row.created_at,
  };
}

function mapInquiryRow(row: InquiryDbRow): ContactInquiryRecord {
  return {
    id: row.id,
    referenceCode: row.reference_code,
    fullName: row.full_name,
    phoneOrEmail: row.phone_or_email,
    subject: row.subject,
    message: row.message,
    createdAt: row.created_at,
  };
}

function normalizeMobile(raw: string): string {
  const digits = raw.replace(/\D/g, '');
  return digits.length > 10 ? digits.slice(-10) : digits;
}

function mapDatabaseError(error: { code?: string; message?: string }, context: string): Error {
  if (error.code === 'PGRST205' || error.code === '42P01') {
    return new Error(
      `Supabase table or function missing while ${context}. Please run supabase/schema.sql in your Supabase SQL Editor.`
    );
  }
  if (error.code === '42501') {
    return new Error(
      'Access denied by database Row Level Security. Ensure your account is authorized in public.clinic_admins.'
    );
  }
  if (error.code === '23505') {
    return new Error(
      'That date and time slot is already booked for another active appointment. Please choose a different time slot.'
    );
  }
  return new Error(error.message || `Unexpected error while ${context}.`);
}

export async function getCurrentSession(): Promise<Session | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.auth.getSession();
  if (error) return null;
  return data.session;
}

export async function signInAdmin(
  email: string,
  password: string
): Promise<{ user: User }> {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase connection is not configured.');
  }

  const { data, error } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password,
  });

  if (error || !data.user) {
    throw new Error(error?.message || 'Invalid administrator email or password.');
  }

  return { user: data.user };
}

export async function signOutAdmin(): Promise<void> {
  if (!supabase) return;
  await supabase.auth.signOut();
}

export async function verifyClinicAdminAuthorization(
  user: User
): Promise<{ authorized: boolean; admin: AdminUserSession | null; setupRequired?: string }> {
  if (!supabase) {
    return { authorized: false, admin: null };
  }

  // First verify via RPC is_clinic_admin()
  const { data: isAllowed, error: rpcError } = await supabase.rpc('is_clinic_admin');

  if (rpcError) {
    if (rpcError.code === 'PGRST202' || rpcError.code === '42883' || rpcError.code === '42P01') {
      return {
        authorized: false,
        admin: null,
        setupRequired:
          'Admin authorization schema is not installed yet. Please run supabase/schema.sql in your Supabase SQL Editor.',
      };
    }
    return { authorized: false, admin: null };
  }

  if (!isAllowed) {
    return { authorized: false, admin: null };
  }

  // Read own record from clinic_admins (protected by RLS)
  const { data: adminRows } = await supabase
    .from('clinic_admins')
    .select('role, email')
    .limit(1);

  const roleValue = adminRows?.[0]?.role === 'staff' ? 'staff' : 'admin';

  return {
    authorized: true,
    admin: {
      userId: user.id,
      email: user.email || adminRows?.[0]?.email || '',
      role: roleValue,
    },
  };
}

export async function fetchAdminDashboardData(): Promise<{
  appointments: AppointmentRecord[];
  inquiries: ContactInquiryRecord[];
}> {
  if (!supabase) {
    throw new Error('Supabase client is not configured.');
  }

  const [appointmentsResult, inquiriesResult] = await Promise.all([
    supabase
      .from('appointments')
      .select(
        'id, reference_code, patient_name, mobile_number, email, service_id, service_title, appointment_date, time_slot, message, status, created_at'
      )
      .order('appointment_date', { ascending: true })
      .order('created_at', { ascending: false }),
    supabase
      .from('contact_inquiries')
      .select('id, reference_code, full_name, phone_or_email, subject, message, created_at')
      .order('created_at', { ascending: false }),
  ]);

  if (appointmentsResult.error) {
    throw mapDatabaseError(appointmentsResult.error, 'loading appointments');
  }

  if (inquiriesResult.error) {
    throw mapDatabaseError(inquiriesResult.error, 'loading contact inquiries');
  }

  return {
    appointments: (appointmentsResult.data as AppointmentDbRow[]).map(mapAppointmentRow),
    inquiries: (inquiriesResult.data as InquiryDbRow[]).map(mapInquiryRow),
  };
}

export async function updateAppointmentStatus(
  appointmentId: string,
  status: AppointmentStatus
): Promise<void> {
  if (!supabase) {
    throw new Error('Supabase client is not configured.');
  }

  const { error } = await supabase
    .from('appointments')
    .update({ status })
    .eq('id', appointmentId);

  if (error) {
    throw mapDatabaseError(error, 'updating appointment status');
  }
}

export async function updateAppointmentDetails(
  appointmentId: string,
  payload: AppointmentUpdatePayload
): Promise<void> {
  if (!supabase) {
    throw new Error('Supabase client is not configured.');
  }

  const normalizedPhone = normalizeMobile(payload.mobileNumber);

  const { error } = await supabase
    .from('appointments')
    .update({
      patient_name: payload.patientName.trim(),
      mobile_number: normalizedPhone,
      email: payload.email?.trim() || null,
      service_id: payload.serviceId,
      service_title: payload.serviceTitle,
      appointment_date: payload.appointmentDate,
      time_slot: payload.timeSlot,
      status: payload.status,
      message: payload.message?.trim() || null,
    })
    .eq('id', appointmentId);

  if (error) {
    throw mapDatabaseError(error, 'updating appointment details');
  }
}
