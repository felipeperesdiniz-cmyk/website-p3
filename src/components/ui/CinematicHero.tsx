import { useRef, ReactNode } from 'react';
import { Link } from 'react-router-dom';
import {
  motion, useScroll, useTransform, useSpring, MotionValue,
} from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import PXLogoMark from './PXLogoMark';

// ─── LOCAL MAGNETIC AREA ─────────────────────────────────────────────────────
function MagneticArea({ children }: { children: ReactNode }) {
  const x = useSpring(0, { stiffness: 300, damping: 20 });
  const y = useSpring(0, { stiffness: 300, damping: 20 });
  const onMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    x.set((e.clientX - r.left - r.width / 2) * 0.38);
    y.set((e.clientY - r.top - r.height / 2) * 0.38);
  };
  const onLeave = () => { x.set(0); y.set(0); };
  return (
    <div onMouseMove={onMove} onMouseLeave={onLeave} style={{ display: 'inline-block' }}>
      <motion.div style={{ x, y }}>{children}</motion.div>
    </div>
  );
}

// ─── HUD CORNER BRACKET ───────────────────────────────────────────────────────
type BPos = 'tl' | 'tr' | 'bl' | 'br';
function CornerBracket({ pos, size = 12, color = 'rgba(0,229,160,0.45)' }: { pos: BPos; size?: number; color?: string }) {
  const base: React.CSSProperties = {
    position: 'absolute',
    width: size,
    height: size,
    borderColor: color,
    borderStyle: 'solid',
    borderWidth: 0,
  };
  if (pos === 'tl') { base.top = 6; base.left = 6; base.borderTopWidth = 1.5; base.borderLeftWidth = 1.5; }
  if (pos === 'tr') { base.top = 6; base.right = 6; base.borderTopWidth = 1.5; base.borderRightWidth = 1.5; }
  if (pos === 'bl') { base.bottom = 6; base.left = 6; base.borderBottomWidth = 1.5; base.borderLeftWidth = 1.5; }
  if (pos === 'br') { base.bottom = 6; base.right = 6; base.borderBottomWidth = 1.5; base.borderRightWidth = 1.5; }
  return <div style={base} />;
}

// ─── PX LOGO CENTERPIECE ──────────────────────────────────────────────────────
function PXLogo() {
  return (
    <div className="relative flex items-center justify-center">
      {/* Outer breathing glow */}
      <motion.div
        className="absolute pointer-events-none"
        animate={{ opacity: [0.18, 0.42, 0.18], scale: [1, 1.1, 1] }}
        transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
        style={{
          inset: '-48px',
          borderRadius: '50%',
          background: 'radial-gradient(circle, rgba(0,229,160,0.22) 0%, rgba(123,92,250,0.1) 45%, transparent 75%)',
          filter: 'blur(22px)',
        }}
      />

      {/* Glass box */}
      <div
        className="relative w-28 h-28 sm:w-32 sm:h-32 rounded-[26px] flex items-center justify-center overflow-hidden"
        style={{
          background: 'linear-gradient(135deg, rgba(0,229,160,0.08) 0%, rgba(123,92,250,0.08) 100%)',
          border: '1px solid rgba(0,229,160,0.18)',
          boxShadow: '0 0 60px rgba(0,229,160,0.12), 0 0 20px rgba(123,92,250,0.07), inset 0 1px 0 rgba(255,255,255,0.06)',
        }}
      >
        {/* Shimmer sweep across box */}
        <motion.div
          style={{
            position: 'absolute',
            top: '-100%',
            width: '55%',
            height: '300%',
            background: 'linear-gradient(105deg, transparent 30%, rgba(255,255,255,0.065) 50%, transparent 70%)',
          }}
          animate={{ left: ['-70%', '170%'] }}
          transition={{ duration: 3.6, repeat: Infinity, repeatDelay: 3.2, ease: 'easeInOut' }}
        />
        {/* HUD corners */}
        <CornerBracket pos="tl" />
        <CornerBracket pos="br" />
        {/* PX mark */}
        <div style={{ position: 'relative', zIndex: 2 }}>
          <PXLogoMark size={72} gradientId="px-cin-grad" />
        </div>
      </div>
    </div>
  );
}

