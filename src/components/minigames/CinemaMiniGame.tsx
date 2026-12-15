import { Film, Pause, Play } from 'lucide-react';
import { useEffect, useState } from 'react';

const REEL_SCENES = [
  {
    id: 'luxury',
    title: 'إعلان منتج فاخر',
    tag: 'AI 4K · 16:9',
    gradient: 'from-violet-600 via-fuchsia-600 to-amber-500',
    caption: 'إضاءة استوديو درامية وحركة كاميرا سينمائية',
  },
  {
    id: 'brand',
    title: 'هوية بصرية متحركة',
    tag: 'Motion · 9:16',
    gradient: 'from-indigo-600 via-purple-600 to-pink-500',
    caption: 'انتقالات سريعة مصممة لريلز انستغرام وتيك توك',
  },
  {
    id: 'story',
    title: 'تريلر قصة بالذكاء الاصطناعي',
    tag: 'Voice + AI',
    gradient: 'from-purple-700 via-violet-500 to-cyan-400',
    caption: 'تحريك شخصيات مع تعليق صوتي وموسيقى تصويرية',
  },
];

export function CinemaMiniGame() {
  const [activeReelIdx, setActiveReelIdx] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [progress, setProgress] = useState(18);

  const activeReel = REEL_SCENES[activeReelIdx];

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setProgress((prev) => (prev >= 100 ? 0 : prev + 2.5));
    }, 120);
    return () => clearInterval(id);
  }, [playing]);

  return (
    <div className="space-y-3">
      {/* Space Cinema Monitor */}
      <div className="relative rounded-2xl overflow-hidden border border-violet-300/35 bg-[#090616] p-3.5">
        <div
          className={`relative h-36 rounded-xl overflow-hidden bg-gradient-to-br ${activeReel.gradient} flex flex-col justify-between p-3.5`}
        >
          {/* Animated scan/orbit beam when playing */}
          <div
            aria-hidden="true"
            className="absolute inset-0 opacity-45 transition-transform duration-300"
            style={{
              background:
                'radial-gradient(circle at 30% 30%, rgba(255,255,255,0.45), transparent 55%)',
              transform: playing ? `translateX(${Math.sin(progress * 0.12) * 18}px)` : 'none',
            }}
          />

          <div className="relative z-10 flex items-center justify-between text-[11px] font-semibold text-white/95">
            <span className="inline-flex items-center gap-1.5">
              <Film className="w-3.5 h-3.5" />
              <span>{activeReel.tag}</span>
            </span>
            <span>{playing ? 'يعمل الآن' : 'متوقف'}</span>
          </div>

          <div className="relative z-10 text-center my-auto">
            <div className="font-display font-extrabold text-base sm:text-lg text-white drop-shadow">
              {activeReel.title}
            </div>
            <p className="text-[11px] text-white/90 mt-0.5">{activeReel.caption}</p>
          </div>

          {/* Controls & Progress Bar */}
          <div className="relative z-10 flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              aria-label={playing ? 'إيقاف العرض' : 'تشغيل العرض'}
              className="w-8 h-8 rounded-full bg-black/45 hover:bg-black/65 text-white flex items-center justify-center cursor-pointer transition-colors shrink-0"
            >
              {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            </button>

            <div className="flex-1 h-1.5 rounded-full bg-black/35 overflow-hidden">
              <div
                className="h-full bg-amber-300 rounded-full transition-[width] duration-100"
                style={{ width: `${progress}%` }}
              />
            </div>

            {/* Equalizer bars */}
            <div className="flex items-end gap-0.5 h-4 shrink-0" aria-hidden="true">
              {[0.5, 0.9, 0.65, 1].map((h, i) => (
                <span
                  key={i}
                  className="w-1 rounded-full bg-white/85 transition-all duration-150"
                  style={{
                    height: playing
                      ? `${Math.max(25, Math.round((Math.sin(progress * 0.35 + i) * 0.5 + 0.5) * h * 100))}%`
                      : '30%',
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Preview Reel Selector Cards */}
      <div className="grid grid-cols-3 gap-2">
        {REEL_SCENES.map((reel, idx) => {
          const active = idx === activeReelIdx;
          return (
            <button
              key={reel.id}
              type="button"
              onClick={() => {
                setActiveReelIdx(idx);
                setProgress(0);
                setPlaying(true);
              }}
              className={`p-2 rounded-xl border text-right cursor-pointer transition-all ${
                active
                  ? 'bg-violet-500/25 border-violet-300/60 text-white'
                  : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
              }`}
            >
              <div className="text-[11px] font-display font-bold truncate">{reel.title}</div>
              <div className="text-[10px] text-violet-200/80 mt-0.5">{reel.tag}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
