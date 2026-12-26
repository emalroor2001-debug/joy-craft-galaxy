import { Gift, MessageCircle, X } from 'lucide-react';
import { motion } from 'motion/react';
import { useState } from 'react';
import {
  buildFormattedWhatsAppUrl,
  DISCOUNT_CODE,
  REWARD_THRESHOLD,
  type PlanetConfig,
} from '../data/planets';

const CUSTOMER_NAME_MAX_LENGTH = 80;
const NOTES_MAX_LENGTH = 1000;

interface WhatsAppOrderModalProps {
  planet: PlanetConfig;
  exploredCount: number;
  hasDiscount: boolean;
  onClose: () => void;
}

export function WhatsAppOrderModal({
  planet,
  exploredCount,
  hasDiscount,
  onClose,
}: WhatsAppOrderModalProps) {
  const [customerName, setCustomerName] = useState('');
  const [notes, setNotes] = useState('');
  const [showNameHint, setShowNameHint] = useState(false);

  const trimmedName = customerName.trim();
  const whatsappUrl = buildFormattedWhatsAppUrl({
    planetName: planet.name,
    serviceName: planet.service,
    customerName: trimmedName,
    notes,
    hasDiscount,
  });

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!trimmedName) {
      e.preventDefault();
      setShowNameHint(true);
    } else {
      setShowNameHint(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22 }}
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/68"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 12 }}
        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="إتمام الطلب عبر واتساب"
        className="cosmic-clay-panel relative w-full max-w-md rounded-3xl p-6 sm:p-7"
      >
        <div className="flex items-start justify-between gap-3 pb-4 border-b border-white/10">
          <div>
            <div className="text-xs font-medium" style={{ color: planet.highlightColor }}>
              {planet.name}
            </div>
            <h2 className="font-display text-xl font-extrabold text-white mt-0.5">
              اطلب الخدمة عبر واتساب
            </h2>
            <p className="text-xs text-slate-300 mt-0.5">{planet.service}</p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق"
            className="w-9 h-9 rounded-xl bg-white/8 hover:bg-white/16 text-slate-200 flex items-center justify-center cursor-pointer transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-4 pt-4">
          {hasDiscount ? (
            <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-amber-400/12 border border-amber-300/35 text-xs text-amber-200">
              <Gift className="w-4 h-4 text-amber-300 shrink-0" />
              <span>
                تم تفعيل خصم <strong>10%</strong> تلقائياً بكود{' '}
                <strong className="tracking-wider">{DISCOUNT_CODE}</strong> في رسالتك!
              </span>
            </div>
          ) : (
            <div className="flex items-center gap-2.5 p-3 rounded-2xl bg-white/5 border border-white/10 text-xs text-slate-300">
              <Gift className="w-4 h-4 text-violet-300 shrink-0" />
              <span>
                استكشف {Math.max(1, REWARD_THRESHOLD - exploredCount)} كواكب أخرى في المجرة لفتح
                خصم 10% ({DISCOUNT_CODE}).
              </span>
            </div>
          )}

          <div>
            <label htmlFor="jc-order-name" className="block text-xs font-semibold text-slate-200 mb-1.5">
              الاسم الكريم <span className="text-rose-400">*</span>
            </label>
            <input
              id="jc-order-name"
              type="text"
              autoComplete="name"
              maxLength={CUSTOMER_NAME_MAX_LENGTH}
              value={customerName}
              onChange={(e) => {
                setCustomerName(e.target.value);
                if (showNameHint && e.target.value.trim()) setShowNameHint(false);
              }}
              placeholder="مثال: ليان أحمد"
              className="w-full min-h-[44px] px-3.5 py-2.5 rounded-xl bg-white/8 border border-white/15 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-violet-400"
            />
            {showNameHint && (
              <p role="alert" className="text-[11px] text-rose-300 mt-1">
                يرجى كتابة اسمك لإرسال الطلب عبر واتساب.
              </p>
            )}
          </div>

          <div>
            <label htmlFor="jc-order-notes" className="block text-xs font-semibold text-slate-200 mb-1.5">
              تفاصيل المشروع أو الملاحظات
            </label>
            <textarea
              id="jc-order-notes"
              rows={3}
              maxLength={NOTES_MAX_LENGTH}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="اكتب فكرتك، الاسم المطلوب في القصة، نوع المناسبة، أو أي تفاصيل تفضلها..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/8 border border-white/15 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-violet-400 resize-none"
            />
            <div className="mt-1 flex items-center justify-between gap-3 text-[10px] text-slate-400">
              <span>حد أقصى 1000 حرف</span>
              <span dir="ltr">{notes.length}/{NOTES_MAX_LENGTH}</span>
            </div>
          </div>

          <p className="text-[11px] leading-5 text-slate-300">
            لن يحفظ الموقع هذه البيانات؛ عند المتابعة ستُضمّن في الرسالة التي تفتحها عبر WhatsApp.
          </p>

          <div className="flex items-center gap-2.5 pt-1">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={handleLinkClick}
              className="cosmic-cta-glow flex-1 inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-3 rounded-xl font-display font-bold text-sm text-white transition-transform duration-200 hover:-translate-y-0.5"
            >
              <MessageCircle className="w-4 h-4" />
              <span>إرسال الطلب عبر واتساب</span>
            </a>

            <button
              type="button"
              onClick={onClose}
              className="min-h-[46px] px-4 py-3 rounded-xl bg-white/8 hover:bg-white/14 border border-white/15 text-sm font-semibold text-slate-200 cursor-pointer transition-colors"
            >
              إلغاء
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