// ─── SQUAD PANEL (slides in from left) ───────────────────────────────────────
const SQUAD_DATA = [
  { name: 'M. Johnson', score: 92, color: '#00E5A0' },
  { name: 'S. Reyes',   score: 85, color: '#00E5A0' },
  { name: 'L. Chen',    score: 78, color: '#FFD166' },
  { name: 'A. Torres',  score: 61, color: '#FFD166' },
  { name: 'D. Park',    score: 44, color: '#FF4D6A' },
];

function SquadPanel({ opacity, x }: { opacity: MotionValue<number>; x: MotionValue<number> }) {
  return (
    <motion.div
      style={{ opacity, x, pointerEvents: 'none' }}
      className="absolute left-5 xl:left-14 top-1/2 -translate-y-1/2 hidden lg:block"
    >
      <div
        className="relative w-52 rounded-2xl overflow-hidden"
        style={{
          background: 'rgba(13,13,19,0.90)',
          backdropFilter: 'blur(24px)',
          border: '1px solid rgba(255,255,255,0.07)',
          boxShadow: '0 0 0 1px rgba(0,229,160,0.06), 0 28px 64px rgba(0,0,0,0.7)',
        }}
      >
        <CornerBracket pos="tl" size={10} color="rgba(0,229,160,0.38)" />
        <CornerBracket pos="br" size={10} color="rgba(0,229,160,0.38)" />

        {/* Header */}
        <div className="px-4 py-2.5 border-b border-white/[0.06] flex items-center justify-between">
          <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-content-muted">Squad Readiness</span>
          <motion.div
            className="flex items-center gap-1 text-[7px] font-bold text-primary"
            animate={{ opacity: [1, 0.3, 1] }}
            transition={{ duration: 2.2, repeat: Infinity }}
          >
            <span className="w-1 h-1 rounded-full bg-primary inline-block" />
            LIVE
          </motion.div>
        </div>

        {/* Athlete bars */}
        <div className="px-4 py-3 space-y-2.5">
          {SQUAD_DATA.map((a, i) => (
            <div key={a.name} className="flex items-center gap-2.5">
              <div
                className="w-5 h-5 rounded-full flex items-center justify-center text-[7px] font-bold flex-shrink-0"
                style={{ background: a.color + '1E', color: a.color }}
              >
                {a.name[0]}
              </div>
              <div className="flex-1">
                <div className="flex justify-between mb-0.5">
                  <span className="text-[8px] text-content-secondary">{a.name}</span>
                  <span className="text-[8px] font-bold" style={{ color: a.color }}>{a.score}</span>
                </div>
                <div className="h-[3px] bg-white/[0.05] rounded-full overflow-hidden">
                  <motion.div
                    className="h-full rounded-full"
                    style={{ background: `linear-gradient(to right, ${a.color}CC, ${a.color})` }}
                    initial={{ width: 0 }}
                    animate={{ width: `${a.score}%` }}
                    transition={{ duration: 1.5, delay: 0.25 + i * 0.14, ease: [0.22, 1, 0.36, 1] }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="px-4 py-2 border-t border-white/[0.06] flex justify-between items-center">
          <span className="text-[8px] text-content-muted">Team average</span>
          <span className="text-[10px] font-bold text-primary">72 / 100</span>
        </div>
      </div>
    </motion.div>
  );
}

// ─── ALERTS PANEL (slides in from right) ─────────────────────────────────────
const ALERTS_DATA = [
  { label: 'High ACWR',         sub: 'A. Torres',  color: '#FF4D6A', pulse: true  },
  { label: '3 missed check-ins', sub: 'D. Park',    color: '#FFD166', pulse: false },
  { label: 'Match day · Tue 15:00', sub: 'vs. City FC', color: '#4DA6FF', pulse: false },
];

function AlertsPanel({ opacity, x }: { opacity: MotionValue<number>; x: MotionValue<number> }) {
  return (
    <motion.div
      style={{ opacity, x, pointerEvents: 'none' }}
      className="absolute right-5 xl:right-14 top-1/2 -translate-y-1/2 hidden lg:block"
    >
      <div
        className="relative w-48 rounded-2xl overflow-hidden"
        style={{
          background: 'rgba(13,13,19,0.90)',
          backdropFilter: 'blur(24px)',
          border: '1px solid rgba(255,255,255,0.07)',
          boxShadow: '0 0 0 1px rgba(123,92,250,0.06), 0 28px 64px rgba(0,0,0,0.7)',
        }}
      >
        <CornerBracket pos="tr" size={10} color="rgba(123,92,250,0.38)" />
        <CornerBracket pos="bl" size={10} color="rgba(123,92,250,0.38)" />

        {/* Header */}
        <div className="px-4 py-2.5 border-b border-white/[0.06]">
          <span className="text-[9px] font-bold uppercase tracking-[0.2em] text-content-muted">Live Alerts</span>
        </div>

        {/* Alert rows */}
        <div className="px-4 py-3 space-y-3">
          {ALERTS_DATA.map((a, i) => (
            <motion.div
              key={a.label}
              className="flex items-start gap-2"
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.55 + i * 0.16 }}
            >
              <motion.span
                className="w-1.5 h-1.5 rounded-full flex-shrink-0 mt-[2px]"
                style={{ background: a.color }}
                animate={a.pulse ? { opacity: [1, 0.25, 1], scale: [1, 1.6, 1] } : {}}
                transition={a.pulse ? { duration: 1.8, repeat: Infinity } : {}}
              />
              <div>
                <div className="text-[8px] font-semibold leading-tight" style={{ color: a.color }}>{a.label}</div>
                <div className="text-[7px] text-content-muted mt-0.5">{a.sub}</div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Next match progress */}
        <div className="px-4 py-2.5 border-t border-white/[0.06]">
          <div className="flex justify-between items-center mb-1.5">
            <span className="text-[8px] text-content-muted">Prep progress</span>
            <span
              className="text-[7px] font-bold px-1.5 py-0.5 rounded-full"
              style={{ color: '#4DA6FF', background: 'rgba(77,166,255,0.12)' }}
            >
              MD −2
            </span>
          </div>
          <div className="h-[3px] bg-white/[0.05] rounded-full overflow-hidden">
            <motion.div
              className="h-full rounded-full"
              style={{ background: 'linear-gradient(to right, #7B5CFA, #4DA6FF)' }}
              initial={{ width: '0%' }}
              animate={{ width: '68%' }}
              transition={{ duration: 1.8, delay: 0.9, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>
        </div>
      </div>
    </motion.div>
  );
}

// ─── CINEMATIC HERO ───────────────────────────────────────────────────────────
export function CinematicHero() {
  const containerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end'],
  });

  // Smooth the progress curve for cinematic feel
  const progress = useSpring(scrollYProgress, { stiffness: 85, damping: 22 });

  // ── PX Logo transforms ──────────────────────────────────────────────────────
  // Phase 0: logo scales UP (boot-up feel)
  // Phase 1: logo settles to 1.0
  // Phase 4: logo shrinks to small as dashboard takes over
  const logoScale   = useTransform(progress, [0, 0.07, 0.40, 0.88], [0.72, 1.42, 1.0, 0.46]);
  const logoOpacity = useTransform(progress, [0, 0.04, 0.76, 0.90], [0, 1, 1, 0.12]);
  const logoY       = useTransform(progress, [0, 0.44, 0.90], [0, -44, -92]);

  // ── Boot label (Phase 0 only) ───────────────────────────────────────────────
  const bootOpacity = useTransform(progress, [0, 0.05, 0.17, 0.25], [0, 1, 1, 0]);
  const bootY       = useTransform(progress, [0, 0.06], [8, 0]);

  // ── Tactical grid (fades in during Phase 1, fades out near end) ────────────
  const gridOpacity = useTransform(progress, [0, 0.08, 0.78, 1.0], [0.0, 0.068, 0.038, 0.010]);

  // ── Light sweep (single pass during Phase 1) ───────────────────────────────
  const sweepX      = useTransform(progress, [0.06, 0.38], ['-120%', '320%']);
  const sweepOp     = useTransform(progress, [0.06, 0.13, 0.32, 0.38], [0, 0.65, 0.65, 0]);

  // ── Ambient glow scale ──────────────────────────────────────────────────────
  const glowScale   = useTransform(progress, [0, 0.50], [1, 1.18]);

  // ── Headline (Phase 2) ──────────────────────────────────────────────────────
  const hlOpacity   = useTransform(progress, [0.22, 0.36, 0.78, 0.88], [0, 1, 1, 0]);
  const hlY         = useTransform(progress, [0.22, 0.36], [26, 0]);

  // ── Sub text (Phase 2, slight delay) ───────────────────────────────────────
  const subOpacity  = useTransform(progress, [0.29, 0.41, 0.78, 0.88], [0, 1, 1, 0]);
  const subY        = useTransform(progress, [0.29, 0.41], [18, 0]);

  // ── CTA buttons (Phase 3) ───────────────────────────────────────────────────
  const ctaOpacity  = useTransform(progress, [0.39, 0.51, 0.78, 0.88], [0, 1, 1, 0]);
  const ctaY        = useTransform(progress, [0.39, 0.51], [14, 0]);

  // ── Dashboard panels (Phase 4) ──────────────────────────────────────────────
  const leftX       = useTransform(progress, [0.62, 0.80], [-88, 0]);
  const rightX      = useTransform(progress, [0.62, 0.80], [88, 0]);
  const panelOp     = useTransform(progress, [0.62, 0.77, 0.87, 0.95], [0, 1, 1, 0]);

  // ── Initial scroll cue ──────────────────────────────────────────────────────
  const cueOp       = useTransform(progress, [0, 0.03, 0.11], [1, 1, 0]);

  return (
    <div ref={containerRef} style={{ height: '300vh', position: 'relative' }}>
      {/* Sticky viewport */}
      <div
        style={{ position: 'sticky', top: 0, height: '100vh', overflow: 'hidden' }}
        className="bg-bg flex items-center justify-center"
      >

        {/* ────────────────────────────────────────────────────────────────────
            LAYER 1 — Tactical performance grid
        ──────────────────────────────────────────────────────────────────── */}
        <motion.div
          className="absolute inset-0 pointer-events-none"
          style={{ opacity: gridOpacity }}
        >
          <div
            className="absolute inset-0"
            style={{
              backgroundImage: [
                'linear-gradient(rgba(0,229,160,0.55) 1px, transparent 1px)',
                'linear-gradient(to right, rgba(0,229,160,0.55) 1px, transparent 1px)',
              ].join(', '),
              backgroundSize: '64px 64px',
            }}
          />
          {/* Vignette: grid stays strong near center, fades to bg at edges */}
          <div
            className="absolute inset-0"
            style={{
              background: 'radial-gradient(ellipse 85% 75% at 50% 50%, transparent 20%, #0A0A0F 100%)',
            }}
          />
        </motion.div>

        {/* ────────────────────────────────────────────────────────────────────
            LAYER 2 — Stadium ambient glow (breathing)
        ──────────────────────────────────────────────────────────────────── */}
        <motion.div
          className="absolute inset-0 pointer-events-none"
          style={{ scale: glowScale, transformOrigin: 'center' }}
          animate={{ opacity: [0.10, 0.21, 0.10] }}
          transition={{ duration: 5.5, repeat: Infinity, ease: 'easeInOut' }}
        >
          <div
            className="absolute inset-0"
            style={{
              background: 'radial-gradient(ellipse 65% 55% at 50% 52%, rgba(0,229,160,0.13) 0%, rgba(123,92,250,0.06) 55%, transparent 100%)',
            }}
          />
        </motion.div>

        {/* ────────────────────────────────────────────────────────────────────
            LAYER 3 — Cinematic light sweep (Phase 1, fires once)
        ──────────────────────────────────────────────────────────────────── */}
        <motion.div
          className="absolute inset-0 pointer-events-none"
          style={{ opacity: sweepOp, overflow: 'hidden' }}
        >
          <motion.div
            style={{
              position: 'absolute',
              top: 0,
              bottom: 0,
              left: 0,
              width: '38%',
              x: sweepX,
              background: 'linear-gradient(105deg, transparent 15%, rgba(0,229,160,0.028) 35%, rgba(77,166,255,0.052) 50%, rgba(0,229,160,0.028) 65%, transparent 85%)',
              filter: 'blur(6px)',
            }}
          />
        </motion.div>

        {/* ────────────────────────────────────────────────────────────────────
            LAYER 4 — Dashboard panels (Phase 4)
        ──────────────────────────────────────────────────────────────────── */}
        <SquadPanel  opacity={panelOp} x={leftX}  />
        <AlertsPanel opacity={panelOp} x={rightX} />

        {/* ────────────────────────────────────────────────────────────────────
            LAYER 5 — Center content stack
        ──────────────────────────────────────────────────────────────────── */}
        <div className="relative z-10 flex flex-col items-center text-center px-5 select-none w-full max-w-4xl mx-auto">

          {/* Boot label — Phase 0 */}
          <motion.div
            style={{ opacity: bootOpacity, y: bootY }}
            className="mb-8 flex items-center gap-2.5"
          >
            <motion.span
              className="w-1.5 h-1.5 rounded-full bg-primary inline-block"
              animate={{ opacity: [1, 0.2, 1] }}
              transition={{ duration: 1.1, repeat: Infinity }}
            />
            <span
              className="text-[9px] font-bold uppercase text-primary/55"
              style={{ letterSpacing: '0.3em' }}
            >
              Athlete Performance OS
            </span>
          </motion.div>

          {/* PX Logo — all phases, transforms drive scale/y/opacity */}
          <motion.div style={{ scale: logoScale, opacity: logoOpacity, y: logoY }}>
            <PXLogo />
          </motion.div>

          {/* Headline — Phase 2 */}
          <motion.h1
            style={{
              opacity: hlOpacity,
              y: hlY,
              fontFamily: "'Space Grotesk', sans-serif",
            }}
            className="mt-10 text-[2.3rem] sm:text-[3rem] lg:text-[3.7rem] font-black leading-[1.04] tracking-[-0.035em] max-w-[800px] mx-auto"
          >
            <span className="text-content-primary">Your athletes deserve better </span>
            <span className="text-gradient">than a spreadsheet.</span>
          </motion.h1>

          {/* Sub text — Phase 2, staggered after headline */}
          <motion.p
            style={{ opacity: subOpacity, y: subY }}
            className="mt-5 text-content-secondary text-base sm:text-lg leading-relaxed max-w-[540px] mx-auto"
          >
            P3rformX gives coaches, physios, and performance staff a unified
            real-time command center for training, recovery, wellness, and readiness.
          </motion.p>

          {/* CTAs — Phase 3 */}
          <motion.div
            style={{ opacity: ctaOpacity, y: ctaY }}
            className="mt-8 flex flex-col sm:flex-row gap-3 items-center justify-center"
          >
            <MagneticArea>
              <Link to="/signin" className="btn-primary text-base px-8 py-3.5 glow-primary">
                Request demo <ArrowRight size={16} />
              </Link>
            </MagneticArea>
            <MagneticArea>
              <Link to="/signin" className="btn-secondary text-base px-8 py-3.5">
                Explore platform
              </Link>
            </MagneticArea>
          </motion.div>

          {/* Role pills — Phase 3 */}
          <motion.div
            style={{ opacity: ctaOpacity }}
            className="mt-7 flex items-center gap-5 flex-wrap justify-center"
          >
            {[
              { c: '#7B5CFA', l: 'Coach' },
              { c: '#FF8C42', l: 'S&C Coach' },
              { c: '#4DA6FF', l: 'Physio' },
              { c: '#00E5A0', l: 'Athlete' },
            ].map(r => (
              <div key={r.l} className="flex items-center gap-1.5 text-xs text-content-muted">
                <span className="w-2 h-2 rounded-full" style={{ background: r.c }} />
                {r.l}
              </div>
            ))}
          </motion.div>
        </div>

        {/* ────────────────────────────────────────────────────────────────────
            Scroll cue — fades out once user starts scrolling
        ──────────────────────────────────────────────────────────────────── */}
        <motion.div
          style={{ opacity: cueOp }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 pointer-events-none"
        >
          <span
            className="text-content-muted"
            style={{ fontSize: '9px', letterSpacing: '0.28em', textTransform: 'uppercase' }}
          >
            Scroll to explore
          </span>
          <motion.div
            animate={{ y: [0, 7, 0] }}
            transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
            className="text-primary text-sm"
          >
            ↓
          </motion.div>
        </motion.div>

      </div>
    </div>
  );
}
