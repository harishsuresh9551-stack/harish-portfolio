import { Component, type ReactNode, Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import { ArrowDownLeft, Play, RotateCcw, SkipForward } from 'lucide-react';
import { PROFILE } from '../data/profile';
import { assetUrl } from '../utils/assets';

const HeroStage3D = lazy(() =>
  import('../three/HeroStage3D').then((mod) => ({ default: mod.HeroStage3D })),
);

function detectWebGL(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl')),
    );
  } catch {
    return false;
  }
}

class WebGLErrorBoundary extends Component<
  { fallback: ReactNode; children: ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}

interface HeroSectionProps {
  introSettled: boolean;
  onIntroSettled: () => void;
  reducedMotion: boolean;
  recruiterMode: boolean;
}

const STAGE_LABELS: Record<number, string> = {
  1: 'AWAKENING',
  2: 'IDENTITY',
  3: '2.5D MOSAIC',
  4: 'PORTFOLIO',
  5: 'READY',
};

export function HeroSection({
  introSettled,
  onIntroSettled,
  reducedMotion,
  recruiterMode,
}: HeroSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [webglSupported] = useState(() => detectWebGL());
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 768 : false,
  );
  const [isVisible, setIsVisible] = useState(true);

  const instantSettle = !webglSupported || reducedMotion || recruiterMode || introSettled;
  const [assetsReady, setAssetsReady] = useState(instantSettle);
  const [stage, setStage] = useState(instantSettle ? 5 : 1);
  const [skipSignal, setSkipSignal] = useState(0);
  const [replaySignal, setReplaySignal] = useState(0);
  const [playIntro] = useState(() => !instantSettle);
  const [activePlay, setActivePlay] = useState(playIntro);
  const [isReplaying, setIsReplaying] = useState(false);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;
    let intersecting = true;

    const updateVisibility = () => {
      setIsVisible(intersecting && document.visibilityState === 'visible');
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        intersecting = entry.isIntersecting;
        updateVisibility();
      },
      { threshold: 0.05 },
    );
    observer.observe(el);
    document.addEventListener('visibilitychange', updateVisibility);

    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', updateVisibility);
    };
  }, []);

  const handleIntroDone = useCallback(() => {
    setIsReplaying(false);
    setStage(5);
    onIntroSettled();
  }, [onIntroSettled]);

  const handleSkip = useCallback(() => {
    setSkipSignal((s) => s + 1);
    setIsReplaying(false);
    setStage(5);
    onIntroSettled();
  }, [onIntroSettled]);

  const handleReplay = useCallback(() => {
    if (reducedMotion || recruiterMode) return;
    setActivePlay(true);
    setIsReplaying(true);
    setStage(1);
    setReplaySignal((s) => s + 1);
  }, [reducedMotion, recruiterMode]);

  useEffect(() => {
    if (introSettled && !isReplaying) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleSkip();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [introSettled, isReplaying, handleSkip]);

  useEffect(() => {
    if ((!webglSupported || reducedMotion || recruiterMode) && !introSettled) {
      onIntroSettled();
    }
  }, [webglSupported, reducedMotion, recruiterMode, introSettled, onIntroSettled]);

  const StaticHeroFallback = (
    <div className="relative flex h-full w-full items-end justify-center overflow-hidden bg-[#040406]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background: 'radial-gradient(circle, rgba(38,38,44,0.8) 0%, #040406 78%)',
        }}
      />
      <img
        src={assetUrl('assets/portraits/harish-portrait.webp')}
        alt="Portrait of Harish Sai Krishnan S in a black suit, white shirt, and tie"
        className="relative z-10 h-[58vh] w-auto object-contain object-bottom md:h-[84vh]"
        style={{
          maskImage: 'linear-gradient(to bottom, black 82%, transparent 100%)',
          WebkitMaskImage: 'linear-gradient(to bottom, black 82%, transparent 100%)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-[21%] z-20 flex justify-center px-4 select-none md:top-auto md:bottom-[15vh]"
      >
        <span className="font-display text-metallic text-[9.2vw] leading-none font-black tracking-[-0.04em] opacity-95 md:text-[10.5vw]">
          PORTFOLIO
        </span>
      </div>
    </div>
  );

  const showHud =
    (!isReplaying && introSettled) ||
    (!isReplaying && stage >= 5) ||
    reducedMotion ||
    recruiterMode ||
    !webglSupported;

  return (
    <section
      id="home"
      ref={sectionRef}
      aria-label="Hero introduction"
      className="relative flex h-[100svh] min-h-[600px] w-full flex-col justify-between overflow-hidden bg-[#040406]"
    >
      {/* Interactive 2.5D Depth Portrait + 11,500-Tile Mosaic + 3D Chrome Stage */}
      <div className="absolute inset-0 z-0">
        {webglSupported && !recruiterMode ? (
          <WebGLErrorBoundary fallback={StaticHeroFallback}>
            <Suspense fallback={StaticHeroFallback}>
              <HeroStage3D
                playIntro={activePlay}
                settled={introSettled && !isReplaying}
                skipSignal={skipSignal}
                replaySignal={replaySignal}
                isVisible={isVisible}
                reducedMotion={reducedMotion}
                isMobile={isMobile}
                onAssetsReady={() => setAssetsReady(true)}
                onStageChange={setStage}
                onIntroComplete={handleIntroDone}
              />
            </Suspense>
          </WebGLErrorBoundary>
        ) : (
          StaticHeroFallback
        )}
      </div>

      {/* Subtle bottom dark studio gradient */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 bg-gradient-to-t from-[#040406] via-[#040406]/35 via-18% to-transparent"
      />

      {!assetsReady && webglSupported && !reducedMotion && !recruiterMode && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none absolute top-6 left-1/2 z-30 -translate-x-1/2 font-mono text-[10px] tracking-[0.28em] text-[#a8adb5] uppercase"
        >
          Loading studio scene…
        </div>
      )}

      {/* Immediate Skip Intro Control during Stages 1–4 */}
      {!showHud && (
        <div className="pointer-events-auto absolute inset-x-0 bottom-8 z-50 flex w-full items-center justify-between px-6 sm:px-12">
          <div className="flex items-center gap-2.5 font-mono text-[10px] tracking-[0.24em] text-[#a8adb5]">
            <span className="inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
            <span>0{stage} / 05 · {STAGE_LABELS[stage] ?? 'CHOREOGRAPHY'}</span>
          </div>

          <button
            type="button"
            onClick={handleSkip}
            className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-[#0a0a0c]/85 px-4 py-2 font-mono text-[11px] tracking-wider text-white backdrop-blur-md transition hover:border-white hover:bg-white hover:text-black"
          >
            <span>SKIP INTRO</span>
            <SkipForward className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Top spacer on mobile so HUD aligns below PORTFOLIO (top ~28-36%), bottom on desktop */}
      <div
        aria-hidden="true"
        className="pointer-events-none h-[30%] md:h-0"
      />

      {/* Reference-Matched Minimal Hero HUD Strip */}
      <div
        className={`pointer-events-none relative z-20 mx-auto mb-auto flex w-full max-w-[1440px] flex-col items-center gap-3 px-6 text-center transition-all duration-700 md:mt-auto md:mb-0 md:flex-row md:items-end md:justify-between md:px-12 md:pb-8 md:text-left ${
          showHud ? 'visible opacity-100 translate-y-0' : 'invisible opacity-0 translate-y-3'
        }`}
      >
        <div>
          <p className="font-mono text-[10px] tracking-[0.28em] text-[#a8adb5] uppercase sm:text-[11px]">
            {PROFILE.fullName}
          </p>
          <h1 className="mt-1 font-display text-base font-bold tracking-tight text-white sm:text-2xl">
            ENGINEER. DEVELOPER.{' '}
            <span className="font-serif font-normal italic text-[#e5e7eb]">Innovator.</span>
          </h1>
        </div>

        <div className="pointer-events-auto flex items-center gap-2.5">
          {!reducedMotion && webglSupported && !recruiterMode && (
            <button
              type="button"
              onClick={handleReplay}
              aria-label="Replay intro animation"
              title="Replay intro animation"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-[#0a0a0c]/65 text-[#a8adb5] backdrop-blur-md transition hover:border-white hover:text-white"
            >
              {activePlay ? <RotateCcw className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
            </button>
          )}

          <a
            href="#work"
            aria-label="Explore selected work"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-[#0a0a0c]/65 text-white backdrop-blur-md transition hover:border-white hover:bg-white hover:text-black"
          >
            <ArrowDownLeft className="h-4 w-4" />
          </a>

          <a
            href="#contact"
            className="inline-flex items-center rounded-full border border-white/25 bg-[#0a0a0c]/65 px-5 py-2 font-serif text-sm italic text-white backdrop-blur-md transition hover:border-white hover:bg-white hover:text-black"
          >
            Contact
          </a>
        </div>
      </div>
    </section>
  );
}
