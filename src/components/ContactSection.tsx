import { useState, type FormEvent } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  Loader2,
  MapPin,
  MessageSquare,
  Navigation,
  Phone,
  Send,
} from 'lucide-react';
import { CLINIC_INFO } from '../config/clinic';
import { clinicRepository } from '../services/clinicRepository';
import type { ContactInquiryRecord } from '../types/clinic';

interface ContactErrors {
  fullName?: string;
  phoneOrEmail?: string;
  subject?: string;
  message?: string;
}

export function ContactSection() {
  const [fullName, setFullName] = useState('');
  const [phoneOrEmail, setPhoneOrEmail] = useState('');
  const [subject, setSubject] = useState('General Inquiry');
  const [message, setMessage] = useState('');

  const [errors, setErrors] = useState<ContactErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [sentInquiry, setSentInquiry] = useState<ContactInquiryRecord | null>(null);
  const [copiedPhone, setCopiedPhone] = useState(false);

  const handleCopyPhone = async () => {
    try {
      await navigator.clipboard.writeText(CLINIC_INFO.phoneDisplay);
      setCopiedPhone(true);
      setTimeout(() => setCopiedPhone(false), 2000);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  const validate = (): ContactErrors => {
    const next: ContactErrors = {};
    if (!fullName.trim() || fullName.trim().length < 2) {
      next.fullName = 'Please enter your name.';
    }

    const contactValue = phoneOrEmail.trim();
    const digits = contactValue.replace(/\D/g, '');
    const normalizedPhone = digits.length > 10 ? digits.slice(-10) : digits;
    const isPhone = /^[6-9]\d{9}$/.test(normalizedPhone);
    const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contactValue);

    if (!contactValue || (!isPhone && !isEmail)) {
      next.phoneOrEmail = 'Please enter a valid 10-digit mobile number or email address.';
    }

    if (!subject.trim()) {
      next.subject = 'Please select an inquiry topic.';
    }

    if (!message.trim() || message.trim().length < 10) {
      next.message = 'Please enter a message of at least 10 characters.';
    }

    return next;
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    setSubmitError(null);
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setIsSubmitting(true);
    try {
      const record = await clinicRepository.createContactInquiry({
        fullName: fullName.trim(),
        phoneOrEmail: phoneOrEmail.trim(),
        subject,
        message: message.trim(),
      });
      setSentInquiry(record);
      setFullName('');
      setPhoneOrEmail('');
      setMessage('');
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Unable to send your message right now. Please call +91 94498 56474.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const whatsappGeneralUrl = `${CLINIC_INFO.whatsappBaseUrl}?text=${encodeURIComponent(
    `Hello ${CLINIC_INFO.fullName}, I have a question regarding dental care.`
  )}`;

  return (
    <section id="contact" className="bg-white py-16 lg:py-22">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl pb-10">
          <p className="text-sm font-medium text-teal-700 mb-2">
            Contact Us <span aria-hidden="true" className="mx-1.5 text-slate-300">·</span> {CLINIC_INFO.locationDisplay}
          </p>
          <h2
            className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-slate-900"
            style={{ textWrap: 'balance' }}
          >
            Visit or Reach Our Clinic in Vijayapura
          </h2>
          <p className="mt-3 text-base text-slate-600 leading-relaxed">
            Call us directly, message on WhatsApp, check directions to Vijayapura, or send an inquiry using the form below.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Column: Address, Phone, WhatsApp, Maps */}
          <div className="lg:col-span-5 space-y-6">
            <div className="rounded-xl border border-sky-100 bg-sky-50/50 p-6 space-y-5">
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-lg bg-white border border-sky-100 flex items-center justify-center shrink-0">
                  <MapPin className="w-5 h-5 text-teal-700" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-display text-sm font-semibold text-slate-900">
                    Clinic Address
                  </h3>
                  <p className="mt-1 text-sm font-medium text-slate-800">
                    {CLINIC_INFO.fullName}
                  </p>
                  <p className="text-sm text-slate-700">{CLINIC_INFO.locationDisplay}</p>
                  <p className="mt-1 text-xs text-slate-500">
                    {CLINIC_INFO.adminPlaceholders.streetAddress}
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-sky-200/70 flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-lg bg-white border border-sky-100 flex items-center justify-center shrink-0">
                  <Phone className="w-5 h-5 text-teal-700" aria-hidden="true" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-display text-sm font-semibold text-slate-900">
                    Phone Number
                  </h3>
                  <div className="mt-1 flex flex-wrap items-center gap-2.5">
                    <a
                      href={CLINIC_INFO.phoneHref}
                      className="text-base font-semibold text-slate-900 hover:text-teal-700 transition-colors tabular-nums"
                    >
                      {CLINIC_INFO.phoneDisplay}
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyPhone}
                      className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-slate-600 bg-white border border-sky-200 hover:bg-sky-50 rounded-md transition-colors cursor-pointer"
                    >
                      {copiedPhone ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-teal-700" aria-hidden="true" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-sky-200/70 flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-lg bg-white border border-sky-100 flex items-center justify-center shrink-0">
                  <Clock className="w-5 h-5 text-teal-700" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-display text-sm font-semibold text-slate-900">
                    Clinic Timings
                  </h3>
                  <p className="mt-1 text-sm text-slate-600">
                    {CLINIC_INFO.adminPlaceholders.timings}
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-sky-200/70 flex flex-wrap gap-3">
                <a
                  href={CLINIC_INFO.phoneHref}
                  className="flex-1 min-w-[140px] inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors"
                >
                  <Phone className="w-4 h-4" aria-hidden="true" />
                  <span>Call Now</span>
                </a>
                <a
                  href={whatsappGeneralUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 min-w-[140px] inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors"
                >
                  <MessageSquare className="w-4 h-4" aria-hidden="true" />
                  <span>WhatsApp Us</span>
                </a>
              </div>
            </div>

            {/* Google Maps Integration Card */}
            <div className="rounded-xl border border-sky-200/80 overflow-hidden bg-white">
              <div className="relative h-52 bg-gradient-to-br from-sky-100 via-sky-50 to-teal-50 p-6 flex flex-col justify-between">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-medium text-teal-800">
                      Google Maps Location
                    </p>
                    <h3 className="font-display text-lg font-bold text-slate-900 mt-0.5">
                      {CLINIC_INFO.city}, {CLINIC_INFO.state}
                    </h3>
                  </div>
                  <div className="w-10 h-10 rounded-full bg-white border border-sky-200 flex items-center justify-center shadow-sm">
                    <MapPin className="w-5 h-5 text-teal-700" aria-hidden="true" />
                  </div>
                </div>

                <div className="bg-white/95 backdrop-blur-xs rounded-lg border border-sky-100 p-3.5 text-xs text-slate-600">
                  <p className="font-medium text-slate-900">{CLINIC_INFO.fullName}</p>
                  <p className="mt-0.5">{CLINIC_INFO.locationDisplay}</p>
                </div>
              </div>

              <div className="p-4 bg-white border-t border-sky-100 flex flex-wrap items-center justify-between gap-3">
                <a
                  href={CLINIC_INFO.googleMapsSearchUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-teal-700 hover:text-teal-800 transition-colors"
                >
                  <ExternalLink className="w-4 h-4" aria-hidden="true" />
                  <span>Open in Google Maps</span>
                </a>

                <a
                  href="https://www.google.com/maps/dir/?api=1&destination=Vijayapura+Karnataka+India"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-800 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-md transition-colors"
                >
                  <Navigation className="w-3.5 h-3.5 text-teal-700" aria-hidden="true" />
                  <span>Get Directions</span>
                </a>
              </div>
            </div>
          </div>

          {/* Right Column: Contact Form */}
          <div className="lg:col-span-7">
            <div className="rounded-xl border border-sky-200/80 bg-white p-6 sm:p-8 shadow-sm">
              <h3 className="font-display text-xl font-bold text-slate-900">
                Send a Message to the Clinic
              </h3>
              <p className="mt-1.5 text-sm text-slate-600">
                Have a question about dental treatments, pediatric visits, or clinic directions? Write to us below.
              </p>

              {sentInquiry ? (
                <div
                  role="status"
                  aria-live="polite"
                  className="mt-6 rounded-xl border border-teal-200 bg-teal-50/50 p-6 space-y-4"
                >
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-6 h-6 text-teal-700 shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <h4 className="font-display text-base font-semibold text-slate-900">
                        Inquiry Sent Successfully
                      </h4>
                      <p className="mt-1 text-sm text-slate-600">
                        Thank you, {sentInquiry.fullName}. Your message (Ref:{' '}
                        <span className="font-mono font-semibold text-slate-900 tabular-nums">
                          {sentInquiry.referenceCode}
                        </span>
                        ) has been recorded. For immediate help, please call{' '}
                        <a
                          href={CLINIC_INFO.phoneHref}
                          className="font-medium text-teal-700 underline tabular-nums"
                        >
                          {CLINIC_INFO.phoneDisplay}
                        </a>
                        .
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSentInquiry(null)}
                    className="px-4 py-2 text-sm font-medium text-teal-800 bg-white border border-teal-200 hover:bg-teal-50 rounded-lg transition-colors cursor-pointer"
                  >
                    Send Another Inquiry
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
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
                        htmlFor="contact-name"
                        className="block text-sm font-medium text-slate-800 mb-1.5"
                      >
                        Your Name <span className="text-red-600">*</span>
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        required
                        placeholder="Enter your name"
                        value={fullName}
                        onChange={(e) => {
                          setFullName(e.target.value);
                          if (errors.fullName) {
                            setErrors((prev) => ({ ...prev, fullName: undefined }));
                          }
                        }}
                        aria-invalid={Boolean(errors.fullName)}
                        className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600 ${
                          errors.fullName
                            ? 'border-red-400 bg-red-50/40'
                            : 'border-slate-300 bg-white'
                        }`}
                      />
                      {errors.fullName && (
                        <p className="mt-1 text-xs text-red-600" role="alert">
                          {errors.fullName}
                        </p>
                      )}
                    </div>

                    <div>
                      <label
                        htmlFor="contact-info"
                        className="block text-sm font-medium text-slate-800 mb-1.5"
                      >
                        Mobile Number or Email <span className="text-red-600">*</span>
                      </label>
                      <input
                        id="contact-info"
                        type="text"
                        required
                        placeholder="10-digit mobile or email"
                        value={phoneOrEmail}
                        onChange={(e) => {
                          setPhoneOrEmail(e.target.value);
                          if (errors.phoneOrEmail) {
                            setErrors((prev) => ({ ...prev, phoneOrEmail: undefined }));
                          }
                        }}
                        aria-invalid={Boolean(errors.phoneOrEmail)}
                        className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-600 ${
                          errors.phoneOrEmail
                            ? 'border-red-400 bg-red-50/40'
                            : 'border-slate-300 bg-white'
                        }`}
                      />
                      {errors.phoneOrEmail && (
                        <p className="mt-1 text-xs text-red-600" role="alert">
                          {errors.phoneOrEmail}
                        </p>
                      )}
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-subject"
                      className="block text-sm font-medium text-slate-800 mb-1.5"
                    >
                      Inquiry Topic <span className="text-red-600">*</span>
                    </label>
                    <select
                      id="contact-subject"
                      value={subject}
                      onChange={(e) => setSubject(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600"
                    >
                      <option value="General Inquiry">General Inquiry</option>
                      <option value="Appointment Question">Appointment Question</option>
                      <option value="Treatment Information">Treatment Information</option>
                      <option value="Clinic Address & Directions">
                        Clinic Address &amp; Directions
                      </option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="contact-message"
                      className="block text-sm font-medium text-slate-800 mb-1.5"
                    >
                      Message <span className="text-red-600">*</span>
                    </label>
                    <textarea
                      id="contact-message"
                      rows={4}
                      placeholder="How can our dental team assist you?"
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

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm sm:text-base font-medium text-white bg-slate-900 hover:bg-slate-800 disabled:bg-slate-700 disabled:cursor-not-allowed rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                        <span>Sending Message...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" aria-hidden="true" />
                        <span>Send Message</span>
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
