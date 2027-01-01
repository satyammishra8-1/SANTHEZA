import {AnimatePresence, motion} from 'motion/react';
import {X} from 'lucide-react';
import {useEffect, type ReactNode} from 'react';

interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: ReactNode;
  maxWidthClass?: string;
}

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  maxWidthClass = 'max-w-lg',
}: ModalProps) {
  useEffect(() => {
    if (!open) return;

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onClose();
    }

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="modal-title"
        >
          <motion.div
            initial={{opacity: 0}}
            animate={{opacity: 1}}
            exit={{opacity: 0}}
            transition={{duration: 0.18}}
            onClick={onClose}
            className="absolute inset-0 bg-[#0e1a16]/60 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{opacity: 0, y: 12, scale: 0.985}}
            animate={{opacity: 1, y: 0, scale: 1}}
            exit={{opacity: 0, y: 8, scale: 0.985}}
            transition={{duration: 0.2, ease: [0.16, 1, 0.3, 1]}}
            className={`relative z-10 w-full ${maxWidthClass} max-h-[90vh] overflow-y-auto rounded-2xl border border-[#ded9ce] bg-[#faf8f4] shadow-2xl shadow-[#0e1a16]/25`}
          >
            <div className="flex items-start justify-between gap-4 border-b border-[#ded9ce] px-6 py-4.5">
              <div>
                <h3
                  id="modal-title"
                  className="font-display-serif text-xl font-medium tracking-[-0.02em] text-[#0e1a16]"
                >
                  {title}
                </h3>
                {description && (
                  <p className="mt-1 text-sm text-[#515b57]">{description}</p>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close dialog"
                className="inline-flex h-9 w-9 items-center justify-center rounded-md text-[#515b57] transition-colors hover:bg-[#ebe7de] hover:text-[#0e1a16] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#14533c] cursor-pointer shrink-0"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="px-6 py-5">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
