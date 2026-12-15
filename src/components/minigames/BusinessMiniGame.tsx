import { Check, RefreshCw } from 'lucide-react';
import { useState } from 'react';

const PACKAGES = [
  {
    id: 'ats',
    frontTitle: 'باقة السيرة الذاتية ATS',
    frontSub: 'اجتياز أنظمة الفرز الآلي بثقة',
    score: 'توافق 95%+',
    backItems: [
      'تنسيق احترافي عربي أو إنجليزي',
      'صياغة كلمات مفتاحية مخصصة',
      'تسليم فوري بصيغتي PDF و Word',
    ],
    accent: 'from-amber-500/30 to-yellow-700/20 border-amber-300/40',
  },
  {
    id: 'web3d',
    frontTitle: 'باقة الموقع التفاعلي 3D',
    frontSub: 'تصميم Claymorphism ثلاثي الأبعاد',
    score: 'تجربة 60fps',
    backItems: [
      'مشاهد 3D وبطاقات Clay تفاعلية',
      'تجاوب كامل مع الجوال وربط واتساب',
      'هوية بصرية مخصصة لعلامتك التجارية',
    ],
    accent: 'from-yellow-500/25 to-amber-800/25 border-yellow-300/40',
  },
];

export function BusinessMiniGame() {
  const [flipped, setFlipped] = useState<Record<string, boolean>>({});

  const toggle = (id: string) => {
    setFlipped((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-2.5">
      <div className="text-xs text-slate-300">
        اضغط على أي بطاقة لقلبها ثلاثي الأبعاد ومقارنة الباقتين:
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {PACKAGES.map((pkg) => {
          const isFlipped = Boolean(flipped[pkg.id]);
          return (
            <button
              key={pkg.id}
              type="button"
              onClick={() => toggle(pkg.id)}
              className="relative h-44 w-full text-right cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-300 rounded-2xl"
              style={{ perspective: '1000px' }}
            >
              <div
                className="relative w-full h-full transition-transform duration-500"
                style={{
                  transformStyle: 'preserve-3d',
                  transform: isFlipped ? 'rotateY(180deg)' : 'rotateY(0deg)',
                }}
              >
                {/* Front Face */}
                <div
                  className={`absolute inset-0 rounded-2xl p-4 bg-gradient-to-br ${pkg.accent} border flex flex-col justify-between`}
                  style={{ backfaceVisibility: 'hidden' }}
                >
                  <div className="flex items-center justify-between text-[11px] font-bold text-amber-200">
                    <span>{pkg.score}</span>
                    <RefreshCw className="w-3.5 h-3.5 text-amber-300/85" />
                  </div>
                  <div>
                    <div className="font-display font-extrabold text-base text-white">
                      {pkg.frontTitle}
                    </div>
                    <p className="text-xs text-slate-200/90 mt-1">{pkg.frontSub}</p>
                  </div>
                  <div className="text-[11px] text-amber-200/80">اضغط لعرض التفاصيل ←</div>
                </div>

                {/* Back Face */}
                <div
                  className="absolute inset-0 rounded-2xl p-4 bg-[#191334] border border-amber-300/45 flex flex-col justify-between"
                  style={{
                    backfaceVisibility: 'hidden',
                    transform: 'rotateY(180deg)',
                  }}
                >
                  <div className="font-display font-bold text-xs text-amber-300">
                    مميزات {pkg.frontTitle}
                  </div>
                  <ul className="space-y-1.5 my-auto">
                    {pkg.backItems.map((item) => (
                      <li key={item} className="flex items-start gap-1.5 text-[11px] text-slate-100">
                        <Check className="w-3.5 h-3.5 text-amber-300 shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="text-[10px] text-slate-400">اضغط للعودة للواجهة</div>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
