import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import { GALLERY_ITEMS } from '../config/clinic';
import type { GalleryItem } from '../types/clinic';
import { SafeImage } from './SafeImage';

type GalleryCategory = 'All' | GalleryItem['category'];

const CATEGORIES: GalleryCategory[] = [
  'All',
  'Treatment Room',
  'Dental Equipment',
  'Reception Area',
];

export function GallerySection() {
  const [activeCategory, setActiveCategory] = useState<GalleryCategory>('All');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const filteredItems =
    activeCategory === 'All'
      ? GALLERY_ITEMS
      : GALLERY_ITEMS.filter((item) => item.category === activeCategory);

  useEffect(() => {
    if (lightboxIndex === null) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIndex(null);
      } else if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % filteredItems.length
        );
      } else if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + filteredItems.length) % filteredItems.length
        );
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [lightboxIndex, filteredItems.length]);

  const activeLightboxItem =
    lightboxIndex !== null ? filteredItems[lightboxIndex] ?? null : null;

  return (
    <section id="gallery" className="bg-sky-50/50 py-16 lg:py-22 border-b border-sky-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-8 border-b border-sky-200/70">
          <div className="max-w-2xl">
            <p className="text-sm font-medium text-teal-700 mb-2">
              Clinic Gallery <span aria-hidden="true" className="mx-1.5 text-slate-300">·</span> Spaces &amp; Facilities
            </p>
            <h2
              className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-slate-900"
              style={{ textWrap: 'balance' }}
            >
              Inside Our Dental Care Environment
            </h2>
            <p className="mt-3 text-base text-slate-600 leading-relaxed">
              Preview our clinical treatment room, diagnostic and laser equipment, and patient reception lounge.
            </p>
          </div>

          {/* Interactive Filter Tabs */}
          <div
            role="tablist"
            aria-label="Filter gallery by clinic area"
            className="inline-flex flex-wrap items-center gap-1 p-1 bg-white border border-sky-200 rounded-lg self-start lg:self-auto"
          >
            {CATEGORIES.map((category) => {
              const isSelected = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => {
                    setActiveCategory(category);
                    setLightboxIndex(null);
                  }}
                  className={`px-3 py-1.5 text-xs sm:text-sm font-medium rounded-md transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-600 ${
                    isSelected
                      ? 'bg-teal-700 text-white'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-sky-50'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        <p className="mt-4 text-xs text-slate-500">
          Note: Gallery images below are illustrative placeholder photographs until authentic clinic photography is supplied by the clinic administrator.
        </p>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredItems.map((item, idx) => (
            <article
              key={item.id}
              className="bg-white rounded-xl border border-sky-100 overflow-hidden flex flex-col"
            >
              <button
                type="button"
                onClick={() => setLightboxIndex(idx)}
                aria-label={`View ${item.title} in full size`}
                className="group relative aspect-[4/3] w-full overflow-hidden bg-sky-50 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-teal-600"
              >
                <SafeImage
                  src={item.imageSrc}
                  alt={item.imageAlt}
                  fallbackTitle={item.title}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                />
                <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900/80 text-white text-xs font-medium opacity-90 group-hover:opacity-100 transition-opacity">
                  <Expand className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Inspect</span>
                </span>
              </button>

              <div className="p-5 sm:p-6">
                <p className="text-xs font-medium text-teal-700">
                  {item.category}
                  <span aria-hidden="true" className="mx-1.5 text-slate-300">·</span>
                  <span className="text-slate-500">Illustrative clinic photograph</span>
                </p>
                <h3 className="mt-1 font-display text-lg font-semibold text-slate-900">
                  {item.title}
                </h3>
                <p className="mt-1.5 text-sm text-slate-600 leading-relaxed">
                  {item.description}
                </p>
              </div>
            </article>
          ))}
        </div>
      </div>

      {/* Lightbox Modal */}
      {activeLightboxItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={activeLightboxItem.title}
          className="fixed inset-0 z-50 bg-slate-950/85 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="relative max-w-4xl w-full bg-white rounded-xl overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-4 px-5 py-3.5 border-b border-sky-100">
              <div>
                <h3 className="font-display text-base font-semibold text-slate-900">
                  {activeLightboxItem.title}
                </h3>
                <p className="text-xs text-slate-500">
                  {activeLightboxItem.category} · Illustrative placeholder image
                </p>
              </div>
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                aria-label="Close image preview"
                className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="relative aspect-[4/3] bg-slate-950">
              <SafeImage
                src={activeLightboxItem.imageSrc}
                alt={activeLightboxItem.imageAlt}
                fallbackTitle={activeLightboxItem.title}
                className="w-full h-full object-contain"
              />

              {filteredItems.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex((prev) =>
                        prev === null
                          ? 0
                          : (prev - 1 + filteredItems.length) % filteredItems.length
                      )
                    }
                    aria-label="Previous image"
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-lg bg-white/90 hover:bg-white text-slate-900 flex items-center justify-center shadow cursor-pointer"
                  >
                    <ChevronLeft className="w-5 h-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex((prev) =>
                        prev === null ? 0 : (prev + 1) % filteredItems.length
                      )
                    }
                    aria-label="Next image"
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-lg bg-white/90 hover:bg-white text-slate-900 flex items-center justify-center shadow cursor-pointer"
                  >
                    <ChevronRight className="w-5 h-5" aria-hidden="true" />
                  </button>
                </>
              )}
            </div>

            <div className="px-5 py-3.5 bg-sky-50/50 text-sm text-slate-600">
              {activeLightboxItem.description}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
