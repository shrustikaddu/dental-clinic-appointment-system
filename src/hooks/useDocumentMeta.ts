import { useEffect } from 'react';
import { SECTION_SEO } from '../config/clinic';
import type { SectionId } from '../types/clinic';

export function useDocumentMeta(activeSection: SectionId) {
  useEffect(() => {
    const seo = SECTION_SEO[activeSection] || SECTION_SEO.home;
    document.title = seo.title;

    const updateMeta = (selector: string, content: string) => {
      const element = document.querySelector(selector);
      if (element) {
        element.setAttribute('content', content);
      }
    };

    updateMeta('meta[name="description"]', seo.description);
    updateMeta('meta[property="og:title"]', seo.title);
    updateMeta('meta[property="og:description"]', seo.description);
  }, [activeSection]);
}
