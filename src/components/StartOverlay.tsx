import { Compass, Sparkles } from 'lucide-react';
import { motion } from 'motion/react';
import { MascotImage } from './MascotImage';

interface StartOverlayProps {
  onStart: () => void;
  exploredCount: number;
}

export function StartOverlay({ onStart, exploredCount }: StartOverlayProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="fixed inset-0 z-30 flex items-center justify-center p-4 sm:p-6 bg-[#0A0818]/72"
    >
      <motion.div
        initial={{ opacity: 0, y: 18, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -12, scale: 0.98 }}
        transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
        className="cosmic-clay-panel relative w-full max-w-lg rounded-3xl p-6 sm:p-9 text-center overflow-hidden"
      >
        {/* Subtle internal cosmic aura */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-80 h-48 rounded-full opacity-35"
          style={{
            background:
              'radial-gradient(circle, rgba(167,139,250,0.55) 0%, rgba(245,158,11,0.18) 55%, transparent 75%)',
          }}
        />

        <div className="relative z-10 flex flex-col items-center">
          <div className="mb-2">
            <MascotImage className="w-32 sm:w-40 h-auto" />
          </div>

          <div className="text-xs sm:text-sm font-medium tracking-wide text-amber-300/90 mb-2">
            استوديو جوي كرافت الإبداعي · Joy Craft
          </div>

          <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-white leading-tight mb-3 text-balance">
            مجرة Joy Craft للإبداع
          </h1>

          <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-md mb-6">
            انطلق في رحلة تفاعلية ثلاثية الأبعاد لاكتشاف خمسة كواكب من الخدمات الإبداعية؛ من قصص
            الأطفال ودفاتر التلوين إلى الدعوات الرقمية وفيديوهات الذكاء الاصطناعي.
          </p>

          <button
            type="button"
            onClick={onStart}
            className="cosmic-cta-glow group inline-flex items-center justify-center gap-3 min-h-[50px] px-8 py-3.5 rounded-2xl font-display font-bold text-base sm:text-lg text-white cursor-pointer transition-transform duration-200 hover:-translate-y-0.5 active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-300 whitespace-nowrap shrink-0"
          >
            <Compass className="w-5 h-5 text-amber-200 transition-transform duration-300 group-hover:rotate-45" />
            <span>ابدأ الرحلة</span>
          </button>

          <div className="mt-6 flex items-center justify-center gap-2 text-xs text-slate-400">
            <Sparkles className="w-3.5 h-3.5 text-violet-300" />
            <span>
              {exploredCount > 0
                ? `تابِع رحلتك · تم استكشاف ${exploredCount} من 5 نجوم`
                : 'استكشف الكواكب الخمسة وأضئ نجوم المجرة'}
            </span>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
