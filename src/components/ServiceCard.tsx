import {
  ArrowRight,
  Briefcase,
  ChevronLeft,
  ChevronRight,
  Gamepad2,
  MessageCircle,
  Star,
} from 'lucide-react';
import { motion } from 'motion/react';
import { useEffect, useState } from 'react';
import {
  ALL_CELESTIAL_BODIES,
  SERVICE_PLANETS,
  type PlanetConfig,
} from '../data/planets';
import { BusinessMiniGame } from './minigames/BusinessMiniGame';
import { CinemaMiniGame } from './minigames/CinemaMiniGame';
import { ColoringMiniGame } from './minigames/ColoringMiniGame';
import { EventsMiniGame } from './minigames/EventsMiniGame';
import { StoryMiniGame } from './minigames/StoryMiniGame';
import type { SupabasePortfolioItem } from '../lib/supabase';
import { PortfolioShowcase } from './PortfolioShowcase';
import { SocialActions } from './SocialActions';

interface ServiceCardProps {
  planet: PlanetConfig;
  isNewlyDiscovered: boolean;
  supabaseItems?: SupabasePortfolioItem[];
  onReturn: () => void;
  onSelectPlanet: (planet: PlanetConfig) => void;
  onOpenOrder: (planet: PlanetConfig) => void;
}

type ModalTab = 'game' | 'portfolio';

