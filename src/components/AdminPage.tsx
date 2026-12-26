import { ArrowRight, Lock } from 'lucide-react';

interface AdminPageProps {
  onBackToGalaxy: () => void;
}

export function AdminPage({ onBackToGalaxy }: AdminPageProps) {
  return (
    <main
      dir="rtl"
      lang="ar"
      className="fixed inset-0 z-40 flex items-center justify-center overflow-y-auto bg-[#0A0818] p-4 text-white"
      style={{
        backgroundImage:
          'radial-gradient(circle at 18% 12%, rgba(139, 92, 246, 0.22) 0%, transparent 46%), radial-gradient(circle at 82% 84%, rgba(212, 175, 55, 0.14) 0%, transparent 48%)',
      }}
    >
      <section
        role="status"
        aria-live="polite"
        className="cosmic-clay-panel w-full max-w-lg rounded-3xl p-6 text-center sm:p-8"
      >
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-amber-300/30 bg-amber-300/10 text-amber-200">
          <Lock className="h-6 w-6" aria-hidden="true" />
        </div>
        <h1 className="font-display text-2xl font-extrabold">لوحة الإدارة متوقفة مؤقتًا</h1>
        <p className="mt-3 text-sm leading-7 text-slate-200">
          أوقفنا الإضافة والتعديل والحذف ورفع الصور من واجهة الموقع إلى أن يتم إعداد تسجيل دخول موثوق
          وسياسات صلاحيات على قاعدة البيانات والتخزين. المعرض العام يبقى متاحًا للزوار.
        </p>
        <button
          type="button"
          onClick={onBackToGalaxy}
          className="cosmic-cta-glow mt-6 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-5 py-2.5 font-display text-sm font-bold text-white"
        >
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
          <span>العودة إلى المجرة</span>
        </button>
      </section>
    </main>
  );
}
