import { motion } from 'motion/react';
import { Calendar, CheckCircle2, Phone, Shield, Stethoscope, UserCheck } from 'lucide-react';
import { CLINIC_INFO, HERO_IMAGE } from '../config/clinic';
import type { SectionId } from '../types/clinic';
import { SafeImage } from './SafeImage';

interface HeroSectionProps {
  onNavigate: (section: SectionId) => void;
}

const CARE_HIGHLIGHTS = [
  {
    number: '01',
    title: 'Multispeciality Care',
    detail:
      'Endodontic, orthodontic, restorative, surgical, laser, and pediatric dental treatments coordinated under one roof.',
  },
  {
    number: '02',
    title: 'Sterile Clinical Protocols',
    detail:
      'Structured instrument sterilization and hygienic operatory standards across every consultation and procedure.',
  },
  {
    number: '03',
    title: 'Clear Clinical Guidance',
    detail:
      'Step-by-step explanation of oral findings and available treatment choices before any procedure begins.',
  },
  {
    number: '04',
    title: 'Direct Appointment Desk',
    detail:
      'Request preferred appointment dates online with straightforward confirmation via phone or WhatsApp.',
  },
];

const TRUST_COMMITMENTS = [
  {
    icon: Shield,
    title: 'Transparent Care Process',
    description:
      'Every visit begins with an unhurried oral examination and honest clinical guidance tailored to your dental health.',
  },
  {
    icon: UserCheck,
    title: 'Comfort-Focused Approach',
    description:
      'Thoughtful chairside communication and gentle local anaesthesia techniques designed to ease dental anxiety.',
  },
  {
    icon: Stethoscope,
    title: 'Modern Clinical Support',
    description:
      'Equipped for digital diagnostics, laser soft-tissue procedures, and precision restorative care.',
  },
  {
    icon: CheckCircle2,
    title: 'Family & Pediatric Welcome',
    description:
      'Attentive dental care designed for children, adults, and senior family members in Vijayapura.',
  },
];

export function HeroSection({ onNavigate }: HeroSectionProps) {
  return (
    <section id="home" className="bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-14 lg:pt-14 lg:pb-18">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 flex flex-col justify-center"
          >
            <p className="text-sm font-medium text-teal-700 mb-4">
              {CLINIC_INFO.locationDisplay} <span aria-hidden="true" className="mx-1.5 text-slate-300">·</span> Multispeciality Dental Care
            </p>

            <h1
              className="font-display font-bold tracking-tight text-slate-900 leading-[1.12] max-w-2xl"
              style={{
                fontSize: 'clamp(2.15rem, 3.8vw, 3.35rem)',
                textWrap: 'balance',
              }}
            >
              {CLINIC_INFO.fullName}
            </h1>

            <p className="mt-5 text-base sm:text-lg text-slate-600 leading-relaxed max-w-xl">
              Dedicated to thoughtful, comprehensive oral healthcare for families in Vijayapura. From routine dental consultations and children&apos;s dentistry to root canal care, braces, surgical procedures, and laser dentistry.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <button
                type="button"
                onClick={() => onNavigate('booking')}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm sm:text-base font-medium text-white bg-teal-700 hover:bg-teal-800 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
              >
                <Calendar className="w-4 h-4" aria-hidden="true" />
                <span>Book Appointment</span>
              </button>

              <a
                href={CLINIC_INFO.phoneHref}
                className="inline-flex items-center justify-center gap-2 px-6 py-3 text-sm sm:text-base font-medium text-slate-900 bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 focus-visible:ring-offset-2"
              >
                <Phone className="w-4 h-4 text-teal-700" aria-hidden="true" />
                <span>Call Now · {CLINIC_INFO.phoneDisplay}</span>
              </a>
            </div>

            <div className="mt-8 pt-6 border-t border-sky-100 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs sm:text-sm text-slate-500">
              <span>{CLINIC_INFO.doctorName}</span>
              <span aria-hidden="true" className="text-slate-300">/</span>
              <span>{CLINIC_INFO.locationDisplay}</span>
              <span aria-hidden="true" className="text-slate-300">/</span>
              <span className="tabular-nums">{CLINIC_INFO.phoneDisplay}</span>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 flex flex-col"
          >
            <div className="relative flex-1 min-h-[260px] sm:min-h-[340px] lg:min-h-[420px] rounded-xl overflow-hidden border border-sky-100 bg-sky-50">
              <SafeImage
                src={HERO_IMAGE.src}
                alt={HERO_IMAGE.alt}
                fallbackTitle={CLINIC_INFO.fullName}
                className="w-full h-full lg:h-full object-cover"
              />
            </div>
            <p className="mt-2.5 text-xs text-slate-500">
              Illustrative dental clinic interior — authentic clinic photography to be updated by clinic administrator.
            </p>
          </motion.div>
        </div>

        {/* Full-width Dental Care Highlights Strip */}
        <div className="mt-12 lg:mt-16 pt-10 border-t border-sky-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          {CARE_HIGHLIGHTS.map((item) => (
            <div key={item.number} className="space-y-2">
              <p className="font-display text-xs font-semibold text-teal-700 tabular-nums">
                {item.number}
              </p>
              <h2 className="font-display text-base font-semibold text-slate-900">
                {item.title}
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                {item.detail}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Patient Trust Section */}
      <div className="bg-sky-50/70 border-y border-sky-100 py-14 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-sky-200/70">
            <div>
              <p className="text-sm font-medium text-teal-700 mb-2">
                Patient Trust &amp; Standards
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                Care Designed Around Comfort and Clarity
              </h2>
            </div>
            <p className="text-sm text-slate-600 max-w-md">
              Verified clinic commitments for patients visiting our practice in {CLINIC_INFO.locationDisplay}.
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {TRUST_COMMITMENTS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="bg-white rounded-xl border border-sky-100 p-6 flex flex-col justify-between"
                >
                  <div>
                    <div className="w-10 h-10 rounded-lg bg-sky-50 border border-sky-100 flex items-center justify-center mb-4">
                      <Icon className="w-5 h-5 text-teal-700" aria-hidden="true" />
                    </div>
                    <h3 className="font-display text-base font-semibold text-slate-900">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