export function ServiceCard({
  planet,
  isNewlyDiscovered,
  supabaseItems = [],
  onReturn,
  onSelectPlanet,
  onOpenOrder,
}: ServiceCardProps) {
  const [activeTab, setActiveTab] = useState<ModalTab>(planet.isHub ? 'portfolio' : 'game');

  useEffect(() => {
    setActiveTab(planet.isHub ? 'portfolio' : 'game');
  }, [planet.id, planet.isHub]);

  const currentIndex = ALL_CELESTIAL_BODIES.findIndex((p) => p.id === planet.id);
  const prevPlanet =
    ALL_CELESTIAL_BODIES[
      (currentIndex - 1 + ALL_CELESTIAL_BODIES.length) % ALL_CELESTIAL_BODIES.length
    ];
  const nextPlanet = ALL_CELESTIAL_BODIES[(currentIndex + 1) % ALL_CELESTIAL_BODIES.length];

  const renderMiniGame = () => {
    switch (planet.id) {
      case 'coloring':
        return <ColoringMiniGame />;
      case 'stories':
        return <StoryMiniGame />;
      case 'cinema':
        return <CinemaMiniGame />;
      case 'business':
        return <BusinessMiniGame />;
      case 'events':
        return <EventsMiniGame />;
      default:
        return (
          <div className="space-y-2.5">
            <p className="text-xs text-slate-300 leading-relaxed">
              اختر أحد الكواكب الخمسة لتجربة لعبته التفاعلية واكتشاف أعماله، وافتح كبسولة الهدية
              عند زيارة 3 كواكب:
            </p>
            <div className="grid grid-cols-2 gap-2">
              {SERVICE_PLANETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onSelectPlanet(p)}
                  className="flex items-center gap-2 p-2.5 rounded-xl bg-white/6 hover:bg-white/12 border border-white/10 text-right cursor-pointer transition-colors"
                >
                  <span
                    className="w-3 h-3 rounded-full shrink-0"
                    style={{ backgroundColor: p.primaryColor }}
                  />
                  <span className="text-xs font-display font-bold text-white truncate">
                    {p.name}
                  </span>
                </button>
              ))}
            </div>
          </div>
        );
    }
  };

  return (
    <motion.aside
      key={planet.id}
      initial={{ opacity: 0, y: 26, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 20, scale: 0.96 }}
      transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
      aria-label={planet.name}
      className="fixed z-20 bottom-3 inset-x-3 md:inset-x-auto md:bottom-auto md:right-6 lg:right-10 md:top-1/2 md:-translate-y-1/2 md:w-[420px] lg:w-[450px] max-h-[60vh] md:max-h-[82vh] flex flex-col"
    >
      <div
        className="cosmic-clay-panel cosmic-scroll relative rounded-3xl p-4 sm:p-6 overflow-y-auto"
        style={{
          boxShadow: `inset 0 1px 1px rgba(255,255,255,0.18), inset 0 -4px 12px rgba(7,5,18,0.65), 0 24px 64px rgba(4,3,14,0.82), 0 0 40px ${planet.primaryColor}2E`,
        }}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-16 -right-12 w-48 h-48 rounded-full opacity-25"
          style={{
            background: `radial-gradient(circle, ${planet.highlightColor} 0%, transparent 72%)`,
          }}
        />

        <div className="relative z-10">
          {/* Unboxed Kicker Metadata */}
          <div className="flex items-center justify-between gap-2 text-xs text-slate-300 mb-1.5">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className="inline-block w-2.5 h-2.5 rounded-full shrink-0"
                style={{
                  background: `radial-gradient(circle at 30% 30%, ${planet.highlightColor}, ${planet.primaryColor})`,
                }}
              />
              <span className="truncate font-medium" style={{ color: planet.highlightColor }}>
                {planet.isHub ? 'قلب المجرة' : planet.name}
              </span>
              <span aria-hidden="true" className="text-slate-500">
                ·
              </span>
              <span className="text-slate-400 truncate">{planet.tagline}</span>
            </div>

            {!planet.isHub && (
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-300 shrink-0">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-300" />
                <span>{isNewlyDiscovered ? 'نجمة جديدة!' : 'تم الاستكشاف'}</span>
              </span>
            )}
          </div>

          {/* Title & Service */}
          <h2 className="font-display text-xl sm:text-2xl font-extrabold text-white leading-snug">
            {planet.name}
          </h2>
          <p
            className="text-xs sm:text-sm font-semibold mt-0.5 mb-3"
            style={{ color: planet.rimColor }}
          >
            {planet.service}
          </p>

          {/* Interactive Tabs: جرّب اللعبة | أعمالي */}
          <div
            role="tablist"
            aria-label="أقسام الكوكب"
            className="grid grid-cols-2 gap-1.5 p-1 rounded-2xl bg-white/6 border border-white/10 mb-4"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'game'}
              onClick={() => setActiveTab('game')}
              className={`inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-xl font-display font-bold text-xs sm:text-sm cursor-pointer transition-all ${
                activeTab === 'game'
                  ? 'bg-violet-600/80 text-white shadow-sm'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Gamepad2 className="w-4 h-4 text-amber-300" />
              <span>جرّب اللعبة</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'portfolio'}
              onClick={() => setActiveTab('portfolio')}
              className={`inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3 py-1.5 rounded-xl font-display font-bold text-xs sm:text-sm cursor-pointer transition-all ${
                activeTab === 'portfolio'
                  ? 'bg-violet-600/80 text-white shadow-sm'
                  : 'text-slate-300 hover:text-white'
              }`}
            >
              <Briefcase className="w-4 h-4 text-amber-300" />
              <span>أعمالي</span>
            </button>
          </div>

          {/* Active Tab Content */}
          <div className="mb-4">
            {activeTab === 'game' ? (
              renderMiniGame()
            ) : (
              <PortfolioShowcase planet={planet} supabaseItems={supabaseItems} />
            )}
          </div>

          {/* Deliverables unboxed metadata */}
          <div className="text-[11px] text-slate-400 mb-4 border-t border-white/10 pt-3">
            {planet.deliverables}
          </div>

          {/* Primary & Secondary Actions */}
          <div className="flex flex-col sm:flex-row items-stretch gap-2.5">
            <button
              type="button"
              onClick={() => onOpenOrder(planet)}
              className="cosmic-cta-glow flex-1 inline-flex items-center justify-center gap-2 min-h-[44px] px-5 py-2.5 rounded-xl font-display font-bold text-sm text-white cursor-pointer transition-transform duration-200 hover:-translate-y-0.5 active:translate-y-0 focus-visible:outline-2 focus-visible:outline-amber-300 whitespace-nowrap shrink-0"
            >
              <MessageCircle className="w-4 h-4" />
              <span>اطلب هذه الخدمة عبر واتساب</span>
            </button>

            <button
              type="button"
              onClick={onReturn}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-2.5 rounded-xl bg-white/8 hover:bg-white/14 border border-white/15 text-sm font-semibold text-slate-100 cursor-pointer transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-amber-300 whitespace-nowrap shrink-0"
            >
              <ArrowRight className="w-4 h-4" />
              <span>العودة للمجرة</span>
            </button>
          </div>

          {planet.isHub && (
            <div className="mt-3">
              <SocialActions variant="inline" />
            </div>
          )}

          {/* Seamless Planet-to-Planet Navigation */}
          <div className="mt-3.5 pt-3 border-t border-white/10 flex items-center justify-between text-xs text-slate-300">
            <button
              type="button"
              onClick={() => onSelectPlanet(prevPlanet)}
              className="inline-flex items-center gap-1 py-1.5 px-2 rounded-lg hover:bg-white/8 transition-colors cursor-pointer whitespace-nowrap"
            >
              <ChevronRight className="w-4 h-4 text-violet-300" />
              <span>{prevPlanet.name}</span>
            </button>
            <button
              type="button"
              onClick={() => onSelectPlanet(nextPlanet)}
              className="inline-flex items-center gap-1 py-1.5 px-2 rounded-lg hover:bg-white/8 transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>{nextPlanet.name}</span>
              <ChevronLeft className="w-4 h-4 text-violet-300" />
            </button>
          </div>
        </div>
      </div>
    </motion.aside>
  );
}
