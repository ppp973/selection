import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, MessageCircle } from 'lucide-react';

interface WhatsAppModalProps {
  isOpen: boolean;
  onClose: () => void;
  onContinue: () => void;
  title: string;
  continueText: string;
}

export const WhatsAppModal: React.FC<WhatsAppModalProps> = ({
  isOpen,
  onClose,
  onContinue,
  title,
  continueText
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/80 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 20 }}
            className="relative w-full max-w-sm bg-[#0F0F0F] border border-white/10 rounded-[32px] overflow-hidden shadow-2xl"
          >
            <div className="p-8 flex flex-col items-center text-center">
              {/* WhatsApp Icon */}
              <div className="w-20 h-20 bg-[#25D366] rounded-3xl flex items-center justify-center shadow-[0_0_30px_rgba(37,211,102,0.3)] mb-6">
                <MessageCircle className="w-10 h-10 text-white fill-current" />
              </div>

              <h2 className="text-xl font-bold uppercase tracking-tight mb-8 text-white/90">
                {title}
              </h2>

              <div className="w-full space-y-3">
                <button
                  onClick={() => {
                    onContinue();
                    onClose();
                  }}
                  className="w-full py-4 bg-white text-black font-black text-xs uppercase tracking-[0.2em] rounded-2xl hover:scale-[1.02] active:scale-[0.98] transition-all"
                >
                  {continueText}
                </button>

                <a
                  href="https://whatsapp.com/channel/0029VbAvDSX0QeahEg4kkE3U"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-4 bg-[#25D366]/10 text-[#25D366] font-black text-xs uppercase tracking-[0.2em] rounded-2xl border border-[#25D366]/20 flex items-center justify-center gap-2 hover:bg-[#25D366]/20 transition-all"
                >
                  <MessageCircle className="w-4 h-4 fill-current" />
                   WhatsApp Channel
                </a>
              </div>
            </div>

            <button
              onClick={onClose}
              className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-white/40 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};
