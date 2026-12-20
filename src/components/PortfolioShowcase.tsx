import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  FileText,
  Film,
  Globe,
  ImageOff,
  Sparkles,
  X,
  ZoomIn,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { spaceAudio } from '../audio/spaceAudio';
import type { PlanetConfig, PortfolioGalleryImage } from '../data/planets';
import {
  normalizePlanetId,
  sanitizeSafeUrl,
  type SupabasePortfolioItem,
} from '../lib/supabase';

interface PortfolioShowcaseProps {
  planet: PlanetConfig;
  supabaseItems?: SupabasePortfolioItem[];
}

interface MergedPortfolioItem extends PortfolioGalleryImage {
  category?: string;
}

export function PortfolioShowcase({ planet, supabaseItems = [] }: PortfolioShowcaseProps) {
  const matchingRemote = useMemo(
    () => supabaseItems.filter((item) => normalizePlanetId(item.planet) === planet.id),
    [supabaseItems, planet.id]
  );

  const { mergedGallery, mergedCvSamples, textOnlyRemote } = useMemo(() => {
    const builtInGallery: MergedPortfolioItem[] = [...(planet.galleryImages ?? [])];
    const builtInCv: MergedPortfolioItem[] = [...(planet.cvSamples ?? [])];
    const extraGallery: MergedPortfolioItem[] = [];
    const extraCv: MergedPortfolioItem[] = [];
    const textOnly: Array<{
      id: string;
      title: string;
      description?: string;
      category?: string;
      url?: string;
    }> = [];

    for (const row of matchingRemote) {
      const safeImg = sanitizeSafeUrl(row.image_url);
      const safeLink = sanitizeSafeUrl(row.link_url);
      const cat = row.category?.trim() || undefined;
      const desc = row.description?.trim() || undefined;

      if (planet.id === 'business') {
        const lowerCat = (cat ?? '').toLowerCase();
        const isCvCategory =
          lowerCat.includes('سيرة') ||
          lowerCat.includes('cv') ||
          lowerCat.includes('ats');

        if (isCvCategory && safeImg) {
          extraCv.push({
            id: `sb-cv-${row.id}`,
            src: safeImg,
            title: row.title,
            description: desc,
            url: safeLink,
            category: cat,
          });
        } else if (safeImg) {
          extraGallery.push({
            id: `sb-biz-${row.id}`,
            src: safeImg,
            title: row.title,
            description: desc,
            url: safeLink,
            ctaLabel: safeLink ? 'زيارة الموقع' : undefined,
            category: cat,
          });
        } else {
          textOnly.push({
            id: `sb-text-${row.id}`,
            title: row.title,
            description: desc,
            category: cat,
            url: safeLink,
          });
        }
      } else if (safeImg) {
        extraGallery.push({
          id: `sb-item-${row.id}`,
          src: safeImg,
          title: row.title,
          description: desc,
          url: safeLink,
          ctaLabel: safeLink ? 'شاهد / اطلب الآن' : undefined,
          category: cat,
        });
      } else {
        textOnly.push({
          id: `sb-text-${row.id}`,
          title: row.title,
          description: desc,
          category: cat,
          url: safeLink,
        });
      }
    }

    return {
      mergedGallery: [...builtInGallery, ...extraGallery],
      mergedCvSamples: [...builtInCv, ...extraCv],
      textOnlyRemote: textOnly,
    };
  }, [matchingRemote, planet.cvSamples, planet.galleryImages, planet.id]);

  const lightboxImages = useMemo(
    () => [...mergedGallery, ...mergedCvSamples].filter((item) => Boolean(item.src)),
    [mergedGallery, mergedCvSamples]
  );

  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  useEffect(() => {
    setSelectedIndex(null);
  }, [planet.id]);

  const closeLightbox = useCallback(() => {
    spaceAudio.playClickChime();
    setSelectedIndex(null);
  }, []);

  const showNext = useCallback(() => {
    if (lightboxImages.length === 0) return;
    spaceAudio.playClickChime();
    setSelectedIndex((prev) => (prev === null ? 0 : (prev + 1) % lightboxImages.length));
  }, [lightboxImages.length]);

  const showPrev = useCallback(() => {
    if (lightboxImages.length === 0) return;
    spaceAudio.playClickChime();
    setSelectedIndex((prev) =>
      prev === null ? 0 : (prev - 1 + lightboxImages.length) % lightboxImages.length
    );
  }, [lightboxImages.length]);

  useEffect(() => {
    if (selectedIndex === null) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeLightbox();
      } else if (e.key === 'ArrowLeft') {
        showNext();
      } else if (e.key === 'ArrowRight') {
        showPrev();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedIndex, closeLightbox, showNext, showPrev]);

  const markImageFailed = (id: string) => {
    setFailedImages((prev) => (prev[id] ? prev : { ...prev, [id]: true }));
  };

  const activeImage =
    selectedIndex !== null && lightboxImages[selectedIndex]
      ? lightboxImages[selectedIndex]
      : null;

  const isBusinessShowcase =
    planet.id === 'business' && (mergedGallery.length > 0 || mergedCvSamples.length > 0);
  const showKdpWorksBelowGallery = mergedGallery.length > 0 && planet.id === 'coloring';

  return (
    <div className="space-y-3">
      <p className="text-xs text-slate-300 leading-relaxed">{planet.portfolioSummary}</p>

      {mergedGallery.length > 0 || mergedCvSamples.length > 0 ? (
        <div className="max-h-60 sm:max-h-72 overflow-y-auto cosmic-scroll pl-1 pr-0.5 py-0.5 space-y-4">
          {isBusinessShowcase ? (
            <>
              {mergedGallery.length > 0 && (
                <div className="space-y-2.5">
                  <div
                    className="flex items-center gap-1.5 text-[11px] font-display font-bold"
                    style={{ color: planet.rimColor }}
                  >
                    <Globe className="w-3.5 h-3.5 shrink-0" />
                    <span>المواقع الإلكترونية التفاعلية:</span>
                  </div>

                  {mergedGallery.map((item) => {
                    const isFailed = Boolean(failedImages[item.id]);
                    const hasImage = Boolean(item.src);
                    const lightboxIndex = hasImage
                      ? lightboxImages.findIndex((entry) => entry.id === item.id)
                      : -1;
                    let hostLabel = '';
                    if (!hasImage && item.url) {
                      try {
                        hostLabel = new URL(item.url).hostname;
                      } catch {
                        hostLabel = '';
                      }
                    }

                    return (
                      <div
                        key={item.id}
                        className="group relative flex flex-col sm:flex-row gap-3 rounded-2xl p-3 transition-all duration-200"
                        style={{
                          background: `linear-gradient(150deg, ${planet.primaryColor}24 0%, rgba(28, 22, 54, 0.92) 55%, rgba(12, 10, 30, 0.96) 100%)`,
                          border: `1px solid ${planet.rimColor}59`,
                          boxShadow: `inset 0 1px 1px rgba(255, 255, 255, 0.22), inset 0 -3px 10px rgba(10, 6, 26, 0.65), 0 10px 26px rgba(4, 3, 14, 0.58), 0 0 22px ${planet.primaryColor}2E`,
                        }}
                      >
                        {hasImage ? (
                          <button
                            type="button"
                            onClick={() => {
                              if (lightboxIndex >= 0) {
                                spaceAudio.playClickChime();
                                setSelectedIndex(lightboxIndex);
                              }
                            }}
                            aria-label={`معاينة ${item.title}`}
                            className="relative w-full h-40 sm:w-28 sm:h-auto sm:aspect-[3/4] shrink-0 rounded-xl overflow-hidden bg-[#120D28] border border-white/15 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-300"
                          >
                            {isFailed ? (
                              <div className="w-full h-full flex flex-col items-center justify-center gap-1.5 p-2 text-center text-slate-200">
                                <ImageOff className="w-6 h-6" />
                                <span className="text-[11px] font-medium">تعذر تحميل الصورة</span>
                              </div>
                            ) : (
                              <img
                                src={item.src}
                                alt={item.title}
                                loading="lazy"
                                referrerPolicy="no-referrer"
                                onError={() => markImageFailed(item.id)}
                                className="w-full h-full object-cover object-[center_32%] transition-transform duration-300 group-hover:scale-105"
                              />
                            )}

                            <span
                              aria-hidden="true"
                              className="absolute top-1.5 left-1.5 w-7 h-7 rounded-lg flex items-center justify-center text-white/95 transition-transform duration-200 group-hover:scale-110"
                              style={{
                                background: 'rgba(13, 10, 32, 0.78)',
                                border: `1px solid ${planet.rimColor}59`,
                              }}
                            >
                              <ZoomIn
                                className="w-3.5 h-3.5"
                                style={{ color: planet.highlightColor }}
                              />
                            </span>
                          </button>
                        ) : (
                          <div
                            aria-hidden="true"
                            className="relative w-full h-24 sm:w-28 sm:h-auto sm:aspect-[3/4] shrink-0 rounded-xl overflow-hidden flex flex-col items-center justify-center gap-2 p-3 text-center"
                            style={{
                              background:
                                'radial-gradient(circle at 30% 25%, rgba(254, 240, 138, 0.28) 0%, rgba(180, 83, 9, 0.35) 55%, rgba(18, 13, 40, 0.95) 100%)',
                              border: `1px solid ${planet.rimColor}4D`,
                            }}
                          >
                            <Globe
                              className="w-8 h-8"
                              style={{ color: planet.highlightColor }}
                            />
                            {hostLabel && (
                              <span
                                dir="ltr"
                                className="text-[10px] font-medium text-amber-100/90 break-all leading-tight"
                              >
                                {hostLabel}
                              </span>
                            )}
                          </div>
                        )}

                        <div className="flex flex-col justify-between min-w-0 flex-1 gap-2">
                          <div>
                            {item.category && (
                              <div className="text-[10px] font-semibold text-amber-300 mb-0.5">
                                {item.category}
                              </div>
                            )}
                            <h3 className="font-display font-extrabold text-xs sm:text-sm text-white leading-snug">
                              {item.title}
                            </h3>
                            {item.description && (
                              <p className="text-[11px] text-slate-200/90 mt-1.5 leading-relaxed">
                                {item.description}
                              </p>
                            )}
                          </div>

                          {item.url && (
                            <a
                              href={item.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() => spaceAudio.playClickChime()}
                              className="inline-flex items-center justify-center gap-2 min-h-[38px] px-4 py-2 rounded-xl text-xs font-display font-bold text-white transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-amber-300 whitespace-nowrap"
                              style={{
                                background: `linear-gradient(135deg, #F59E0B 0%, ${planet.primaryColor} 55%, #B45309 100%)`,
                                border: `1px solid ${planet.highlightColor}80`,
                                boxShadow:
                                  'inset 0 1px 1px rgba(255,255,255,0.35), 0 6px 20px rgba(212, 175, 55, 0.45), 0 0 18px rgba(245, 158, 11, 0.32)',
                              }}
                            >
                              <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                              <span>{item.ctaLabel ?? 'زيارة الموقع'}</span>
                            </a>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {mergedCvSamples.length > 0 && (
                <div className="space-y-2.5 pt-2.5 border-t border-white/10">
                  <div
                    className="flex items-center gap-1.5 text-[11px] font-display font-bold"
                    style={{ color: planet.rimColor }}
                  >
                    <FileText className="w-3.5 h-3.5 shrink-0" />
                    <span>السيرة الذاتية (ATS CV):</span>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                    {mergedCvSamples.map((cv) => {
                      const isFailed = Boolean(failedImages[cv.id]);
                      const lightboxIndex = lightboxImages.findIndex(
                        (entry) => entry.id === cv.id
                      );
                      return (
                        <button
                          key={cv.id}
                          type="button"
                          onClick={() => {
                            if (lightboxIndex >= 0) {
                              spaceAudio.playClickChime();
                              setSelectedIndex(lightboxIndex);
                            }
                          }}
                          className="group relative flex flex-col rounded-2xl p-2 text-right cursor-pointer transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-amber-300"
                          style={{
                            background:
                              'linear-gradient(155deg, rgba(212, 175, 55, 0.14) 0%, rgba(25, 20, 48, 0.92) 55%, rgba(12, 10, 28, 0.96) 100%)',
                            border: '1px solid rgba(212, 175, 55, 0.45)',
                            boxShadow:
                              'inset 0 1px 1px rgba(255, 255, 255, 0.18), inset 0 -3px 8px rgba(10, 6, 26, 0.65), 0 8px 20px rgba(4, 3, 14, 0.5), 0 0 16px rgba(212, 175, 55, 0.16)',
                          }}
                        >
                          {/* Crisp Vertical A4-style Document Card */}
                          <div className="relative w-full aspect-[1/1.414] rounded-xl overflow-hidden bg-slate-100 border border-[#D4AF37]/45 shadow-inner">
                            {isFailed ? (
                              <div className="w-full h-full flex flex-col items-center justify-center gap-1.5 p-2 text-center text-slate-700">
                                <ImageOff className="w-6 h-6" />
                                <span className="text-[11px] font-medium">تعذر تحميل النموذج</span>
                              </div>
                            ) : (
                              <img
                                src={cv.src}
                                alt={cv.title}
                                loading="lazy"
                                referrerPolicy="no-referrer"
                                onError={() => markImageFailed(cv.id)}
                                className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-[1.03]"
                              />
                            )}

                            <span
                              aria-hidden="true"
                              className="absolute top-1.5 left-1.5 w-7 h-7 rounded-lg flex items-center justify-center text-white/95 transition-transform duration-200 group-hover:scale-110"
                              style={{
                                background: 'rgba(13, 10, 32, 0.78)',
                                border: '1px solid rgba(212, 175, 55, 0.55)',
                              }}
                            >
                              <ZoomIn className="w-3.5 h-3.5 text-amber-200" />
                            </span>
                          </div>

                          <span className="mt-2 px-0.5 text-center font-display font-bold text-[11px] sm:text-xs text-amber-100 leading-snug line-clamp-2">
                            {cv.title}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
              {mergedGallery.map((item, index) => {
                const isFailed = Boolean(failedImages[item.id]);
                const aspectClass =
                  planet.id === 'stories' || planet.id === 'cinema'
                    ? 'aspect-square'
                    : 'aspect-[3/4]';

                if (item.url) {
                  return (
                    <div
                      key={item.id}
                      className="group relative flex flex-col rounded-2xl p-2 transition-all duration-200 hover:-translate-y-0.5"
                      style={{
                        background: `linear-gradient(155deg, ${planet.primaryColor}24 0%, rgba(26, 20, 54, 0.9) 55%, rgba(12, 10, 32, 0.95) 100%)`,
                        border: `1px solid ${planet.rimColor}4D`,
                        boxShadow: `inset 0 1px 1px rgba(255, 255, 255, 0.2), inset 0 -3px 8px rgba(10, 6, 26, 0.65), 0 8px 20px rgba(4, 3, 14, 0.52), 0 0 18px ${planet.primaryColor}2B`,
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          spaceAudio.playClickChime();
                          setSelectedIndex(index);
                        }}
                        aria-label={`معاينة ${item.title}`}
                        className={`relative w-full ${aspectClass} rounded-xl overflow-hidden bg-[#120D28] border border-white/15 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-300`}
                      >
                        {isFailed ? (
                          <div className="w-full h-full flex flex-col items-center justify-center gap-1.5 p-2 text-center text-slate-200">
                            <ImageOff className="w-6 h-6" />
                            <span className="text-[11px] font-medium">تعذر تحميل الصورة</span>
                          </div>
                        ) : (
                          <img
                            src={item.src}
                            alt={item.title}
                            loading="lazy"
                            referrerPolicy="no-referrer"
                            onError={() => markImageFailed(item.id)}
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                        )}

                        <span
                          aria-hidden="true"
                          className="absolute top-1.5 left-1.5 w-7 h-7 rounded-lg flex items-center justify-center text-white/95 transition-transform duration-200 group-hover:scale-110"
                          style={{
                            background: 'rgba(13, 10, 32, 0.76)',
                            border: `1px solid ${planet.rimColor}59`,
                          }}
                        >
                          <ZoomIn
                            className="w-3.5 h-3.5"
                            style={{ color: planet.highlightColor }}
                          />
                        </span>
                      </button>

                      {item.category && (
                        <div className="mt-1.5 text-center text-[10px] font-semibold text-amber-300 truncate">
                          {item.category}
                        </div>
                      )}

                      <h3 className="mt-1.5 px-0.5 text-center font-display font-bold text-xs text-white leading-snug line-clamp-1">
                        {item.title}
                      </h3>

                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => spaceAudio.playClickChime()}
                        className="mt-2 inline-flex items-center justify-center gap-1.5 min-h-[34px] px-2 py-1.5 rounded-xl text-[11px] font-display font-bold text-white transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-amber-300 whitespace-nowrap"
                        style={{
                          background: `linear-gradient(135deg, ${planet.primaryColor}D9 0%, ${planet.secondaryColor}EB 100%)`,
                          border: `1px solid ${planet.rimColor}59`,
                          boxShadow: `0 4px 14px ${planet.primaryColor}3D`,
                        }}
                      >
                        <ExternalLink className="w-3 h-3 shrink-0" />
                        <span>{item.ctaLabel ?? 'شاهد / اطلب الآن'}</span>
                      </a>
                    </div>
                  );
                }

                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      spaceAudio.playClickChime();
                      setSelectedIndex(index);
                    }}
                    className="group relative flex flex-col rounded-2xl p-2 text-right cursor-pointer transition-all duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-amber-300"
                    style={{
                      background: `linear-gradient(155deg, ${planet.primaryColor}24 0%, rgba(26, 20, 54, 0.9) 55%, rgba(12, 10, 32, 0.95) 100%)`,
                      border: `1px solid ${planet.rimColor}4D`,
                      boxShadow: `inset 0 1px 1px rgba(255, 255, 255, 0.2), inset 0 -3px 8px rgba(10, 6, 26, 0.65), 0 8px 20px rgba(4, 3, 14, 0.52), 0 0 18px ${planet.primaryColor}2B`,
                    }}
                  >
                    <div
                      className={`relative w-full ${aspectClass} rounded-xl overflow-hidden bg-[#120D28] border border-white/15`}
                    >
                      {isFailed ? (
                        <div className="w-full h-full flex flex-col items-center justify-center gap-1.5 p-2 text-center text-slate-200">
                          <ImageOff className="w-6 h-6" />
                          <span className="text-[11px] font-medium">تعذر تحميل الصورة</span>
                        </div>
                      ) : (
                        <img
                          src={item.src}
                          alt={item.title}
                          loading="lazy"
                          referrerPolicy="no-referrer"
                          onError={() => markImageFailed(item.id)}
                          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      )}

                      <span
                        aria-hidden="true"
                        className="absolute top-1.5 left-1.5 w-7 h-7 rounded-lg flex items-center justify-center text-white/95 transition-transform duration-200 group-hover:scale-110"
                        style={{
                          background: 'rgba(13, 10, 32, 0.76)',
                          border: `1px solid ${planet.rimColor}59`,
                        }}
                      >
                        <ZoomIn className="w-3.5 h-3.5" style={{ color: planet.highlightColor }} />
                      </span>
                    </div>

                    {item.category && (
                      <span className="mt-1.5 text-center text-[10px] font-semibold text-amber-300 truncate">
                        {item.category}
                      </span>
                    )}

                    <span className="mt-1.5 px-0.5 text-center font-display font-bold text-[11px] sm:text-xs text-white leading-snug line-clamp-2">
                      {item.title}
                    </span>

                    {planet.id === 'cinema' && (
                      <span
                        className="mt-2 w-full inline-flex items-center justify-center gap-1.5 min-h-[34px] px-2 py-1.5 rounded-xl text-[11px] font-display font-bold text-purple-100"
                        style={{
                          background: 'rgba(255, 255, 255, 0.08)',
                          border: `1px solid ${planet.rimColor}40`,
                        }}
                      >
                        <ZoomIn
                          className="w-3.5 h-3.5 shrink-0"
                          style={{ color: planet.highlightColor }}
                        />
                        <span>معاينة كاملة</span>
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          {textOnlyRemote.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-white/10">
              {textOnlyRemote.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 p-2.5 rounded-2xl bg-white/6 border border-white/12"
                >
                  <div className="min-w-0 flex-1">
                    {item.category && (
                      <div className="text-[10px] font-semibold text-amber-300">
                        {item.category}
                      </div>
                    )}
                    <h3 className="font-display font-bold text-xs text-white truncate">
                      {item.title}
                    </h3>
                    {item.description && (
                      <p className="text-[11px] text-slate-300 mt-0.5 line-clamp-2 leading-snug">
                        {item.description}
                      </p>
                    )}
                  </div>
                  {item.url && (
                    <a
                      href={item.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => spaceAudio.playClickChime()}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-[11px] font-bold text-white shrink-0"
                      style={{
                        background: `linear-gradient(135deg, ${planet.primaryColor}, ${planet.secondaryColor})`,
                      }}
                    >
                      <ExternalLink className="w-3 h-3" />
                      <span>فتح</span>
                    </a>
                  )}
                </div>
              ))}
            </div>
          )}

          {showKdpWorksBelowGallery && planet.portfolioWorks.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-white/10">
              <p className="text-[11px] font-display font-bold" style={{ color: planet.rimColor }}>
                إصدارات Amazon KDP ومشاريع التلوين:
              </p>
              <div className="space-y-2">
                {planet.portfolioWorks.map((work) => (
                  <div
                    key={work.id}
                    className="flex items-center gap-3 p-2.5 rounded-2xl bg-white/5 border border-white/10"
                  >
                    <div
                      className="w-10 h-12 rounded-xl shrink-0 flex flex-col items-center justify-center p-1.5 text-white shadow-md relative overflow-hidden"
                      style={{
                        background: `linear-gradient(145deg, ${work.accentFrom}, ${work.accentTo})`,
                      }}
                    >
                      <div
                        aria-hidden="true"
                        className="absolute inset-y-0 right-0 w-1.5 bg-white/25"
                      />
                      <BookOpen className="w-4 h-4 text-white/95" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-display font-bold text-xs text-white truncate">
                          {work.title}
                        </h3>
                        <span className="text-[10px] font-semibold text-amber-300 shrink-0">
                          {work.badge}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-300 mt-0.5 line-clamp-2 leading-snug">
                        {work.subtitle}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      ) : (
        <div className="space-y-2.5 max-h-56 overflow-y-auto cosmic-scroll pl-1">
          {textOnlyRemote.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-3 p-2.5 rounded-2xl bg-white/6 border border-white/12"
            >
              <div className="min-w-0 flex-1">
                {item.category && (
                  <div className="text-[10px] font-semibold text-amber-300">{item.category}</div>
                )}
                <h3 className="font-display font-bold text-xs sm:text-sm text-white truncate">
                  {item.title}
                </h3>
                {item.description && (
                  <p className="text-[11px] text-slate-300 mt-0.5 line-clamp-2 leading-snug">
                    {item.description}
                  </p>
                )}
              </div>
              {item.url && (
                <a
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => spaceAudio.playClickChime()}
                  className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-[11px] font-bold text-white shrink-0"
                  style={{
                    background: `linear-gradient(135deg, ${planet.primaryColor}, ${planet.secondaryColor})`,
                  }}
                >
                  <ExternalLink className="w-3 h-3" />
                  <span>فتح</span>
                </a>
              )}
            </div>
          ))}

          {planet.portfolioWorks.map((work) => (
            <div
              key={work.id}
              className="flex items-center gap-3 p-2.5 rounded-2xl bg-white/5 border border-white/10"
            >
              <div
                className="w-12 h-14 rounded-xl shrink-0 flex flex-col items-center justify-center p-1.5 text-white shadow-md relative overflow-hidden"
                style={{
                  background: `linear-gradient(145deg, ${work.accentFrom}, ${work.accentTo})`,
                }}
              >
                <div
                  aria-hidden="true"
                  className="absolute inset-y-0 right-0 w-1.5 bg-white/25"
                />
                {planet.id === 'cinema' ? (
                  <Film className="w-5 h-5 text-white/95" />
                ) : planet.id === 'coloring' || planet.id === 'stories' ? (
                  <BookOpen className="w-5 h-5 text-white/95" />
                ) : (
                  <Sparkles className="w-5 h-5 text-white/95" />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-display font-bold text-xs sm:text-sm text-white truncate">
                    {work.title}
                  </h3>
                  <span className="text-[10px] font-semibold text-amber-300 shrink-0">
                    {work.badge}
                  </span>
                </div>
                <p className="text-[11px] text-slate-300 mt-0.5 line-clamp-2 leading-snug">
                  {work.subtitle}
                </p>
                <div className="text-[10px] text-slate-400 mt-1">{work.category}</div>
              </div>
            </div>
          ))}
        </div>
      )}

      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {activeImage && selectedIndex !== null && (
              <motion.div
                key="portfolio-lightbox"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22 }}
                role="dialog"
                aria-modal="true"
                aria-label={activeImage.title}
                onClick={closeLightbox}
                className="fixed inset-0 z-50 flex flex-col items-center justify-center p-3 sm:p-6"
                style={{
                  background: `radial-gradient(circle at 50% 45%, ${planet.primaryColor}38 0%, rgba(6, 4, 16, 0.94) 68%)`,
                }}
              >
                <motion.div
                  initial={{ scale: 0.92, y: 12, opacity: 0 }}
                  animate={{ scale: 1, y: 0, opacity: 1 }}
                  exit={{ scale: 0.94, y: 10, opacity: 0 }}
                  transition={{ duration: 0.26, ease: [0.16, 1, 0.3, 1] }}
                  onClick={(e) => e.stopPropagation()}
                  className="relative flex flex-col items-center max-w-full max-h-full"
                >
                  {/* Top Bar */}
                  <div className="w-full flex items-center justify-between gap-3 mb-3 px-1">
                    <div className="min-w-0 text-right">
                      <h3 className="font-display font-bold text-sm sm:text-base text-white truncate">
                        {activeImage.title}
                      </h3>
                      <p className="text-[11px] opacity-85" style={{ color: planet.highlightColor }}>
                        {selectedIndex + 1} من {lightboxImages.length} · أعمالي في {planet.name}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={closeLightbox}
                      aria-label="إغلاق المعاينة"
                      className="w-10 h-10 rounded-full flex items-center justify-center text-white cursor-pointer transition-transform hover:scale-105 shrink-0 focus-visible:outline-2 focus-visible:outline-amber-300"
                      style={{
                        background: `linear-gradient(145deg, ${planet.primaryColor}47, rgba(24, 16, 54, 0.92))`,
                        border: `1px solid ${planet.rimColor}66`,
                        boxShadow: '0 6px 20px rgba(4, 3, 14, 0.65)',
                      }}
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  {/* Glowing Glass Frame with Full-Size Image */}
                  <div className="relative flex items-center justify-center gap-2 sm:gap-4">
                    {lightboxImages.length > 1 && (
                      <button
                        type="button"
                        onClick={showPrev}
                        aria-label="التصميم السابق"
                        className="hidden sm:flex w-11 h-11 rounded-full items-center justify-center text-white cursor-pointer transition-transform hover:scale-105 shrink-0 focus-visible:outline-2 focus-visible:outline-amber-300"
                        style={{
                          background: 'rgba(24, 17, 52, 0.88)',
                          border: `1px solid ${planet.rimColor}59`,
                          boxShadow: '0 8px 24px rgba(4, 3, 14, 0.6)',
                        }}
                      >
                        <ChevronRight className="w-5 h-5" style={{ color: planet.highlightColor }} />
                      </button>
                    )}

                    <div
                      className="rounded-3xl p-2 sm:p-3 overflow-hidden"
                      style={{
                        background: `linear-gradient(150deg, ${planet.primaryColor}29 0%, rgba(22, 16, 48, 0.92) 60%, rgba(12, 9, 28, 0.96) 100%)`,
                        border: `1px solid ${planet.rimColor}61`,
                        boxShadow: `inset 0 1px 1px rgba(255, 255, 255, 0.22), 0 24px 64px rgba(4, 3, 14, 0.85), 0 0 42px ${planet.primaryColor}3D`,
                      }}
                    >
                      {failedImages[activeImage.id] ? (
                        <div className="w-64 h-80 flex flex-col items-center justify-center gap-2 text-slate-200">
                          <ImageOff className="w-8 h-8" />
                          <span className="text-sm font-medium">{activeImage.title}</span>
                        </div>
                      ) : (
                        <img
                          src={activeImage.src}
                          alt={activeImage.title}
                          referrerPolicy="no-referrer"
                          onError={() => markImageFailed(activeImage.id)}
                          className="max-h-[72vh] sm:max-h-[78vh] max-w-[88vw] sm:max-w-[74vw] w-auto h-auto object-contain rounded-2xl select-none"
                        />
                      )}
                    </div>

                    {lightboxImages.length > 1 && (
                      <button
                        type="button"
                        onClick={showNext}
                        aria-label="التصميم التالي"
                        className="hidden sm:flex w-11 h-11 rounded-full items-center justify-center text-white cursor-pointer transition-transform hover:scale-105 shrink-0 focus-visible:outline-2 focus-visible:outline-amber-300"
                        style={{
                          background: 'rgba(24, 17, 52, 0.88)',
                          border: `1px solid ${planet.rimColor}59`,
                          boxShadow: '0 8px 24px rgba(4, 3, 14, 0.6)',
                        }}
                      >
                        <ChevronLeft className="w-5 h-5" style={{ color: planet.highlightColor }} />
                      </button>
                    )}
                  </div>

                  {activeImage.description && (
                    <p className="mt-2.5 max-w-md text-center text-xs text-slate-200/90 leading-relaxed px-2">
                      {activeImage.description}
                    </p>
                  )}

                  {activeImage.url && (
                    <a
                      href={activeImage.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => spaceAudio.playClickChime()}
                      className="mt-3 inline-flex items-center justify-center gap-2 min-h-[42px] px-5 py-2 rounded-xl font-display font-bold text-xs sm:text-sm text-white transition-transform hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-amber-300"
                      style={{
                        background:
                          planet.id === 'business'
                            ? `linear-gradient(135deg, #F59E0B 0%, ${planet.primaryColor} 55%, #B45309 100%)`
                            : `linear-gradient(135deg, ${planet.primaryColor}E6 0%, ${planet.secondaryColor}F2 100%)`,
                        border: `1px solid ${planet.rimColor}73`,
                        boxShadow: `0 10px 28px ${planet.primaryColor}52`,
                      }}
                    >
                      <ExternalLink className="w-4 h-4 shrink-0" />
                      <span>{activeImage.ctaLabel ?? 'شاهد / اطلب الآن'}</span>
                    </a>
                  )}

                  {/* Mobile Bottom Prev/Next Controls */}
                  {lightboxImages.length > 1 && (
                    <div className="flex sm:hidden items-center justify-center gap-4 mt-3">
                      <button
                        type="button"
                        onClick={showPrev}
                        className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-xl text-xs font-bold text-white cursor-pointer"
                        style={{
                          background: 'rgba(24, 17, 52, 0.9)',
                          border: `1px solid ${planet.rimColor}59`,
                        }}
                      >
                        <ChevronRight className="w-4 h-4" style={{ color: planet.highlightColor }} />
                        <span>السابق</span>
                      </button>
                      <button
                        type="button"
                        onClick={showNext}
                        className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 rounded-xl text-xs font-bold text-white cursor-pointer"
                        style={{
                          background: 'rgba(24, 17, 52, 0.9)',
                          border: `1px solid ${planet.rimColor}59`,
                        }}
                      >
                        <span>التالي</span>
                        <ChevronLeft className="w-4 h-4" style={{ color: planet.highlightColor }} />
                      </button>
                    </div>
                  )}
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </div>
  );
}
