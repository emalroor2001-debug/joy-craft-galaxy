import { Sparkles, X } from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useState } from 'react';

const FULL_MESSAGE =
  'أهلاً بك في مجرتي! أنا مرشدتك في Joy Craft ✨ اضغط على أي كوكب لنطير معاً، واجمع 3 نجوم لتفتح هديتك الخاصة!';

interface WelcomeSpeechBubbleProps {
  onClose: () => void;
}

export function WelcomeSpeechBubble({ onClose }: WelcomeSpeechBubbleProps) {
  const [visibleChars, setVisibleChars] = useState(0);

  // Gentle typewriter reveal
  useEffect(() => {
    setVisibleChars(0);
    const interval = window.setInterval(() => {
      setVisibleChars((prev) => {
        if (prev >= FULL_MESSAGE.length) {
          clearInterval(interval);
          return prev;
        }
        return prev + 2;
      });
    }, 28);
    return () => clearInterval(interval);
  }, []);

  // Auto-hide smoothly after 6 seconds
  useEffect(() => {
    const timer = window.setTimeout(onClose, 6000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9, y: 10 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.92, y: -8 }}
      transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
      role="status"
      aria-live="polite"
      className="cosmic-clay-panel relative w-[270px] sm:w-[310px] rounded-2xl p-3.5 sm:p-4 text-right shadow-2xl border border-violet-300/35"
      style={{
        boxShadow:
          'inset 0 1px 1px rgba(255,255,255,0.22), 0 18px 42px rgba(4,3,14,0.75), 0 0 28px rgba(167,139,250,0.32)',
      }}
    >
      {/* Header row with guide label & small X close button */}
      <div className="flex items-center justify-between gap-2 mb-1.5">
        <div className="inline-flex items-center gap-1.5 text-[11px] font-display font-bold text-amber-300">
          <Sparkles className="w-3.5 h-3.5" />
          <span>مرشدة Joy Craft</span>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="إغلاق رسالة الترحيب"
          className="w-6 h-6 rounded-lg bg-white/10 hover:bg-white/20 text-slate-200 flex items-center justify-center cursor-pointer transition-colors"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Typewriter Arabic greeting */}
      <p className="text-xs sm:text-[13px] text-slate-100 leading-relaxed font-medium min-h-[44px]">
        {FULL_MESSAGE.slice(0, visibleChars)}
      </p>

      {/* Speech bubble pointer tail */}
      <div
        aria-hidden="true"
        className="absolute -bottom-2 right-8 w-4 h-4 rotate-45 bg-[#120E2C] border-r border-b border-violet-300/30"
      />
    </motion.div>
  );
}
