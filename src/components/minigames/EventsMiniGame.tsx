import { Check, Heart, MailOpen } from 'lucide-react';
import { useState } from 'react';

export function EventsMiniGame() {
  const [opened, setOpened] = useState(false);
  const [rsvpConfirmed, setRsvpConfirmed] = useState(false);

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between text-xs text-slate-300">
        <span>{opened ? 'تم فتح الدعوة! جرّب تأكيد الحضور:' : 'اضغط على المظروف الفضائي لفتح الدعوة:'}</span>
        {opened && (
          <button
            type="button"
            onClick={() => {
              setOpened(false);
              setRsvpConfirmed(false);
            }}
            className="text-xs text-pink-300 hover:text-pink-200 cursor-pointer"
          >
            إغلاق المظروف
          </button>
        )}
      </div>

      {/* Interactive Glowing Space Envelope */}
      <div className="relative h-52 flex items-end justify-center pt-8 overflow-hidden rounded-2xl bg-gradient-to-b from-pink-950/35 to-[#120D2A] border border-pink-300/25 p-4">
        <div
          onClick={() => !opened && setOpened(true)}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if ((e.key === 'Enter' || e.key === ' ') && !opened) {
              e.preventDefault();
              setOpened(true);
            }
          }}
          className={`relative w-64 h-36 rounded-b-2xl rounded-t-md transition-transform duration-300 ${
            opened ? 'cursor-default' : 'cursor-pointer hover:-translate-y-1'
          }`}
          style={{
            background: 'linear-gradient(145deg, #BE185D 0%, #831843 100%)',
            boxShadow: '0 14px 36px rgba(244, 114, 182, 0.35)',
            perspective: '900px',
          }}
        >
          {/* Sliding Invitation Card Inside */}
          <div
            className="absolute inset-x-3 bottom-2 rounded-xl bg-[#FFF7FB] text-slate-900 p-3 shadow-lg transition-all duration-500 ease-out"
            style={{
              transform: opened ? 'translateY(-54px) scale(1.03)' : 'translateY(0px) scale(0.95)',
              opacity: opened ? 1 : 0.25,
              zIndex: opened ? 20 : 5,
            }}
          >
            <div className="flex items-center justify-between text-[10px] font-bold text-pink-600 mb-1">
              <span>دعوة خاصة</span>
              <Heart className="w-3.5 h-3.5 fill-pink-500 text-pink-500" />
            </div>
            <div className="font-display font-extrabold text-sm text-slate-900">
              ليلة فرح تحت النجوم
            </div>
            <div className="text-[11px] text-slate-600 mt-0.5">
              الجمعة · الساعة 8:00 مساءً
            </div>

            {opened && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setRsvpConfirmed((c) => !c);
                }}
                className={`mt-2 w-full inline-flex items-center justify-center gap-1.5 py-1.5 rounded-lg text-[11px] font-display font-bold cursor-pointer transition-colors ${
                  rsvpConfirmed
                    ? 'bg-emerald-600 text-white'
                    : 'bg-pink-600 hover:bg-pink-700 text-white'
                }`}
              >
                {rsvpConfirmed && <Check className="w-3.5 h-3.5" />}
                <span>{rsvpConfirmed ? 'تم تأكيد حضوركم!' : 'تأكيد الحضور RSVP'}</span>
              </button>
            )}
          </div>

          {/* Envelope Top Flap */}
          <div
            aria-hidden="true"
            className="absolute top-0 inset-x-0 h-20 origin-top transition-transform duration-500"
            style={{
              background: 'linear-gradient(180deg, #F472B6 0%, #DB2777 100%)',
              clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
              transform: opened ? 'rotateX(175deg)' : 'rotateX(0deg)',
              zIndex: opened ? 1 : 15,
            }}
          />

          {/* Envelope Front Pocket & Seal */}
          <div
            aria-hidden="true"
            className="absolute inset-0 rounded-b-2xl pointer-events-none"
            style={{
              background: 'linear-gradient(160deg, rgba(244,114,182,0.22), rgba(131,24,67,0.92))',
              clipPath: 'polygon(0 28%, 50% 62%, 100% 28%, 100% 100%, 0 100%)',
              zIndex: 12,
            }}
          />

          {!opened && (
            <div className="absolute inset-0 flex items-center justify-center z-20 pointer-events-none">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-300 text-slate-950 font-display font-bold text-xs shadow-md">
                <MailOpen className="w-3.5 h-3.5" />
                <span>افتح الدعوة</span>
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
