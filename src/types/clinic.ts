export type SectionId = 'home' | 'about' | 'services' | 'booking' | 'gallery' | 'contact';

export type AppointmentStatus =
  | 'requested'
  | 'pending'
  | 'confirmed'
  | 'completed'
  | 'cancelled';

export interface DentalService {
  id: string;
  number: string;
  title: string;
  summary: string;
  focusAreas: string[];
  iconName:
    | 'HeartPulse'
    | 'ShieldCheck'
    | 'Smile'
    | 'Scissors'
    | 'Stethoscope'
    | 'Zap'
    | 'Baby'
    | 'ClipboardCheck';
}

export interface GalleryItem {
  id: string;
  title: string;
  category: 'Treatment Room' | 'Dental Equipment' | 'Reception Area';
  description: string;
  imageSrc: string;
  imageAlt: string;
  isPlaceholderNotice: boolean;
}

export interface TimeSlot {
  id: string;
  label: string;
  period: 'Morning' | 'Afternoon' | 'Evening';
}

export interface AppointmentPayload {
  patientName: string;
  mobileNumber: string;
  email?: string;
  serviceId: string;
  serviceTitle: string;
  appointmentDate: string;
  timeSlot: string;
  message?: string;
}

export interface AppointmentRecord extends AppointmentPayload {
  id: string;
  referenceCode: string;
  status: AppointmentStatus;
  createdAt: string;
}

export interface AppointmentUpdatePayload {
  patientName: string;
  mobileNumber: string;
  email?: string;
  serviceId: string;
  serviceTitle: string;
  appointmentDate: string;
  timeSlot: string;
  status: AppointmentStatus;
  message?: string;
}

export interface ContactInquiryPayload {
  fullName: string;
  phoneOrEmail: string;
  subject: string;
  message: string;
}

export interface ContactInquiryRecord extends ContactInquiryPayload {
  id: string;
  referenceCode: string;
  createdAt: string;
}

export interface AdminUserSession {
  userId: string;
  email: string;
  role: 'admin' | 'staff';
}
