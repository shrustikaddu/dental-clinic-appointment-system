import { useEffect, useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Clock,
  Loader2,
  MessageSquare,
  Phone,
  RotateCcw,
} from 'lucide-react';
import { APPOINTMENT_SLOTS, CLINIC_INFO, DENTAL_SERVICES } from '../config/clinic';
import { clinicRepository } from '../services/clinicRepository';
import type { AppointmentRecord } from '../types/clinic';

interface AppointmentSectionProps {
  preselectedServiceId: string;
}

interface FormErrors {
  patientName?: string;
  mobileNumber?: string;
  email?: string;
  serviceId?: string;
  appointmentDate?: string;
  timeSlot?: string;
  message?: string;
}

function getTodayIsoDate(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function AppointmentSection({ preselectedServiceId }: AppointmentSectionProps) {
  const todayIso = getTodayIsoDate();

  const [patientName, setPatientName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [email, setEmail] = useState('');
  const [serviceId, setServiceId] = useState(
    preselectedServiceId || DENTAL_SERVICES[0].id
  );
  const [appointmentDate, setAppointmentDate] = useState(todayIso);
  const [timeSlot, setTimeSlot] = useState('');
  const [message, setMessage] = useState('');

  const [errors, setErrors] = useState<FormErrors>({});
  const [bookedSlots, setBookedSlots] = useState<string[]>([]);
  const [isLoadingSlots, setIsLoadingSlots] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [confirmedBooking, setConfirmedBooking] = useState<AppointmentRecord | null>(
    null
  );
  const [recentBookings, setRecentBookings] = useState<AppointmentRecord[]>([]);

  useEffect(() => {
    if (preselectedServiceId) {
      setServiceId(preselectedServiceId);
    }
  }, [preselectedServiceId]);

  useEffect(() => {
    let cancelled = false;

    async function loadSlotsAndRecent() {
      setIsLoadingSlots(true);
      try {
        const [slots, recent] = await Promise.all([
          clinicRepository.getBookedSlotsForDate(appointmentDate),
          clinicRepository.listRecentAppointments(),
        ]);
        if (!cancelled) {
          setBookedSlots(slots);
          setRecentBookings(recent);
          if (timeSlot && slots.includes(timeSlot)) {
            setTimeSlot('');
          }
        }
      } catch {
        if (!cancelled) {
          setBookedSlots([]);
        }
      } finally {
        if (!cancelled) {
          setIsLoadingSlots(false);
        }
      }
    }

    if (appointmentDate) {
      loadSlotsAndRecent();
    }

    return () => {
      cancelled = true;
    };
  }, [appointmentDate]);

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};
    const trimmedName = patientName.trim();
    const digitsOnly = mobileNumber.replace(/\D/g, '');
    const normalizedPhone = digitsOnly.length > 10 ? digitsOnly.slice(-10) : digitsOnly;
    const trimmedEmail = email.trim();

    if (!trimmedName || trimmedName.length < 2) {
      nextErrors.patientName = 'Please enter the patient’s full name (at least 2 characters).';
    }

    if (!/^[6-9]\d{9}$/.test(normalizedPhone)) {
      nextErrors.mobileNumber =
        'Please enter a valid 10-digit Indian mobile number.';
    }

    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      nextErrors.email = 'Please enter a valid email address or leave it blank.';
    }

    if (!serviceId) {
      nextErrors.serviceId = 'Please select a dental service.';
    }

    if (!appointmentDate) {
      nextErrors.appointmentDate = 'Please select an appointment date.';
    } else if (appointmentDate < todayIso) {
      nextErrors.appointmentDate = 'Appointment date cannot be in the past.';
    }

    if (!timeSlot) {
      nextErrors.timeSlot = 'Please select an available time slot.';
    } else if (bookedSlots.includes(timeSlot)) {
      nextErrors.timeSlot = 'This time slot is already requested. Please pick another.';
    }

    if (message.trim().length > 500) {
      nextErrors.message = 'Additional message must be 500 characters or fewer.';
    }

    return nextErrors;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setSubmitError(null);
    const validationErrors = validate();
    setErrors(validationErrors);

    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    const selectedService =
      DENTAL_SERVICES.find((s) => s.id === serviceId) ?? DENTAL_SERVICES[0];

    setIsSubmitting(true);
    try {
      const record = await clinicRepository.createAppointment({
        patientName: patientName.trim(),
        mobileNumber: mobileNumber.trim(),
        email: email.trim() || undefined,
        serviceId: selectedService.id,
        serviceTitle: selectedService.title,
        appointmentDate,
        timeSlot,
        message: message.trim() || undefined,
      });

      setConfirmedBooking(record);
      const [updatedSlots, updatedRecent] = await Promise.all([
        clinicRepository.getBookedSlotsForDate(appointmentDate),
        clinicRepository.listRecentAppointments(),
      ]);
      setBookedSlots(updatedSlots);
      setRecentBookings(updatedRecent);
    } catch (err) {
      const errorMessage =
        err instanceof Error
          ? err.message
          : 'Unable to submit your appointment request right now. Please call +91 94498 56474.';
      setSubmitError(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBookAnother = () => {
    setConfirmedBooking(null);
    setSubmitError(null);
    setErrors({});
    setTimeSlot('');
    setMessage('');
  };

  const buildWhatsappBookingUrl = (booking: AppointmentRecord): string => {
    const text = [
      `Hello ${CLINIC_INFO.fullName},`,
      `I have requested an appointment online:`,
      `Reference: ${booking.referenceCode}`,
      `Patient Name: ${booking.patientName}`,
      `Mobile: +91 ${booking.mobileNumber}`,
      `Service: ${booking.serviceTitle}`,
      `Preferred Date: ${booking.appointmentDate}`,
      `Preferred Time Slot: ${booking.timeSlot}`,
      booking.message ? `Notes: ${booking.message}` : '',
    ]
      .filter(Boolean)
      .join('\n');

    return `${CLINIC_INFO.whatsappBaseUrl}?text=${encodeURIComponent(text)}`;
  };

  return (
    <section id="booking" className="bg-white py-16 lg:py-22 border-b border-sky-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* Left Guidance Column */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <p className="text-sm font-medium text-teal-700 mb-2">
                Appointment Booking <span aria-hidden="true" className="mx-1.5 text-slate-300">·</span> Online Desk
              </p>
              <h2
                className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-slate-900"
                style={{ textWrap: 'balance' }}
              >
                Request Your Dental Appointment
              </h2>
              <p className="mt-3 text-base text-slate-600 leading-relaxed">
                Choose your dental service, preferred date, and time window. Our clinic desk will confirm your exact consultation schedule via phone or WhatsApp.
              </p>
            </div>

            <div className="rounded-xl border border-sky-100 bg-sky-50/60 p-6 space-y-4">
              <h3 className="font-display text-base font-semibold text-slate-900">
                Direct Scheduling Support
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Experiencing acute tooth pain or need immediate assistance in {CLINIC_INFO.city}? Speak directly with the clinic desk.
              </p>
              <div className="flex flex-wrap gap-3">
                <a
                  href={CLINIC_INFO.phoneHref}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors tabular-nums"
                >
                  <Phone className="w-4 h-4" aria-hidden="true" />
                  <span>{CLINIC_INFO.phoneDisplay}</span>
                </a>
                <a
                  href={`${CLINIC_INFO.whatsappBaseUrl}?text=${encodeURIComponent(
                    `Hello ${CLINIC_INFO.fullName}, I would like to inquire about an appointment.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-teal-800 bg-white border border-sky-200 hover:bg-sky-50 rounded-lg transition-colors"
                >
                  <MessageSquare className="w-4 h-4 text-teal-700" aria-hidden="true" />
                  <span>WhatsApp Desk</span>
                </a>
              </div>
              <p className="text-xs text-slate-500 pt-2 border-t border-sky-200/70">
                {CLINIC_INFO.adminPlaceholders.timings}. Selected slots represent requested windows until confirmed by the clinic.
              </p>
            </div>

            {recentBookings.length > 0 && (
              <div className="rounded-xl border border-sky-100 bg-white p-5">
                <h3 className="font-display text-sm font-semibold text-slate-900 mb-3">
                  Your Recent Requests on This Device
                </h3>
                <ul className="divide-y divide-sky-100">
                  {recentBookings.map((item) => (
                    <li
                      key={item.id}
                      className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-4 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-slate-900 truncate">
                          {item.serviceTitle}
                        </p>
                        <p className="text-slate-500 tabular-nums">
                          {item.appointmentDate} · {item.timeSlot}
                        </p>
                      </div>
                      <span className="font-mono text-[11px] font-medium text-teal-800 shrink-0 tabular-nums">
                        {item.referenceCode}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Right Form / Confirmation Column */}
          <div className="lg:col-span-7">
            <div className="rounded-xl border border-sky-200/80 bg-white p-6 sm:p-8 shadow-sm">
              {confirmedBooking ? (
                <div role="status" aria-live="polite" className="space-y-6">
                  <div className="flex items-start gap-3.5">
                    <div className="w-11 h-11 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center shrink-0">
                      <CheckCircle2 className="w-6 h-6 text-teal-700" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-xs font-medium text-teal-700">
                        Appointment Request Received
                      </p>
                      <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-900 mt-0.5">
                        Thank You, {confirmedBooking.patientName}
                      </h3>
                      <p className="text-sm text-slate-600 mt-1">
                        Your appointment request has been recorded. Our clinic team will contact you on{' '}
                        <span className="font-medium text-slate-900 tabular-nums">
                          +91 {confirmedBooking.mobileNumber}
                        </span>{' '}
                        to confirm your visit.
                      </p>
                    </div>
                  </div>

                  <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4 rounded-xl bg-sky-50/70 border border-sky-100 p-5 text-sm">
                    <div>
                      <dt className="text-xs text-slate-500">Booking Reference</dt>
                      <dd className="mt-1 font-mono font-semibold text-slate-900 tabular-nums">
                        {confirmedBooking.referenceCode}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">Selected Dental Service</dt>
                      <dd className="mt-1 font-medium text-slate-900">
                        {confirmedBooking.serviceTitle}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">Preferred Date</dt>
                      <dd className="mt-1 font-medium text-slate-900 tabular-nums">
                        {confirmedBooking.appointmentDate}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-slate-500">Preferred Time Slot</dt>
                      <dd className="mt-1 font-medium text-slate-900 tabular-nums">
                        {confirmedBooking.timeSlot}
                      </dd>
                    </div>
                    {confirmedBooking.email && (
                      <div className="sm:col-span-2">
                        <dt className="text-xs text-slate-500">Email</dt>
                        <dd className="mt-1 text-slate-800">{confirmedBooking.email}</dd>
                      </div>
                    )}
                    {confirmedBooking.message && (
                      <div className="sm:col-span-2">
                        <dt className="text-xs text-slate-500">Additional Notes</dt>
                        <dd className="mt-1 text-slate-800">{confirmedBooking.message}</dd>
                      </div>
                    )}
                  </dl>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <a
                      href={buildWhatsappBookingUrl(confirmedBooking)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors"
                    >
                      <MessageSquare className="w-4 h-4" aria-hidden="true" />
                      <span>Send Summary on WhatsApp</span>
                    </a>

                    <button
                      type="button"
                      onClick={handleBookAnother}
                      className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium text-slate-700 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-lg transition-colors cursor-pointer"
                    >
                      <RotateCcw className="w-4 h-4" aria-hidden="true" />
                      <span>Book Another Appointment</span>
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  {submitError && (
                    <div
                      role="alert"
                      className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-900"
                    >
                      <AlertCircle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
                      <p>{submitError}</p>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="apt-patient-name"
                        className="block text-sm font-medium text-slate-800 mb-1.5"
                      >
                        Patient Name <span className="text-red-600">*</span>
                      </label>
                      <input
                        id="apt-patient-name"
                        type="text"
                        required
                        autoComplete="name"
                        placeholder="Enter full name"
                        value={patientName}
                        onChange={(e) => {
                          setPatientName(e.target.value);
                          if (errors.patientName) {
                            setErrors((prev) => ({ ...prev, patientName: undefined }));
                          }
                        }}
                        aria-invalid={Boolean(errors.patientName)}
                        className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600 ${
                          errors.patientName
                            ? 'border-red-400 bg-red-50/40'
                            : 'border-slate-300 bg-white'
                        }`}
                      />
                      {errors.patientName && (
                        <p className="mt-1 text-xs text-red-600" role="alert">
                          {errors.patientName}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="apt-mobile"
                        className="block text-sm font-medium text-slate-800 mb-1.5"
                      >
                        Mobile Number <span className="text-red-600">*</span>
                      </label>
                      <input
                        id="apt-mobile"
                        type="tel"
                        required
                        autoComplete="tel"
                        inputMode="tel"
                        placeholder="10-digit mobile number"
                        value={mobileNumber}
                        onChange={(e) => {
                          setMobileNumber(e.target.value);
                          if (errors.mobileNumber) {
                            setErrors((prev) => ({ ...prev, mobileNumber: undefined }));
                          }
                        }}
                        aria-invalid={Boolean(errors.mobileNumber)}
                        className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 tabular-nums focus:outline-none focus:ring-2 focus:ring-teal-600 ${
                          errors.mobileNumber
                            ? 'border-red-400 bg-red-50/40'
                            : 'border-slate-300 bg-white'
                        }`}
                      />
                      {errors.mobileNumber && (
                        <p className="mt-1 text-xs text-red-600" role="alert">
                          {errors.mobileNumber}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="apt-email"
                        className="block text-sm font-medium text-slate-800 mb-1.5"
                      >
                        Email <span className="text-xs font-normal text-slate-500">(Optional)</span>
                      </label>
                      <input
                        id="apt-email"
                        type="email"
                        autoComplete="email"
                        placeholder="name@example.com"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (errors.email) {
                            setErrors((prev) => ({ ...prev, email: undefined }));
                          }
                        }}
                        aria-invalid={Boolean(errors.email)}
                        className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600 ${
                          errors.email
                            ? 'border-red-400 bg-red-50/40'
                            : 'border-slate-300 bg-white'
                        }`}
                      />
                      {errors.email && (
                        <p className="mt-1 text-xs text-red-600" role="alert">
                          {errors.email}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="apt-service"
                        className="block text-sm font-medium text-slate-800 mb-1.5"
                      >
                        Select Dental Service <span className="text-red-600">*</span>
                      </label>
                      <select
                        id="apt-service"
                        value={serviceId}
                        onChange={(e) => {
                          setServiceId(e.target.value);
                          if (errors.serviceId) {
                            setErrors((prev) => ({ ...prev, serviceId: undefined }));
                          }
                        }}
                        aria-invalid={Boolean(errors.serviceId)}
                        className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600 ${
                          errors.serviceId
                            ? 'border-red-400 bg-red-50/40'
                            : 'border-slate-300 bg-white'
                        }`}
                      >
                        {DENTAL_SERVICES.map((service) => (
                          <option key={service.id} value={service.id}>
                            {service.title}
                          </option>
                        ))}
                      </select>
                      {errors.serviceId && (
                        <p className="mt-1 text-xs text-red-600" role="alert">
                          {errors.serviceId}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="apt-date"
                      className="block text-sm font-medium text-slate-800 mb-1.5"
                    >
                      Select Appointment Date <span className="text-red-600">*</span>
                    </label>
                    <div className="relative max-w-xs">
                      <Calendar
                        className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
                      <input
                        id="apt-date"
                        type="date"
                        required
                        min={todayIso}
                        value={appointmentDate}
                        onChange={(e) => {
                          setAppointmentDate(e.target.value);
                          if (errors.appointmentDate) {
                            setErrors((prev) => ({
                              ...prev,
                              appointmentDate: undefined,
                            }));
                          }
                        }}
                        aria-invalid={Boolean(errors.appointmentDate)}
                        className={`w-full rounded-lg border pl-10 pr-3.5 py-2.5 text-sm text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-teal-600 ${
                          errors.appointmentDate
                            ? 'border-red-400 bg-red-50/40'
                            : 'border-slate-300 bg-white'
                        }`}
                      />
                    </div>
                    {errors.appointmentDate && (
                      <p className="mt-1 text-xs text-red-600" role="alert">
                        {errors.appointmentDate}
                      </p>
                    )}
                  </div>

                  <div>
                    <div className="flex items-center justify-between gap-4 mb-2">
                      <span className="block text-sm font-medium text-slate-800">
                        Select Available Time Slot <span className="text-red-600">*</span>
                      </span>
                      {isLoadingSlots && (
                        <span className="inline-flex items-center gap-1.5 text-xs text-slate-500">
                          <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                          Checking availability
                        </span>
                      )}
                    </div>

                    <div
                      role="radiogroup"
                      aria-label="Available time slots"
                      className="grid grid-cols-2 sm:grid-cols-4 gap-2.5"
                    >
                      {APPOINTMENT_SLOTS.map((slot) => {
                        const isBooked = bookedSlots.includes(slot.label);
                        const isSelected = timeSlot === slot.label;

                        return (
                          <button
                            key={slot.id}
                            type="button"
                            role="radio"
                            aria-checked={isSelected}
                            disabled={isBooked || isLoadingSlots}
                            onClick={() => {
                              setTimeSlot(slot.label);
                              if (errors.timeSlot) {
                                setErrors((prev) => ({ ...prev, timeSlot: undefined }));
                              }
                            }}
                            className={`flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-lg border text-sm font-medium tabular-nums transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
                              isBooked
                                ? 'border-slate-200 bg-slate-100 text-slate-400 cursor-not-allowed line-through'
                                : isSelected
                                  ? 'border-teal-700 bg-teal-700 text-white cursor-pointer'
                                  : 'border-sky-200 bg-sky-50/50 text-slate-800 hover:border-teal-600 hover:bg-sky-50 cursor-pointer'
                            }`}
                          >
                            <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>{slot.label}</span>
                          </button>
                        );
                      })}
                    </div>
                    {errors.timeSlot && (
                      <p className="mt-1.5 text-xs text-red-600" role="alert">
                        {errors.timeSlot}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="apt-message"
                      className="block text-sm font-medium text-slate-800 mb-1.5"
                    >
                      Additional Message{' '}
                      <span className="text-xs font-normal text-slate-500">(Optional)</span>
                    </label>
                    <textarea
                      id="apt-message"
                      rows={3}
                      maxLength={500}
                      placeholder="Briefly share your dental concern, symptoms, or preferred callback note"
                      value={message}
                      onChange={(e) => {
                        setMessage(e.target.value);
                        if (errors.message) {
                          setErrors((prev) => ({ ...prev, message: undefined }));
                        }
                      }}
                      aria-invalid={Boolean(errors.message)}
                      className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600 ${
                        errors.message
                          ? 'border-red-400 bg-red-50/40'
                          : 'border-slate-300 bg-white'
                      }`}
                    />
                    {errors.message && (
                      <p className="mt-1 text-xs text-red-600" role="alert">
                        {errors.message}
                      </p>
                    )}
                  </div>

                  <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm sm:text-base font-medium text-white bg-teal-700 hover:bg-teal-800 disabled:bg-teal-700/60 disabled:cursor-not-allowed rounded-lg transition-colors duration-150 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                          <span>Submitting Request...</span>
                        </>
                      ) : (
                        <span>Submit Appointment Request</span>
                      )}
                    </button>

                    <p className="text-xs text-slate-500">
                      Protected against duplicate requests.
                    </p>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
