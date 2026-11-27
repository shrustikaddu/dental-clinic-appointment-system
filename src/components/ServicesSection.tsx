import {
  ArrowRight,
  Baby,
  ClipboardCheck,
  HeartPulse,
  Scissors,
  ShieldCheck,
  Smile,
  Stethoscope,
  Zap,
} from 'lucide-react';
import { CLINIC_INFO, DENTAL_SERVICES } from '../config/clinic';
import type { DentalService } from '../types/clinic';

interface ServicesSectionProps {
  onSelectService: (service: DentalService) => void;
}

const SERVICE_ICONS = {
  HeartPulse,
  ShieldCheck,
  Smile,
  Scissors,
  Stethoscope,
  Zap,
  Baby,
  ClipboardCheck,
} as const;

export function ServicesSection({ onSelectService }: ServicesSectionProps) {
  return (
    <section id="services" className="bg-sky-50/40 py-16 lg:py-22 border-b border-sky-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10 border-b border-sky-200/70">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-teal-700 mb-2">
              Dental Services <span aria-hidden="true" className="mx-1.5 text-slate-300">·</span> Multispeciality Care
            </p>
            <h2
              className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-slate-900"
              style={{ textWrap: 'balance' }}
            >
              Comprehensive Treatments Under One Roof
            </h2>
            <p className="mt-3 text-base text-slate-600 leading-relaxed">
              Select a treatment area below to request an evaluation with {CLINIC_INFO.doctorName}. Every treatment plan is personalized after an in-clinic check-up.
            </p>
          </div>

          <p className="text-xs sm:text-sm text-slate-600 max-w-sm bg-white border border-sky-100 rounded-lg px-4 py-3">
            {CLINIC_INFO.adminPlaceholders.feePolicy}
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {DENTAL_SERVICES.map((service) => {
            const Icon = SERVICE_ICONS[service.iconName];
            return (
              <article
                key={service.id}
                className="bg-white rounded-xl border border-sky-100 hover:border-teal-600/40 transition-colors duration-150 p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-4 mb-5">
                    <div className="w-10 h-10 rounded-lg bg-sky-50 border border-sky-100 flex items-center justify-center">
                      <Icon className="w-5 h-5 text-teal-700" aria-hidden="true" />
                    </div>
                    <span className="font-display text-xs font-semibold text-slate-400 tabular-nums">
                      {service.number}
                    </span>
                  </div>

                  <h3 className="font-display text-lg font-semibold text-slate-900 leading-snug">
                    {service.title}
                  </h3>

                  <p className="mt-2.5 text-sm text-slate-600 leading-relaxed">
                    {service.summary}
                  </p>

                  <ul className="mt-4 pt-4 border-t border-sky-100/80 space-y-1.5 text-xs text-slate-600">
                    {service.focusAreas.map((point) => (
                      <li key={point} className="flex items-start gap-2">
                        <span aria-hidden="true" className="text-teal-700 font-bold leading-4">
                          ·
                        </span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 pt-4 border-t border-sky-100/80">
                  <button
                    type="button"
                    onClick={() => onSelectService(service)}
                    className="w-full inline-flex items-center justify-between px-3.5 py-2.5 text-sm font-medium text-teal-800 bg-sky-50 hover:bg-teal-700 hover:text-white rounded-lg transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600"
                  >
                    <span>Book This Service</span>
                    <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
