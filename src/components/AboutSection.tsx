import { Award, Building2, ClipboardList, HeartHandshake } from 'lucide-react';
import { CLINIC_INFO, DOCTOR_IMAGE } from '../config/clinic';
import type { SectionId } from '../types/clinic';
import { SafeImage } from './SafeImage';

interface AboutSectionProps {
  onNavigate: (section: SectionId) => void;
}

export function AboutSection({ onNavigate }: AboutSectionProps) {
  return (
    <section id="about" className="bg-white py-16 lg:py-22 border-b border-sky-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
          <div className="lg:col-span-5 flex flex-col">
            <div className="flex-1 rounded-xl overflow-hidden border border-sky-100 bg-sky-50 min-h-[340px]">
              <SafeImage
                src={DOCTOR_IMAGE.src}
                alt={DOCTOR_IMAGE.alt}
                fallbackTitle={CLINIC_INFO.doctorName}
                className="w-full h-full object-cover object-top"
              />
            </div>
            <p className="mt-3 text-xs text-slate-500 leading-relaxed">
              Illustrative placeholder portrait — authentic photograph of {CLINIC_INFO.doctorName} to be updated by clinic administrator.
            </p>
          </div>

          <div className="lg:col-span-7 flex flex-col justify-center">
            <p className="text-sm font-medium text-teal-700 mb-2">
              About Us <span aria-hidden="true" className="mx-1.5 text-slate-300">·</span> {CLINIC_INFO.locationDisplay}
            </p>
            <h2
              className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-slate-900"
              style={{ textWrap: 'balance' }}
            >
              Patient-Centered Multispeciality Dentistry in Vijayapura
            </h2>
            <p className="mt-4 text-base text-slate-600 leading-relaxed">
              {CLINIC_INFO.fullName} provides coordinated dental care across general, restorative, endodontic, orthodontic, surgical, laser, and pediatric dentistry. Our practice is structured around unhurried clinical assessments, clear communication, and reliable hygiene standards.
            </p>

            {/* Doctor Profile Details */}
            <div className="mt-8 rounded-xl border border-sky-100 bg-sky-50/50 p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-sky-200/70">
                <div>
                  <h3 className="font-display text-lg font-bold text-slate-900">
                    {CLINIC_INFO.doctorName}
                  </h3>
                  <p className="text-sm text-teal-700 font-medium">
                    Lead Dental Practitioner
                  </p>
                </div>
                <span className="text-xs text-slate-500">
                  {CLINIC_INFO.locationDisplay}
                </span>
              </div>

              <dl className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <dt className="text-xs font-medium text-slate-500">
                    Qualifications &amp; Registration
                  </dt>
                  <dd className="mt-1 text-slate-700">
                    {CLINIC_INFO.adminPlaceholders.qualifications}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-slate-500">
                    Clinic Consultation Timings
                  </dt>
                  <dd className="mt-1 text-slate-700">
                    {CLINIC_INFO.adminPlaceholders.timings}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-slate-500">
                    Direct Contact Number
                  </dt>
                  <dd className="mt-1 font-medium text-slate-900 tabular-nums">
                    <a
                      href={CLINIC_INFO.phoneHref}
                      className="hover:text-teal-700 transition-colors"
                    >
                      {CLINIC_INFO.phoneDisplay}
                    </a>
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-slate-500">
                    Clinic Address
                  </dt>
                  <dd className="mt-1 text-slate-700">
                    {CLINIC_INFO.locationDisplay} ({CLINIC_INFO.adminPlaceholders.streetAddress})
                  </dd>
                </div>
              </dl>
            </div>

            {/* Care Approach & Facilities */}
            <div className="mt-8 grid grid-cols-1 sm:grid-cols-3 gap-6">
              <div>
                <div className="flex items-center gap-2 text-slate-900 font-display font-semibold text-sm">
                  <HeartHandshake className="w-4 h-4 text-teal-700 shrink-0" aria-hidden="true" />
                  <span>Clinical Approach</span>
                </div>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Gentle, evidence-guided care focused on preserving natural teeth and easing patient discomfort.
                </p>
              </div>

              <div>
                <div className="flex items-center gap-2 text-slate-900 font-display font-semibold text-sm">
                  <Building2 className="w-4 h-4 text-teal-700 shrink-0" aria-hidden="true" />
                  <span>Clinic Environment</span>
                </div>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Calm reception lounge, sunlit treatment operatory, and dedicated clinical hygiene protocols.
                </p>
              </div>

              <div>
                <div className="flex items-center gap-2 text-slate-900 font-display font-semibold text-sm">
                  <ClipboardList className="w-4 h-4 text-teal-700 shrink-0" aria-hidden="true" />
                  <span>Coordinated Visits</span>
                </div>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Structured examination, transparent treatment plan review, and scheduled follow-ups.
                </p>
              </div>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('booking')}
                className="inline-flex items-center justify-center px-5 py-2.5 text-sm font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
              >
                Schedule a Consultation
              </button>
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <Award className="w-4 h-4 text-teal-700 shrink-0" aria-hidden="true" />
                <span>Verified clinic details only — no unconfirmed credentials listed</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
