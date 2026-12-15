import { Instagram } from 'lucide-react';

export const SOCIAL_WHATSAPP_URL =
  'https://wa.me/962776489016?text=%D9%85%D8%B1%D8%AD%D8%A8%D8%A7%D9%8B%20Joy%20Craft%D8%8C%20%D8%AD%D8%A7%D8%A8%D8%A8%20%D8%A3%D8%B3%D8%AA%D9%81%D8%B3%D8%B1%20%D8%B9%D9%86%20%D8%AE%D8%AF%D9%85%D8%A7%D8%AA%D9%83%D9%85';

export const SOCIAL_INSTAGRAM_URL = 'https://www.instagram.com/joycraft.design';

function WhatsAppIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21" />
      <path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1" />
    </svg>
  );
}

interface SocialActionsProps {
  variant?: 'floating' | 'inline';
}

export function SocialActions({ variant = 'inline' }: SocialActionsProps) {
  const isFloating = variant === 'floating';

  return (
    <div
      className={
        isFloating
          ? 'flex items-center gap-2'
          : 'grid grid-cols-2 gap-2.5 w-full'
      }
    >
      {/* WhatsApp Glowing Button */}
      <a
        href={SOCIAL_WHATSAPP_URL}
        target="_blank"
        rel="noopener noreferrer"
        className={`inline-flex items-center justify-center gap-1.5 rounded-2xl border border-emerald-300/45 font-display font-bold text-white transition-transform duration-200 hover:-translate-y-0.5 active:translate-y-0 focus-visible:outline-2 focus-visible:outline-emerald-300 whitespace-nowrap shrink-0 ${
          isFloating ? 'min-h-[40px] px-3.5 py-2 text-xs' : 'min-h-[42px] px-4 py-2 text-xs sm:text-sm'
        }`}
        style={{
          background:
            'linear-gradient(135deg, rgba(16, 185, 129, 0.88) 0%, rgba(5, 150, 105, 0.92) 100%)',
          boxShadow:
            'inset 0 1px 1px rgba(255,255,255,0.28), 0 8px 22px rgba(16, 185, 129, 0.35)',
        }}
      >
        <WhatsAppIcon className="w-4 h-4 shrink-0" />
        <span>واتساب</span>
      </a>

      {/* Instagram Pink-Purple Gradient Glowing Button */}
      <a
        href={SOCIAL_INSTAGRAM_URL}
        target="_blank"
        rel="noopener noreferrer"
        className={`inline-flex items-center justify-center gap-1.5 rounded-2xl border border-pink-300/45 font-display font-bold text-white transition-transform duration-200 hover:-translate-y-0.5 active:translate-y-0 focus-visible:outline-2 focus-visible:outline-pink-300 whitespace-nowrap shrink-0 ${
          isFloating ? 'min-h-[40px] px-3.5 py-2 text-xs' : 'min-h-[42px] px-4 py-2 text-xs sm:text-sm'
        }`}
        style={{
          background:
            'linear-gradient(135deg, rgba(236, 72, 153, 0.9) 0%, rgba(168, 85, 247, 0.92) 100%)',
          boxShadow:
            'inset 0 1px 1px rgba(255,255,255,0.28), 0 8px 22px rgba(217, 70, 239, 0.36)',
        }}
      >
        <Instagram className="w-4 h-4 shrink-0" />
        <span>إنستغرام</span>
      </a>
    </div>
  );
}
