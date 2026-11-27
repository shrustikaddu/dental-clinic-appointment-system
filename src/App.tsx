import { useCallback, useEffect, useState } from 'react';
import { AboutSection } from './components/AboutSection';
import { AdminPortal } from './components/admin/AdminPortal';
import { AppointmentSection } from './components/AppointmentSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { GallerySection } from './components/GallerySection';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { ServicesSection } from './components/ServicesSection';
import { DENTAL_SERVICES } from './config/clinic';
import { useDocumentMeta } from './hooks/useDocumentMeta';
import type { DentalService, SectionId } from './types/clinic';

const SECTION_IDS: SectionId[] = [
  'home',
  'about',
  'services',
  'booking',
  'gallery',
  'contact',
];

function isAdminLocation(): boolean {
  const path = window.location.pathname.toLowerCase();
  const hash = window.location.hash.toLowerCase();
  return path.startsWith('/admin') || hash === '#admin';
}

export default function App() {
  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(() => isAdminLocation());
  const [activeSection, setActiveSection] = useState<SectionId>('home');
  const [selectedServiceId, setSelectedServiceId] = useState<string>(
    DENTAL_SERVICES[0].id
  );

  useDocumentMeta(activeSection);

  useEffect(() => {
    const handlePopState = () => {
      setIsAdminRoute(isAdminLocation());
    };
    window.addEventListener('popstate', handlePopState);
    window.addEventListener('hashchange', handlePopState);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('hashchange', handlePopState);
    };
  }, []);

  const openAdminPortal = useCallback(() => {
    window.history.pushState(null, '', '/admin');
    setIsAdminRoute(true);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const returnToPublicSite = useCallback(() => {
    window.history.pushState(null, '', '/');
    setIsAdminRoute(false);
    setActiveSection('home');
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const navigateToSection = useCallback((section: SectionId) => {
    setActiveSection(section);
    const el = document.getElementById(section);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    if (window.location.hash !== `#${section}`) {
      window.history.replaceState(null, '', `#${section}`);
    }
  }, []);

  const handleSelectServiceForBooking = useCallback(
    (service: DentalService) => {
      setSelectedServiceId(service.id);
      navigateToSection('booking');
    },
    [navigateToSection]
  );

  useEffect(() => {
    if (isAdminRoute) return;

    const hash = window.location.hash.replace('#', '') as SectionId;
    if (SECTION_IDS.includes(hash)) {
      setActiveSection(hash);
      const target = document.getElementById(hash);
      if (target) {
        setTimeout(() => {
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 80);
      }
    }
  }, [isAdminRoute]);

  useEffect(() => {
    if (isAdminRoute) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);

        if (visible.length > 0) {
          const id = visible[0].target.id as SectionId;
          if (SECTION_IDS.includes(id)) {
            setActiveSection(id);
          }
        }
      },
      {
        rootMargin: '-25% 0px -55% 0px',
        threshold: [0.1, 0.35, 0.6],
      }
    );

    SECTION_IDS.forEach((id) => {
      const element = document.getElementById(id);
      if (element) observer.observe(element);
    });

    return () => observer.disconnect();
  }, [isAdminRoute]);

  if (isAdminRoute) {
    return <AdminPortal onBackToSite={returnToPublicSite} />;
  }

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      <Navbar activeSection={activeSection} onNavigate={navigateToSection} />
      <main className="flex-1">
        <HeroSection onNavigate={navigateToSection} />
        <AboutSection onNavigate={navigateToSection} />
        <ServicesSection onSelectService={handleSelectServiceForBooking} />
        <AppointmentSection preselectedServiceId={selectedServiceId} />
        <GallerySection />
        <ContactSection />
      </main>
      <Footer
        onNavigate={navigateToSection}
        onSelectService={handleSelectServiceForBooking}
        onOpenAdmin={openAdminPortal}
      />
    </div>
  );
}
