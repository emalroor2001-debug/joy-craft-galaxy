import { RotateCcw } from 'lucide-react';
import { AnimatePresence } from 'motion/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import { spaceAudio } from './audio/spaceAudio';
import { AdminPage } from './components/AdminPage';
import { ConfettiBurst } from './components/ConfettiBurst';
import { QuickDrawer } from './components/QuickDrawer';
import { RewardCapsuleModal } from './components/RewardCapsuleModal';
import { ServiceCard } from './components/ServiceCard';
import { SocialActions } from './components/SocialActions';
import { StartOverlay } from './components/StartOverlay';
import { TopHud } from './components/TopHud';
import { WelcomeSpeechBubble } from './components/WelcomeSpeechBubble';
import { WhatsAppOrderModal } from './components/WhatsAppOrderModal';
import {
  ALL_CELESTIAL_BODIES,
  REWARD_THRESHOLD,
  SERVICE_PLANETS,
  type PlanetConfig,
} from './data/planets';
import { fetchPortfolioItems, type SupabasePortfolioItem } from './lib/supabase';
import { GalaxyEngine, type ProjectedLabel } from './three/GalaxyEngine';

const STORAGE_KEY = 'joycraft_visited_planets_v1';
const REWARD_SEEN_KEY = 'joycraft_reward_seen_v1';

function checkIsAdminHash(): boolean {
  if (typeof window === 'undefined') return false;
  return window.location.hash.replace(/\/+$/, '') === '#/admin';
}

function loadVisitedPlanets(): string[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const validIds = new Set(SERVICE_PLANETS.map((p) => p.id));
    return parsed.filter((id): id is string => typeof id === 'string' && validIds.has(id));
  } catch {
    return [];
  }
}

