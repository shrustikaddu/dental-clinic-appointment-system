import { useEffect, useState, type FormEvent } from 'react';
import { AlertCircle, Loader2, X } from 'lucide-react';
import { APPOINTMENT_SLOTS, DENTAL_SERVICES } from '../../config/clinic';
import type {
  AppointmentRecord,
  AppointmentStatus,
  AppointmentUpdatePayload,
} from '../../types/clinic';

interface EditAppointmentModalProps {
  appointment: AppointmentRecord | null;
  onClose: () => void;
  onSave: (appointmentId: string, payload: AppointmentUpdatePayload) => Promise<void>;
}

const STATUS_OPTIONS: Array<{ value: AppointmentStatus; label: string }> = [
  { value: 'requested', label: 'Pending (Requested)' },
  { value: 'confirmed', label: 'Confirmed' },
  { value: 'completed', label: 'Completed' },
  { value: 'cancelled', label: 'Cancelled' },
];

export function EditAppointmentModal({
  appointment,
  onClose,
  onSave,
}: EditAppointmentModalProps) {
  const [patientName, setPatientName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [email, setEmail] = useState('');
  const [serviceId, setServiceId] = useState(DENTAL_SERVICES[0].id);
  const [appointmentDate, setAppointmentDate] = useState('');
  const [timeSlot, setTimeSlot] = useState(APPOINTMENT_SLOTS[0].label);
  const [status, setStatus] = useState<AppointmentStatus>('requested');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!appointment) return;
    setPatientName(appointment.patientName);
    setMobileNumber(appointment.mobileNumber);
    setEmail(appointment.email ?? '');
    setServiceId(appointment.serviceId);
    setAppointmentDate(appointment.appointmentDate);
    setTimeSlot(appointment.timeSlot);
    setStatus(appointment.status);
    setMessage(appointment.message ?? '');
    setError(null);
  }, [appointment]);

  useEffect(() => {
    if (!appointment) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSaving) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [appointment, isSaving, onClose]);

  if (!appointment) return null;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSaving) return;

    const trimmedName = patientName.trim();
    const digits = mobileNumber.replace(/\D/g, '');
    const normalizedPhone = digits.length > 10 ? digits.slice(-10) : digits;
    const trimmedEmail = email.trim();

    if (trimmedName.length < 2) {
      setError('Patient name must be at least 2 characters.');
      return;
    }
    if (!/^[6-9]\d{9}$/.test(normalizedPhone)) {
      setError('Mobile number must be a valid 10-digit Indian number.');
      return;
    }
    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid email address or leave it blank.');
      return;
    }
    if (!appointmentDate) {
      setError('Please select an appointment date.');
      return;
    }
    if (!timeSlot) {
      setError('Please select a time slot.');
      return;
    }

    const selectedService =
      DENTAL_SERVICES.find((s) => s.id === serviceId) ?? DENTAL_SERVICES[0];

    setError(null);
    setIsSaving(true);

    try {
      await onSave(appointment.id, {
        patientName: trimmedName,
        mobileNumber: normalizedPhone,
        email: trimmedEmail || undefined,
        serviceId: selectedService.id,
        serviceTitle: selectedService.title,
        appointmentDate,
        timeSlot,
        status,
        message: message.trim() || undefined,
      });
      onClose();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to update appointment. Please try again.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-appointment-title"
      className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={() => !isSaving && onClose()}
    >
      <div
        className="w-full max-w-xl bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-slate-200">
          <div>
            <p className="text-xs font-mono text-teal-700 tabular-nums">
              {appointment.referenceCode}
            </p>
            <h2
              id="edit-appointment-title"
              className="font-display text-lg font-bold text-slate-900"
            >
              Edit &amp; Reschedule Appointment
            </h2>
          </div>
          <button
            type="button"
            disabled={isSaving}
            onClick={onClose}
            aria-label="Close modal"
            className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[80vh] overflow-y-auto">
          {error && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-900"
            >
              <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" aria-hidden="true" />
              <p>{error}</p>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="edit-patient-name"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Patient Name
              </label>
              <input
                id="edit-patient-name"
                type="text"
                required
                value={patientName}
                onChange={(e) => setPatientName(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>

            <div>
              <label
                htmlFor="edit-mobile"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Mobile Number
              </label>
              <input
                id="edit-mobile"
                type="tel"
                required
                value={mobileNumber}
                onChange={(e) => setMobileNumber(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="edit-email"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Email (Optional)
              </label>
              <input
                id="edit-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>

            <div>
              <label
                htmlFor="edit-service"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Dental Service
              </label>
              <select
                id="edit-service"
                value={serviceId}
                onChange={(e) => setServiceId(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
              >
                {DENTAL_SERVICES.map((service) => (
                  <option key={service.id} value={service.id}>
                    {service.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label
                htmlFor="edit-date"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Appointment Date
              </label>
              <input
                id="edit-date"
                type="date"
                required
                value={appointmentDate}
                onChange={(e) => setAppointmentDate(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-teal-600"
              />
            </div>

            <div>
              <label
                htmlFor="edit-slot"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Time Slot
              </label>
              <select
                id="edit-slot"
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 bg-white tabular-nums focus:outline-none focus:ring-2 focus:ring-teal-600"
              >
                {APPOINTMENT_SLOTS.map((slot) => (
                  <option key={slot.id} value={slot.label}>
                    {slot.label}
                  </option>
                ))}
                {!APPOINTMENT_SLOTS.some((s) => s.label === timeSlot) && (
                  <option value={timeSlot}>{timeSlot}</option>
                )}
              </select>
            </div>

            <div>
              <label
                htmlFor="edit-status"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Status
              </label>
              <select
                id="edit-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as AppointmentStatus)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-teal-600"
              >
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="edit-message"
              className="block text-xs font-medium text-slate-700 mb-1"
            >
              Patient / Clinical Notes (Optional)
            </label>
            <textarea
              id="edit-message"
              rows={3}
              maxLength={500}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
            />
          </div>

          <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-3">
            <button
              type="button"
              disabled={isSaving}
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-2 px-5 py-2 text-sm font-medium text-white bg-teal-700 hover:bg-teal-800 disabled:bg-teal-700/60 rounded-lg transition-colors cursor-pointer"
            >
              {isSaving && <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />}
              <span>Save Changes</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
