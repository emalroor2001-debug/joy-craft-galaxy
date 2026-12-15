import { Check, Copy, Gift, Sparkles, X } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import { DISCOUNT_CODE } from '../data/planets';
import { MascotImage } from './MascotImage';

interface RewardCapsuleModalProps {
  onClose: () => void;
}

export function RewardCapsuleModal({ onClose }: RewardCapsuleModalProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(DISCOUNT_CODE);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(true);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.25 }}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 12 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="كبسولة الهدية"
        className="cosmic-clay-panel relative w-full max-w-md rounded-3xl p-6 sm:p-8 text-center overflow-hidden"
      >
        {/* Top Glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 left-1/2 -translate-x-1/2 w-64 h-44 rounded-full opacity-40"
          style={{
            background:
              'radial-gradient(circle, rgba(251,191,36,0.55) 0%, rgba(168,85,247,0.22) 60%, transparent 75%)',
          }}
        />

        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق النافذة"
          className="absolute top-4 left-4 w-9 h-9 rounded-xl bg-white/8 hover:bg-white/16 text-slate-200 flex items-center justify-center cursor-pointer transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="relative z-10 flex flex-col items-center">
          <div className="relative mb-2 flex items-center justify-center">
            <MascotImage className="w-28 sm:w-32 h-auto" />
            <div
              className="absolute -bottom-1 -left-2 w-9 h-9 rounded-xl flex items-center justify-center shadow-lg border border-amber-200/40"
              style={{
                background: 'linear-gradient(135deg, #F59E0B 0%, #8B5CF6 100%)',
              }}
            >
              <Gift className="w-4 h-4 text-white" />
            </div>
          </div>

          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300 mb-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            <span>مبارك! استكشفت 3 كواكب في المجرة</span>
          </div>

          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-white mb-2">
            كبسولة الهدية مفتوحة!
          </h2>

          <p className="text-sm text-slate-300 leading-relaxed mb-5">
            احصل على خصم <strong className="text-amber-300">10%</strong> على أي خدمة من خدمات Joy
            Craft — سيتم تطبيق الكود تلقائياً عند طلبك عبر واتساب.
          </p>

          {/* Discount Code Copy Box */}
          <div className="w-full flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-white/8 border border-amber-300/40 mb-5">
            <div className="text-right">
              <div className="text-[11px] text-slate-400">كود الخصم الحصري</div>
              <div className="font-display font-extrabold text-xl tracking-widest text-amber-300 select-all">
                {DISCOUNT_CODE}
              </div>
            </div>

            <button
              type="button"
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-400/20 hover:bg-amber-400/30 border border-amber-300/45 text-xs font-display font-bold text-amber-200 cursor-pointer transition-colors"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
              <span>{copied ? 'تم النسخ' : 'نسخ الكود'}</span>
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="cosmic-cta-glow w-full min-h-[46px] px-6 py-3 rounded-xl font-display font-bold text-sm text-white cursor-pointer"
          >
            متابعة استكشاف المجرة
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}
