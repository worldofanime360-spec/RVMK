import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, MessageCircle, X } from 'lucide-react';
import { StageItem, StyleCategory } from '../types/portfolio';
import { buildWhatsappUrl } from '../utils/imageHelpers';
import { StageFallbackArt } from './StageFallbackArt';

interface PortfolioLightboxProps {
  stages: StageItem[];
  categories: StyleCategory[];
  currentIndex: number | null;
  brandName: string;
  whatsappNumber: string;
  whatsappColor: string;
  brokenIds: Record<string, boolean>;
  onClose: () => void;
  onNavigate: (nextIndex: number) => void;
}

export const PortfolioLightbox: React.FC<PortfolioLightboxProps> = ({
  stages,
  categories,
  currentIndex,
  brandName,
  whatsappNumber,
  whatsappColor,
  brokenIds,
  onClose,
  onNavigate,
}) => {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  const isOpen = currentIndex !== null && stages[currentIndex] !== undefined;
  const activeStage = isOpen ? stages[currentIndex] : null;

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && currentIndex !== null) {
        onNavigate((currentIndex - 1 + stages.length) % stages.length);
      }
      if (e.key === 'ArrowRight' && currentIndex !== null) {
        onNavigate((currentIndex + 1) % stages.length);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, currentIndex, stages.length, onClose, onNavigate]);

  if (!isOpen || !activeStage || currentIndex === null) return null;

  const categoryLabel =
    categories.find((c) => c.id === activeStage.style)?.label ||
    activeStage.style;
  const isBroken = Boolean(brokenIds[activeStage.id]);
  const waHref = buildWhatsappUrl(
    whatsappNumber,
    `Hello ${brandName}, I like this stage design: ${activeStage.alt}. I would like to discuss it for my event.`
  );

  return (
    <div
      className="fixed inset-0 z-[110] flex items-center justify-center bg-[#12090d]/85 p-4 pt-16 backdrop-blur-xl"
      role="dialog"
      aria-modal="true"
      aria-label="Photo viewer"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      onTouchStart={(e) => setTouchStartX(e.changedTouches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchStartX === null) return;
        const dx = e.changedTouches[0].clientX - touchStartX;
        setTouchStartX(null);
        if (Math.abs(dx) > 50) {
          onNavigate(
            (currentIndex + (dx < 0 ? 1 : -1) + stages.length) % stages.length
          );
        }
      }}
    >
      <button
        ref={closeBtnRef}
        type="button"
        onClick={onClose}
        aria-label="Close"
        className="glass-dark absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full text-white transition-transform duration-150 hover:scale-105"
      >
        <X className="h-5 w-5" />
      </button>

      {stages.length > 1 && (
        <>
          <button
            type="button"
            onClick={() =>
              onNavigate((currentIndex - 1 + stages.length) % stages.length)
            }
            aria-label="Previous photo"
            className="glass-dark absolute left-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-white transition-transform duration-150 hover:scale-105"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>

          <button
            type="button"
            onClick={() => onNavigate((currentIndex + 1) % stages.length)}
            aria-label="Next photo"
            className="glass-dark absolute right-4 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full text-white transition-transform duration-150 hover:scale-105"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        </>
      )}

      <figure className="animate-modal-in m-0 w-full max-w-3xl text-center text-[#f4ece0]">
        {isBroken ? (
          <div className="mx-auto max-w-xl overflow-hidden rounded-xl border border-white/15 shadow-2xl">
            <StageFallbackArt
              title={activeStage.alt}
              categoryLabel={categoryLabel}
              styleKey={activeStage.style}
              aspectRatio="16 / 10"
            />
          </div>
        ) : (
          <img
            src={activeStage.src}
            alt={activeStage.alt}
            referrerPolicy="no-referrer"
            className="mx-auto max-h-[65vh] w-auto max-w-full rounded-xl border border-white/15 object-contain shadow-2xl"
          />
        )}

        <figcaption className="mt-4 mb-5 space-y-1">
          <p className="text-base text-[#f4ece0]">{activeStage.alt}</p>
          <p className="text-xs text-[#b9a99b] tabular-nums">
            {categoryLabel} · {currentIndex + 1} of {stages.length}
          </p>
        </figcaption>

        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="gloss-btn inline-flex items-center justify-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold text-white"
          style={{ backgroundColor: whatsappColor }}
        >
          <MessageCircle className="h-4 w-4" />
          Ask about this design
        </a>
      </figure>
    </div>
  );
};
