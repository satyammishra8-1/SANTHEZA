import {AnimatePresence, motion} from 'motion/react';
import {CheckCircle2, X} from 'lucide-react';
import {useMarketplace} from '@/src/context/MarketplaceContext';

export function Toast() {
  const {toast, dismissToast} = useMarketplace();

  return (
    <div className="pointer-events-none fixed bottom-5 left-1/2 z-[60] w-full max-w-md -translate-x-1/2 px-4 sm:bottom-6">
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            initial={{opacity: 0, y: 12}}
            animate={{opacity: 1, y: 0}}
            exit={{opacity: 0, y: 8}}
            transition={{duration: 0.18, ease: [0.16, 1, 0.3, 1]}}
            role="status"
            aria-live="polite"
            className="pointer-events-auto flex items-center justify-between gap-3 rounded-lg bg-[#111315] px-4 py-3 text-sm text-white shadow-lg"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#6ee7b7]" aria-hidden="true" />
              <span className="truncate">{toast.message}</span>
            </div>
            <button
              type="button"
              onClick={dismissToast}
              aria-label="Dismiss notification"
              className="rounded p-1 text-stone-300 transition-colors hover:bg-white/10 hover:text-white cursor-pointer shrink-0"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
