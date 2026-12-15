import { Sparkles } from 'lucide-react';
import { useState } from 'react';

export function StoryMiniGame() {
  const [childName, setChildName] = useState('سارة');
  const [heroRole, setHeroRole] = useState<'explorer' | 'princess'>('explorer');
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const displayName = childName.trim() || 'بطلنا الصغير';

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -ny * 18, ry: nx * 22 });
  };

  const resetTilt = () => setTilt({ rx: 0, ry: 0 });

  return (
    <div className="space-y-3.5">
      {/* Live Child Name Input & Role Switch */}
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          maxLength={20}
          value={childName}
          onChange={(e) => setChildName(e.target.value)}
          placeholder="اكتب اسم طفلك البطل..."
          aria-label="اسم الطفل"
          className="flex-1 min-h-[42px] px-3.5 py-2 rounded-xl bg-white/10 border border-sky-300/30 text-sm text-white placeholder:text-slate-400 focus:outline-none focus:border-sky-300"
        />
        <div className="flex items-center gap-1 p-1 rounded-xl bg-white/8 border border-white/10 shrink-0">
          <button
            type="button"
            onClick={() => setHeroRole('explorer')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
              heroRole === 'explorer' ? 'bg-sky-400 text-slate-950' : 'text-slate-300 hover:text-white'
            }`}
          >
            مغامر الفضاء
          </button>
          <button
            type="button"
            onClick={() => setHeroRole('princess')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
              heroRole === 'princess' ? 'bg-sky-400 text-slate-950' : 'text-slate-300 hover:text-white'
            }`}
          >
            أميرة النجوم
          </button>
        </div>
      </div>

      {/* 3D Tilt Interactive Storybook Cover Preview */}
      <div
        onPointerMove={handlePointerMove}
        onPointerLeave={resetTilt}
        className="flex justify-center py-2"
        style={{ perspective: '900px' }}
      >
        <div
          className="relative w-52 h-64 rounded-l-2xl rounded-r-md p-4 flex flex-col justify-between transition-transform duration-150 ease-out border border-sky-200/45 overflow-hidden select-none"
          style={{
            transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
            background:
              heroRole === 'explorer'
                ? 'linear-gradient(155deg, #0EA5E9 0%, #1E3A8A 55%, #312E81 100%)'
                : 'linear-gradient(155deg, #38BDF8 0%, #6366F1 55%, #7E22CE 100%)',
            boxShadow:
              'inset 6px 0 12px rgba(0,0,0,0.35), 0 18px 34px rgba(2, 132, 199, 0.35)',
          }}
        >
          {/* Book Spine Highlight */}
          <div
            aria-hidden="true"
            className="absolute inset-y-0 right-0 w-3 bg-gradient-to-l from-white/30 to-transparent"
          />

          {/* Top Foil */}
          <div className="flex items-center justify-between text-[10px] text-amber-200 font-semibold">
            <span>Joy Craft Stories</span>
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
          </div>

          {/* Center Planet & Hero Badge */}
          <div className="my-auto text-center space-y-2">
            <div
              className="mx-auto w-16 h-16 rounded-full flex items-center justify-center shadow-lg"
              style={{
                background: 'radial-gradient(circle at 30% 30%, #FEF08A, #F59E0B 65%, #B45309)',
              }}
            >
              <span className="font-display font-extrabold text-xs text-slate-950 px-1 truncate max-w-[58px]">
                {displayName}
              </span>
            </div>

            <div className="font-display font-extrabold text-base text-white leading-snug">
              {heroRole === 'explorer'
                ? `مغامرة ${displayName} في الكواكب`
                : `${displayName} وأسرار النجوم`}
            </div>
            <div className="text-[11px] text-sky-100/85">
              قصة مخصصة بالاسم والرسومات
            </div>
          </div>

          <div className="text-[10px] text-center text-sky-200/75 border-t border-white/15 pt-2">
            حرّك المؤشر لإمالة الغلاف 3D
          </div>
        </div>
      </div>
    </div>
  );
}