function loadRewardSeen(): boolean {
  try {
    return localStorage.getItem(REWARD_SEEN_KEY) === 'true';
  } catch {
    return false;
  }
}

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<GalaxyEngine | null>(null);
  const labelRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const mascotBubbleRef = useRef<HTMLDivElement | null>(null);

  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(checkIsAdminHash);
  const [supabaseItems, setSupabaseItems] = useState<SupabasePortfolioItem[]>([]);
  const [hasStarted, setHasStarted] = useState(false);
  const [showWelcomeBubble, setShowWelcomeBubble] = useState(false);
  const [selectedPlanet, setSelectedPlanet] = useState<PlanetConfig | null>(null);
  const [isNewlyDiscovered, setIsNewlyDiscovered] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [hoveredPlanetId, setHoveredPlanetId] = useState<string | null>(null);
  const [contextLost, setContextLost] = useState(false);
  const [visitedIds, setVisitedIds] = useState<string[]>(loadVisitedPlanets);
  const [isMuted, setIsMuted] = useState(false);

  const [showConfetti, setShowConfetti] = useState(false);
  const [rewardModalOpen, setRewardModalOpen] = useState(false);
  const [orderPlanet, setOrderPlanet] = useState<PlanetConfig | null>(null);

  const visitedIdsRef = useRef(visitedIds);
  visitedIdsRef.current = visitedIds;

  const hasStartedRef = useRef(hasStarted);
  hasStartedRef.current = hasStarted;

  const showWelcomeRef = useRef(showWelcomeBubble);
  showWelcomeRef.current = showWelcomeBubble;

  const rewardSeenRef = useRef<boolean>(loadRewardSeen());

  const exploredCount = SERVICE_PLANETS.filter((p) => visitedIds.includes(p.id)).length;
  const hasDiscount = exploredCount >= REWARD_THRESHOLD;

  const markPlanetVisited = useCallback((planet: PlanetConfig) => {
    if (planet.isHub) {
      setIsNewlyDiscovered(false);
      return;
    }
    const alreadyVisited = visitedIdsRef.current.includes(planet.id);
    setIsNewlyDiscovered(!alreadyVisited);
    if (!alreadyVisited) {
      const next = [...visitedIdsRef.current, planet.id];
      setVisitedIds(next);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota issues
      }

      if (next.length >= REWARD_THRESHOLD && !rewardSeenRef.current) {
        rewardSeenRef.current = true;
        try {
          localStorage.setItem(REWARD_SEEN_KEY, 'true');
        } catch {
          // Ignore storage quota issues
        }
        spaceAudio.playRewardFanfare();
        setShowConfetti(true);
        window.setTimeout(() => {
          setRewardModalOpen(true);
        }, 420);
      } else {
        spaceAudio.playStarUnlock();
      }
    }
  }, []);

  const handleStartJourney = useCallback(() => {
    spaceAudio.unlockAndStartAmbient();
    spaceAudio.playClickChime();
    setHasStarted(true);
    setShowWelcomeBubble(true);
  }, []);

  const handleToggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      spaceAudio.setMuted(next);
      if (!next) {
        spaceAudio.unlockAndStartAmbient();
        spaceAudio.playClickChime();
      }
      return next;
    });
  }, []);

  const handleSelectPlanetFromScene = useCallback(
    (planet: PlanetConfig) => {
      spaceAudio.unlockAndStartAmbient();
      spaceAudio.playWhoosh();
      if (!hasStartedRef.current) {
        setHasStarted(true);
      }
      setShowWelcomeBubble(false);
      setSelectedPlanet(planet);
      markPlanetVisited(planet);
    },
    [markPlanetVisited],
  );

  const handleSelectPlanetFromUI = useCallback(
    (planet: PlanetConfig) => {
      spaceAudio.unlockAndStartAmbient();
      spaceAudio.playWhoosh();
      setHasStarted(true);
      setShowWelcomeBubble(false);
      setSelectedPlanet(planet);
      markPlanetVisited(planet);
      engineRef.current?.focusPlanet(planet.id);
    },
    [markPlanetVisited],
  );

  const handleReturnToGalaxy = useCallback(() => {
    spaceAudio.playWhoosh();
    setSelectedPlanet(null);
    setIsNewlyDiscovered(false);
    engineRef.current?.returnToGalaxy();
  }, []);

  const handleResetView = useCallback(() => {
    spaceAudio.playClickChime();
    setSelectedPlanet(null);
    setIsNewlyDiscovered(false);
    engineRef.current?.resetOverviewCamera();
  }, []);

  const handleHoverPlanet = useCallback((planetId: string | null) => {
    setHoveredPlanetId(planetId);
    if (planetId && hasStartedRef.current) {
      spaceAudio.playHoverChime();
    }
  }, []);

  const handleLabelsUpdate = useCallback((labels: Record<string, ProjectedLabel>) => {
    const showLabels = hasStartedRef.current;
    for (const body of ALL_CELESTIAL_BODIES) {
      const el = labelRefs.current[body.id];
      if (!el) continue;
      const proj = labels[body.id];
      if (!proj || !proj.visible || !showLabels) {
        el.style.opacity = '0';
        el.style.pointerEvents = 'none';
      } else {
        el.style.transform = `translate3d(${proj.x.toFixed(1)}px, ${proj.y.toFixed(1)}px, 0) translate(-50%, -100%)`;
        el.style.opacity = '1';
        el.style.pointerEvents = 'auto';
      }
    }
  }, []);

  const handleMascotScreenUpdate = useCallback((x: number, y: number, visible: boolean) => {
    const el = mascotBubbleRef.current;
    if (!el) return;
    if (!visible || !showWelcomeRef.current || !hasStartedRef.current) {
      el.style.opacity = '0';
      el.style.pointerEvents = 'none';
      return;
    }

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const bubbleW = vw < 640 ? 270 : 310;
    const clampedX = Math.max(bubbleW / 2 + 12, Math.min(vw - bubbleW / 2 - 12, x));
    const clampedY = Math.max(185, Math.min(vh - 135, y));

    el.style.transform = `translate3d(${clampedX.toFixed(1)}px, ${clampedY.toFixed(1)}px, 0) translate(-50%, -100%)`;
    el.style.opacity = '1';
    el.style.pointerEvents = 'auto';
  }, []);

  useEffect(() => {
    const syncHash = () => {
      setIsAdminRoute(checkIsAdminHash());
    };
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, []);

  useEffect(() => {
    const robotsMeta = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    const originalTitle = document.title;
    const originalRobots = robotsMeta?.content;
    if (isAdminRoute) {
      document.title = 'لوحة الإدارة متوقفة مؤقتًا | Joy Craft';
      robotsMeta?.setAttribute('content', 'noindex,nofollow');
    } else {
      document.title = 'Joy Craft Galaxy | مجرة جوي كرافت للإبداع';
      robotsMeta?.setAttribute('content', 'index,follow,max-image-preview:large');
    }
    return () => {
      document.title = originalTitle;
      if (robotsMeta && originalRobots) robotsMeta.setAttribute('content', originalRobots);
    };
  }, [isAdminRoute]);

  useEffect(() => {
    let active = true;
    fetchPortfolioItems()
      .then((items) => {
        if (active) {
          setSupabaseItems(items);
        }
      })
      .catch(() => {
        // Keep built-in portfolio items visible if Supabase is unreachable
      });
    return () => {
      active = false;
    };
  }, []);

  const navigateToAdmin = useCallback(() => {
    spaceAudio.playClickChime();
    window.location.hash = '#/admin';
    setIsAdminRoute(true);
  }, []);

  const navigateBackToGalaxy = useCallback(() => {
    spaceAudio.playClickChime();
    if (window.location.hash) {
      window.history.replaceState(
        null,
        '',
        window.location.pathname + window.location.search
      );
    }
    setIsAdminRoute(false);
  }, []);

  useEffect(() => {
    if (isAdminRoute) return;
    const container = canvasMountRef.current;
    if (!container) return;

    const engine = new GalaxyEngine(container, {
      onSelectPlanet: handleSelectPlanetFromScene,
      onHoverPlanet: handleHoverPlanet,
      onLabelsUpdate: handleLabelsUpdate,
      onMascotScreenUpdate: handleMascotScreenUpdate,
      onContextLostChange: setContextLost,
    });

    engineRef.current = engine;
    return () => {
      engine.dispose();
      engineRef.current = null;
      spaceAudio.dispose();
    };
  }, [
    isAdminRoute,
    handleHoverPlanet,
    handleLabelsUpdate,
    handleMascotScreenUpdate,
    handleSelectPlanetFromScene,
  ]);

  if (isAdminRoute) {
    return (
      <AdminPage
        onBackToGalaxy={navigateBackToGalaxy}
      />
    );
  }

  return (
    <main className="relative w-full h-full overflow-hidden bg-[#0A0818] select-none">
      {/* Dedicated WebGL Mount Container */}
      <div
        ref={canvasMountRef}
        className="absolute inset-0 z-0"
        aria-label="مشهد مجرة Joy Craft التفاعلي ثلاثي الأبعاد"
      />

      {/* Soft Radial Vignette / Dim Scrim when zoomed into a planet */}
      <div
        aria-hidden="true"
        className={`pointer-events-none fixed inset-0 z-10 transition-opacity duration-500 ${
          selectedPlanet ? 'opacity-100' : 'opacity-0'
        }`}
        style={{
          background:
            'radial-gradient(circle at 38% 50%, rgba(10,8,24,0.08) 0%, rgba(10,8,24,0.52) 100%)',
        }}
      />

      {/* WebGL Context Lost Graceful Fallback */}
      {contextLost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-[#0A0818]/95 text-center">
          <div className="cosmic-clay-panel max-w-md rounded-3xl p-8">
            <h2 className="font-display text-xl font-bold text-white mb-2">
              تعذّر عرض المشهد ثلاثي الأبعاد مؤقتاً
            </h2>
            <p className="text-sm text-slate-300 mb-5">
              يمكنك استعراض جميع خدمات استوديو جوي كرافت من القائمة السريعة في أي وقت.
            </p>
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              className="cosmic-cta-glow px-6 py-2.5 rounded-xl font-display font-bold text-sm text-white"
            >
              فتح القائمة السريعة
            </button>
          </div>
        </div>
      )}

      {/* Projected 3D-to-2D Interactive Planet Labels (Overview Mode) */}
      <div className="fixed inset-0 z-10 pointer-events-none overflow-hidden">
        {ALL_CELESTIAL_BODIES.map((body) => {
          const isVisited = visitedIds.includes(body.id);
          const isHovered = hoveredPlanetId === body.id;
          return (
            <button
              key={body.id}
              ref={(node) => {
                labelRefs.current[body.id] = node;
              }}
              type="button"
              onClick={() => handleSelectPlanetFromUI(body)}
              style={{ opacity: 0, pointerEvents: 'none' }}
              className={`fixed top-0 left-0 px-2.5 py-1 rounded-xl border text-[11px] sm:text-xs font-display font-bold transition-[background-color,border-color] duration-200 cursor-pointer whitespace-nowrap ${
                isHovered
                  ? 'bg-[#1D1642]/95 border-amber-300/65 text-white'
                  : 'bg-[#120E2C]/85 border-violet-300/25 text-slate-100 hover:border-violet-300/60'
              }`}
            >
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="w-2 h-2 rounded-full shrink-0"
                  style={{ backgroundColor: body.highlightColor }}
                />
                <span>{body.name}</span>
                {!body.isHub && isVisited && (
                  <span className="text-amber-300 text-[11px]" aria-label="تم الاستكشاف">
                    ★
                  </span>
                )}
              </span>
            </button>
          );
        })}

        {/* Astronaut Cat Welcome Speech Bubble Tracked to Mascot Position */}
        <div
          ref={mascotBubbleRef}
          style={{ opacity: 0, pointerEvents: 'none' }}
          className="fixed top-0 left-0 z-20"
        >
          <AnimatePresence>
            {hasStarted && showWelcomeBubble && !selectedPlanet && (
              <WelcomeSpeechBubble
                onClose={() => {
                  spaceAudio.playClickChime();
                  setShowWelcomeBubble(false);
                }}
              />
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Top Game HUD */}
      {hasStarted && (
        <TopHud
          visitedIds={visitedIds}
          isMuted={isMuted}
          onToggleMute={handleToggleMute}
          onOpenDrawer={() => {
            spaceAudio.playClickChime();
            setDrawerOpen(true);
          }}
          onResetView={handleResetView}
          onOpenReward={() => {
            spaceAudio.playClickChime();
            setRewardModalOpen(true);
          }}
          isFocused={Boolean(selectedPlanet)}
        />
      )}

      {/* Floating Social Action Buttons (Bottom Corner above Hint Bar) */}
      {hasStarted && !selectedPlanet && (
        <div className="fixed bottom-16 left-3 sm:left-6 z-10 pointer-events-auto">
          <SocialActions variant="floating" />
        </div>
      )}

      {/* Bottom Interaction Hint (Overview Mode Only) */}
      {hasStarted && !selectedPlanet && (
        <div className="fixed bottom-4 inset-x-0 z-10 flex items-center justify-center px-4 pointer-events-none">
          <div className="cosmic-hud-surface inline-flex items-center gap-3 px-4 py-2 rounded-2xl text-[11px] sm:text-xs text-slate-300 pointer-events-auto">
            <span className="truncate">
              {hasDiscount
                ? 'استكشف جميع الكواكب · كود الخصم JOY10 مفعّل!'
                : `انقر على أي كوكب · استكشف ${REWARD_THRESHOLD} كواكب لفتح كبسولة الهدية`}
            </span>
            <button
              type="button"
              onClick={handleResetView}
              aria-label="إعادة ضبط المنظور"
              className="inline-flex items-center gap-1 text-violet-300 hover:text-amber-300 transition-colors cursor-pointer shrink-0 font-medium"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">إعادة ضبط</span>
            </button>
          </div>
        </div>
      )}

      {/* Start Screen Overlay */}
      <AnimatePresence>
        {!hasStarted && (
          <StartOverlay
            onStart={handleStartJourney}
            exploredCount={exploredCount}
          />
        )}
      </AnimatePresence>

      {/* Focused Planet Service Card with Mini-Game & Portfolio Tabs */}
      <AnimatePresence>
        {selectedPlanet && (
          <ServiceCard
            planet={selectedPlanet}
            isNewlyDiscovered={isNewlyDiscovered}
            supabaseItems={supabaseItems}
            onReturn={handleReturnToGalaxy}
            onSelectPlanet={handleSelectPlanetFromUI}
            onOpenOrder={(planet) => {
              spaceAudio.playClickChime();
              setOrderPlanet(planet);
            }}
          />
        )}
      </AnimatePresence>

      {/* Quick Service Drawer */}
      <AnimatePresence>
        {drawerOpen && (
          <QuickDrawer
            visitedIds={visitedIds}
            activePlanetId={selectedPlanet?.id ?? null}
            onSelectPlanet={handleSelectPlanetFromUI}
            onOpenOrder={(planet) => {
              spaceAudio.playClickChime();
              setOrderPlanet(planet);
            }}
            onOpenAdmin={navigateToAdmin}
            onClose={() => setDrawerOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* 3-Star Celebratory Confetti Burst */}
      <ConfettiBurst
        active={showConfetti}
        onComplete={() => setShowConfetti(false)}
      />

      {/* 3-Star Reward Capsule Modal */}
      <AnimatePresence>
        {rewardModalOpen && (
          <RewardCapsuleModal onClose={() => setRewardModalOpen(false)} />
        )}
      </AnimatePresence>

      {/* WhatsApp Order Modal */}
      <AnimatePresence>
        {orderPlanet && (
          <WhatsAppOrderModal
            planet={orderPlanet}
            exploredCount={exploredCount}
            hasDiscount={hasDiscount}
            onClose={() => setOrderPlanet(null)}
          />
        )}
      </AnimatePresence>
    </main>
  );
}
