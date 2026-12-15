import { MessageCircle, Star, X } from 'lucide-react';
import { motion } from 'motion/react';
import {
  ALL_CELESTIAL_BODIES,
  HUB_PLANET,
  type PlanetConfig,
} from '../data/planets';
import { SocialActions } from './SocialActions';

interface QuickDrawerProps {
  visitedIds: string[];
  activePlanetId: string | null;
  onSelectPlanet: (planet: PlanetConfig) => void;
  onOpenOrder: (planet: PlanetConfig) => void;
  onOpenAdmin: () => void;
  onClose: () => void;
}

export function QuickDrawer({
  visitedIds,
  activePlanetId,
  onSelectPlanet,
  onOpenOrder,
  onOpenAdmin,
  onClose,
}: QuickDrawerProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22 }}
      className="fixed inset-0 z-40 flex justify-end bg-black/55"
      onClick={onClose}
    >
      <motion.nav
        initial={{ x: '-100%' }}
        animate={{ x: 0 }}
        exit={{ x: '-100%' }}
        transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
        aria-label="القائمة السريعة للخدمات"
        onClick={(e) => e.stopPropagation()}
        className="cosmic-clay-panel h-full w-full max-w-sm p-5 sm:p-6 flex flex-col justify-between rounded-none sm:rounded-r-3xl border-r border-violet-300/20"
      >
        <div className="flex flex-col min-h-0 flex-1">
          {/* Header */}
          <div className="flex items-center justify-between gap-3 pb-4 border-b border-white/10">
            <div>
              <h2 className="font-display text-xl font-extrabold text-white">
                القائمة السريعة
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                انتقل مباشرة إلى أي كوكب لاستعراض الخدمة
              </p>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق القائمة"
              className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-white/8 hover:bg-white/15 text-slate-200 cursor-pointer transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Planet List */}
          <div className="cosmic-scroll flex-1 overflow-y-auto py-4 space-y-2.5">
            {ALL_CELESTIAL_BODIES.map((planet) => {
              const isVisited = visitedIds.includes(planet.id);
              const isActive = activePlanetId === planet.id;
              return (
                <button
                  key={planet.id}
                  type="button"
                  onClick={() => {
                    onSelectPlanet(planet);
                    onClose();
                  }}
                  className={`w-full text-right p-3.5 rounded-2xl border transition-all duration-200 flex items-center gap-3.5 cursor-pointer ${
                    isActive
                      ? 'bg-violet-500/20 border-violet-300/45'
                      : 'bg-white/4 hover:bg-white/9 border-white/8'
                  }`}
                >
                  {/* Mini 3D-shaded planet swatch */}
                  <span
                    className="w-10 h-10 rounded-full shrink-0 relative"
                    style={{
                      background: `radial-gradient(circle at 32% 30%, ${planet.highlightColor}, ${planet.primaryColor} 65%, ${planet.secondaryColor})`,
                      boxShadow: `0 0 16px ${planet.primaryColor}55`,
                    }}
                  >
                    {planet.hasRing && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-0 -m-1 rounded-full border-2 opacity-75 -rotate-12"
                        style={{ borderColor: planet.highlightColor }}
                      />
                    )}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display font-bold text-sm text-white truncate">
                        {planet.name}
                      </span>
                      {!planet.isHub && (
                        <Star
                          className={`w-4 h-4 shrink-0 ${
                            isVisited
                              ? 'fill-amber-400 text-amber-300'
                              : 'text-slate-600'
                          }`}
                        />
                      )}
                    </div>
                    <p className="text-xs text-slate-300 truncate mt-0.5">
                      {planet.service}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Direct Social Links & Order Footer */}
        <div className="pt-4 border-t border-white/10 space-y-2.5">
          <SocialActions variant="inline" />
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenOrder(HUB_PLANET);
            }}
            className="cosmic-cta-glow w-full inline-flex items-center justify-center gap-2 min-h-[46px] px-5 py-3 rounded-xl font-display font-bold text-sm text-white cursor-pointer transition-transform duration-200 hover:-translate-y-0.5"
          >
            <MessageCircle className="w-4 h-4" />
            <span>اطلب عبر واتساب</span>
          </button>

          <div className="pt-1 text-center">
            <a
              href="#/admin"
              onClick={(e) => {
                e.preventDefault();
                onClose();
                onOpenAdmin();
              }}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-1 text-[11px] text-slate-400 hover:text-amber-300 transition-colors"
            >
              <span>لوحة الإدارة ⚙️</span>
            </a>
          </div>
        </div>
      </motion.nav>
    </motion.div>
  );
}
