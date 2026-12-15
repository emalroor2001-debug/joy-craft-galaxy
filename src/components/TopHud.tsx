import { Gift, LayoutGrid, Star, Volume2, VolumeX } from 'lucide-react';
import { DISCOUNT_CODE, REWARD_THRESHOLD, SERVICE_PLANETS } from '../data/planets';

interface TopHudProps {
  visitedIds: string[];
  isMuted: boolean;
  onToggleMute: () => void;
  onOpenDrawer: () => void;
  onResetView: () => void;
  onOpenReward: () => void;
  isFocused: boolean;
}

export function TopHud({
  visitedIds,
  isMuted,
  onToggleMute,
  onOpenDrawer,
  onResetView,
  onOpenReward,
  isFocused,
}: TopHudProps) {
  const exploredCount = SERVICE_PLANETS.filter((p) => visitedIds.includes(p.id)).length;
  const totalCount = SERVICE_PLANETS.length;
  const rewardUnlocked = exploredCount >= REWARD_THRESHOLD;

  return (
    <header className="fixed top-0 inset-x-0 z-20 px-3 sm:px-6 pt-3 sm:pt-4 pointer-events-none">
      <div className="cosmic-hud-surface mx-auto max-w-6xl rounded-2xl px-3 sm:px-5 py-2 flex items-center justify-between gap-2 sm:gap-4 pointer-events-auto">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={onResetView}
          title={isFocused ? 'العودة إلى مركز المجرة' : 'Joy Craft'}
          className="flex items-center gap-2 text-right cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-300 rounded-lg py-1 whitespace-nowrap shrink-0"
        >
          <span className="font-display font-extrabold text-sm sm:text-lg text-white tracking-tight">
            Joy Craft
          </span>
          <span className="hidden md:inline text-xs text-violet-300/80 font-medium">
            جوي كرافت
          </span>
        </button>

        {/* Zone 2: Star Progress Counter + Reward Capsule trigger */}
        <div
          className="flex items-center gap-1.5 sm:gap-3 whitespace-nowrap shrink-0"
          aria-label={`${exploredCount} من ${totalCount} نجوم مستكشفة`}
        >
          <div className="flex items-center gap-0.5 sm:gap-1">
            {SERVICE_PLANETS.map((planet) => {
              const lit = visitedIds.includes(planet.id);
              return (
                <Star
                  key={planet.id}
                  className={`w-3.5 h-3.5 sm:w-[18px] sm:h-[18px] transition-all duration-300 ${
                    lit
                      ? 'fill-amber-400 text-amber-300 drop-shadow-[0_0_8px_rgba(251,191,36,0.65)] scale-105'
                      : 'text-slate-600 fill-slate-800/40'
                  }`}
                />
              );
            })}
          </div>

          <span className="text-[11px] sm:text-sm font-medium text-slate-200 tabular-nums">
            <span className={rewardUnlocked ? 'text-amber-300 font-bold' : 'text-white font-semibold'}>
              {exploredCount} / {totalCount}
            </span>{' '}
            <span className="hidden sm:inline text-slate-300">نجوم مستكشفة</span>
          </span>

          {rewardUnlocked && (
            <button
              type="button"
              onClick={onOpenReward}
              title={`كبسولة الهدية (${DISCOUNT_CODE})`}
              className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-amber-400/20 hover:bg-amber-400/30 border border-amber-300/45 text-[11px] font-display font-bold text-amber-200 cursor-pointer transition-colors"
            >
              <Gift className="w-3.5 h-3.5 text-amber-300" />
              <span className="hidden sm:inline">{DISCOUNT_CODE}</span>
            </button>
          )}
        </div>

        {/* Zone 3: Sound Mute/Unmute & Quick Service Drawer */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onToggleMute}
            aria-label={isMuted ? 'تفعيل الصوت والموسيقى' : 'كتم الصوت'}
            title={isMuted ? 'تفعيل الصوت' : 'كتم الصوت'}
            className={`inline-flex items-center justify-center w-9 h-9 sm:w-10 sm:h-10 rounded-xl border cursor-pointer transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-amber-300 ${
              isMuted
                ? 'bg-white/5 border-white/15 text-slate-400 hover:text-white'
                : 'bg-violet-500/20 border-violet-300/35 text-amber-300 hover:bg-violet-500/30'
            }`}
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={onOpenDrawer}
            className="inline-flex items-center justify-center gap-1.5 sm:gap-2 min-h-[38px] px-2.5 sm:px-4 py-1.5 rounded-xl bg-violet-600/25 hover:bg-violet-500/35 border border-violet-400/30 text-xs sm:text-sm font-semibold text-white cursor-pointer transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-amber-300 whitespace-nowrap shrink-0"
          >
            <LayoutGrid className="w-4 h-4 text-amber-300" />
            <span className="sm:hidden">القائمة</span>
            <span className="hidden sm:inline">القائمة السريعة</span>
          </button>
        </div>
      </div>
    </header>
  );
}
