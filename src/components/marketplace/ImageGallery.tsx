import {AnimatePresence, motion} from 'motion/react';
import {ChevronLeft, ChevronRight, Maximize2} from 'lucide-react';
import {useEffect, useState} from 'react';
import {Modal} from '@/src/components/ui/Modal';
import {ProductImage} from '@/src/components/ui/ProductImage';
import type {ProductMediaItem} from '@/src/types/marketplace';

interface ImageGalleryProps {
  media: ProductMediaItem[];
  productTitle: string;
}

export function ImageGallery({media, productTitle}: ImageGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  useEffect(() => {
    setActiveIndex(0);
  }, [media]);

  const current = media[activeIndex] ?? media[0];
  const hasMultiple = media.length > 1;

  useEffect(() => {
    if (!hasMultiple || !lightboxOpen) return;
    function handleKey(event: KeyboardEvent) {
      if (event.key === 'ArrowLeft') {
        setActiveIndex((prev) => (prev === 0 ? media.length - 1 : prev - 1));
      } else if (event.key === 'ArrowRight') {
        setActiveIndex((prev) => (prev === media.length - 1 ? 0 : prev + 1));
      }
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [hasMultiple, lightboxOpen, media.length]);

  function showPrev() {
    setActiveIndex((prev) => (prev === 0 ? media.length - 1 : prev - 1));
  }

  function showNext() {
    setActiveIndex((prev) => (prev === media.length - 1 ? 0 : prev + 1));
  }

  return (
    <div className="space-y-3.5">
      <div className="group relative overflow-hidden rounded-2xl border border-[#ded9ce] bg-[#ebe7de]">
        <div className="relative aspect-[4/3] w-full">
          <AnimatePresence mode="wait">
            <motion.div
              key={current.id}
              initial={{opacity: 0.4, scale: 1.015}}
              animate={{opacity: 1, scale: 1}}
              exit={{opacity: 0.4}}
              transition={{duration: 0.22, ease: [0.16, 1, 0.3, 1]}}
              className="absolute inset-0"
            >
              <ProductImage media={current} className="h-full w-full" />
            </motion.div>
          </AnimatePresence>
        </div>

        <div className="absolute right-3.5 bottom-3.5 flex items-center gap-2">
          {hasMultiple && (
            <span className="rounded-md bg-[#0e1a16]/85 px-2.5 py-1.5 font-mono text-[11px] text-[#f4f1ea] tabular-nums">
              {activeIndex + 1} / {media.length}
            </span>
          )}
          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            aria-label={`Inspect ${current.label} fullscreen`}
            className="inline-flex h-8 items-center gap-1.5 rounded-md border border-white/60 bg-[#faf8f4]/95 px-3 text-xs font-medium text-[#101614] transition-colors hover:bg-white cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14533c]"
          >
            <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Expand</span>
          </button>
        </div>

        {hasMultiple && (
          <>
            <button
              type="button"
              onClick={showPrev}
              aria-label="Previous image"
              className="absolute top-1/2 left-3.5 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#ded9ce] bg-[#faf8f4]/95 text-[#101614] transition-all hover:bg-white active:scale-95 cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={showNext}
              aria-label="Next image"
              className="absolute top-1/2 right-3.5 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-[#ded9ce] bg-[#faf8f4]/95 text-[#101614] transition-all hover:bg-white active:scale-95 cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </>
        )}
      </div>

      {hasMultiple && (
        <div className="flex items-center gap-3 overflow-x-auto pb-1">
          {media.map((item, idx) => {
            const active = idx === activeIndex;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`View image ${idx + 1}: ${item.label}`}
                aria-pressed={active}
                className={`relative aspect-[4/3] w-28 shrink-0 overflow-hidden rounded-lg border transition-all cursor-pointer ${
                  active
                    ? 'border-[#14533c] ring-2 ring-[#14533c]/25'
                    : 'border-[#ded9ce] opacity-70 hover:opacity-100'
                }`}
              >
                <ProductImage media={item} className="h-full w-full" />
              </button>
            );
          })}
        </div>
      )}

      <Modal
        open={lightboxOpen}
        onClose={() => setLightboxOpen(false)}
        title={productTitle}
        description={current.label}
        maxWidthClass="max-w-3xl"
      >
        <div className="overflow-hidden rounded-xl border border-[#ded9ce] bg-[#ebe7de]">
          <div className="aspect-[4/3] w-full">
            <ProductImage media={current} className="h-full w-full" />
          </div>
        </div>
        {hasMultiple && (
          <div className="mt-4 flex items-center justify-between text-sm text-[#515b57]">
            <button
              type="button"
              onClick={showPrev}
              className="inline-flex min-h-[38px] items-center gap-1 rounded-md border border-[#d6d1c5] px-3 font-medium text-[#101614] hover:bg-[#ebe7de] cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              <span>Previous</span>
            </button>
            <span className="font-mono text-xs tabular-nums">
              {activeIndex + 1} / {media.length}
            </span>
            <button
              type="button"
              onClick={showNext}
              className="inline-flex min-h-[38px] items-center gap-1 rounded-md border border-[#d6d1c5] px-3 font-medium text-[#101614] hover:bg-[#ebe7de] cursor-pointer"
            >
              <span>Next</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </Modal>
    </div>
  );
}
