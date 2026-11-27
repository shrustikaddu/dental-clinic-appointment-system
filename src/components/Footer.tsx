import { MapPin, MessageSquare, Phone } from 'lucide-react';
import { CLINIC_INFO, DENTAL_SERVICES } from '../config/clinic';
import type { DentalService, SectionId } from '../types/clinic';

interface FooterProps {
  onNavigate: (section: SectionId) => void;
  onSelectService: (service: DentalService) => void;
  onOpenAdmin?: () => void;
}

const FOOTER_LINKS: Array<{ id: SectionId; label: string }> = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About Us' },
  { id: 'services', label: 'Dental Services' },
  { id: 'booking', label: 'Appointment Booking' },
  { id: 'gallery', label: 'Clinic Gallery' },
  { id: 'contact', label: 'Contact Us' },
];

export function Footer({ onNavigate, onSelectService, onOpenAdmin }: FooterProps) {
  return (
    <footer className="bg-slate-900 text-slate-300 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-4 space-y-3">
            <h2 className="font-display text-lg font-bold text-white">
              {CLINIC_INFO.fullName}
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Multispeciality dental care in {CLINIC_INFO.locationDisplay}, committed to transparent clinical guidance and comfortable dental treatment.
            </p>
            <p className="text-xs text-slate-400">
              {CLINIC_INFO.adminPlaceholders.streetAddress}
            </p>
          </div>

          <div className="lg:col-span-2">
            <h3 className="font-display text-sm font-semibold text-white mb-4">
              Navigation
            </h3>
            <ul className="space-y-2.5 text-sm">
              {FOOTER_LINKS.map((link) => (
                <li key={link.id}>
                  <a
                    href={`#${link.id}`}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigate(link.id);
                    }}
                    className="text-slate-300 hover:text-white transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3">
            <h3 className="font-display text-sm font-semibold text-white mb-4">
              Dental Services
            </h3>
            <ul className="space-y-2 text-sm">
              {DENTAL_SERVICES.map((service) => (
                <li key={service.id}>
                  <button
                    type="button"
                    onClick={() => onSelectService(service)}
                    className="text-left text-slate-300 hover:text-white transition-colors cursor-pointer"
                  >
                    {service.title}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-4">
            <h3 className="font-display text-sm font-semibold text-white">
              Clinic Contact
            </h3>
            <div className="space-y-3 text-sm">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-teal-400 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{CLINIC_INFO.locationDisplay}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-teal-400 shrink-0" aria-hidden="true" />
                <a
                  href={CLINIC_INFO.phoneHref}
                  className="text-white font-medium hover:text-teal-300 transition-colors tabular-nums"
                >
                  {CLINIC_INFO.phoneDisplay}
                </a>
              </div>
              <div className="flex items-center gap-2.5">
                <MessageSquare className="w-4 h-4 text-teal-400 shrink-0" aria-hidden="true" />
                <a
                  href={CLINIC_INFO.whatsappBaseUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white transition-colors"
                >
                  WhatsApp Appointment Desk
                </a>
              </div>
            </div>
            <p className="text-xs text-slate-400 pt-2 border-t border-slate-800">
              {CLINIC_INFO.adminPlaceholders.timings}
            </p>
          </div>
        </div>

        <div className="mt-12 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-400">
          <p>
            © {new Date().getFullYear()} {CLINIC_INFO.fullName}. All rights reserved.
          </p>
          <div className="flex flex-wrap items-center gap-4">
            <p>
              Unconfirmed clinic credentials, fees, and timings are marked for administrator update.
            </p>
            {onOpenAdmin && (
              <a
                href="/admin"
                onClick={(e) => {
                  e.preventDefault();
                  onOpenAdmin();
                }}
                className="text-slate-400 hover:text-white underline transition-colors whitespace-nowrap"
              >
                Clinic Admin
              </a>
            )}
          </div>
        </div>
      </div>
    </footer>
  );
}
