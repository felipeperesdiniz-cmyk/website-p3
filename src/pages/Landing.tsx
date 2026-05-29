import { useState, useEffect, useRef, ReactNode, CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import {
  motion, useInView, useScroll, useSpring,
} from 'framer-motion';
import { PremiumScrollIntro } from '@/components/ui/PremiumScrollIntro';
import { CinematicHero } from '@/components/ui/CinematicHero';
import PXLogoMark from '@/components/ui/PXLogoMark';
import {
  ArrowRight, CheckCircle, X, Users, Dumbbell, Heart,
  Calendar, BarChart2, Bell, Activity, Cpu, Shield, Zap,
  Quote, TrendingUp, AlertTriangle, Clock,
} from 'lucide-react';

// ─── SCROLL PROGRESS BAR ─────────────────────────────────────────────────────
function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 100, damping: 30, restDelta: 0.001 });
  return (
    <motion.div
      style={{ scaleX, transformOrigin: '0%', background: 'linear-gradient(to right, #00E5A0, #7B5CFA)' }}
      className="fixed top-0 left-0 right-0 h-[2px] z-[201] pointer-events-none"
    />
  );
}


// ─── WORD REVEAL ─────────────────────────────────────────────────────────────
function WordReveal({
  text, className, style, delay = 0,
}: { text: string; className?: string; style?: CSSProperties; delay?: number }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const inView = useInView(ref, { once: true, margin: '-5%' });
  const words = text.split(' ');
  return (
    <p ref={ref} className={className} style={{ lineHeight: 'inherit', ...style }}>
      {words.map((word, i) => (
        <span key={i} style={{ display: 'inline-block', overflow: 'hidden', verticalAlign: 'bottom', marginRight: '0.28em' }}>
          <motion.span
            style={{ display: 'inline-block' }}
            initial={{ y: '110%' }}
            animate={inView ? { y: 0 } : { y: '110%' }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1], delay: delay + i * 0.045 }}
          >
            {word}
          </motion.span>
        </span>
      ))}
    </p>
  );
}

// ─── TILT CARD ───────────────────────────────────────────────────────────────
function TiltCard({ children, className, style }: { children: ReactNode; className?: string; style?: CSSProperties }) {
  const ref = useRef<HTMLDivElement>(null);
  const rotX = useSpring(0, { stiffness: 280, damping: 28 });
  const rotY = useSpring(0, { stiffness: 280, damping: 28 });
  const glowO = useSpring(0, { stiffness: 200, damping: 25 });

  const onMove = (e: React.MouseEvent) => {
    const r = ref.current!.getBoundingClientRect();
    rotX.set(-(e.clientY - r.top - r.height / 2) / r.height * 12);
    rotY.set((e.clientX - r.left - r.width / 2) / r.width * 12);
    glowO.set(1);
  };
  const onLeave = () => { rotX.set(0); rotY.set(0); glowO.set(0); };

  return (
    <motion.div
      ref={ref}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      style={{ rotateX: rotX, rotateY: rotY, transformStyle: 'preserve-3d', ...style }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// ─── MAGNETIC AREA ───────────────────────────────────────────────────────────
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

// ─── ANIMATED COUNTER ────────────────────────────────────────────────────────
function Counter({ end, suffix = '' }: { end: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '-80px' });
  useEffect(() => {
    if (!inView) return;
    let raf: number;
    const t0 = performance.now();
    const dur = 1600;
    const tick = (now: number) => {
      const p = Math.min((now - t0) / dur, 1);
      // Overshoot spring: ease out elastic
      const eased = p === 1 ? 1 : 1 - Math.pow(2, -10 * p) * Math.cos(p * Math.PI * 2.2);
      setCount(Math.min(end, Math.floor(eased * end)));
      if (p < 1) raf = requestAnimationFrame(tick);
      else setCount(end);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, end]);
  return <span ref={ref}>{count}{suffix}</span>;
}

// ─── NAV ─────────────────────────────────────────────────────────────────────
function Nav() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', fn, { passive: true });
    return () => window.removeEventListener('scroll', fn);
  }, []);

  return (
    <header className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${scrolled ? 'border-b border-border/60 bg-bg/90 backdrop-blur-xl' : 'bg-transparent'}`}>
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center overflow-hidden" style={{ background: 'linear-gradient(135deg,rgba(0,229,160,0.12),rgba(123,92,250,0.12))', border: '1px solid rgba(0,229,160,0.2)' }}>
            <PXLogoMark size={28} gradientId="px-nav-grad" />
          </div>
          <span className="font-bold text-base tracking-tight text-content-primary">P3rformX</span>
        </Link>
        <nav className="hidden md:flex items-center gap-1">
          {[['Features', '#features'], ['Roles', '#roles'], ['How it works', '#how-it-works']].map(([l, h]) => (
            <a key={l} href={h} className="px-3.5 py-2 text-sm text-content-secondary hover:text-content-primary rounded-lg hover:bg-white/5 transition-all">{l}</a>
          ))}
        </nav>
        <div className="hidden md:flex items-center gap-3">
          <Link to="/signin" className="text-sm text-content-secondary hover:text-content-primary transition-colors px-3 py-2">Sign in</Link>
          <MagneticArea>
            <Link to="/signin" className="btn-primary text-sm px-4 py-2">Request demo <ArrowRight size={13} /></Link>
          </MagneticArea>
        </div>
        <button onClick={() => setOpen(!open)} className="md:hidden p-2 text-content-secondary">
          {open ? <X size={20} /> : <div className="flex flex-col gap-1.5 w-5"><div className="h-px bg-current" /><div className="h-px bg-current w-3" /><div className="h-px bg-current" /></div>}
        </button>
      </div>
      {open && (
        <div className="md:hidden border-t border-border bg-bg-card/95 backdrop-blur-xl p-5 space-y-1">
          {[['Features', '#features'], ['Roles', '#roles'], ['How it works', '#how-it-works']].map(([l, h]) => (
            <a key={l} href={h} onClick={() => setOpen(false)} className="block px-3 py-2.5 text-sm text-content-secondary hover:text-content-primary rounded-lg">{l}</a>
          ))}
          <div className="border-t border-border pt-4 flex gap-2.5">
            <Link to="/signin" onClick={() => setOpen(false)} className="btn-secondary flex-1 justify-center text-sm">Sign in</Link>
            <Link to="/signin" onClick={() => setOpen(false)} className="btn-primary flex-1 justify-center text-sm">Demo</Link>
          </div>
        </div>
      )}
    </header>
  );
}

// ─── STATS BAR ────────────────────────────────────────────────────────────────
function StatsBar() {
  const stats = [
    { value: 500, suffix: '+', label: 'Athletes tracked', color: '#00E5A0' },
    { value: 12, suffix: '', label: 'Sports covered', color: '#7B5CFA' },
    { value: 4, suffix: '', label: 'Expert roles', color: '#FF8C42' },
    { value: 0, suffix: '', label: 'Spreadsheets needed', color: '#4DA6FF' },
  ];
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: '-60px' });

  return (
    <section ref={ref} className="border-y border-border bg-bg-card py-10 overflow-hidden">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-0 md:divide-x md:divide-border">
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 30 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.6, delay: i * 0.1, ease: 'easeOut' }}
              className="text-center md:px-8"
            >
              <div
                className="text-4xl sm:text-5xl font-black tracking-tight"
                style={{ fontFamily: "'Space Grotesk', sans-serif", color: s.color }}
              >
                <Counter end={s.value} suffix={s.suffix} />
              </div>
              <div className="text-sm text-content-muted mt-1.5">{s.label}</div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── PROBLEM / SOLUTION ───────────────────────────────────────────────────────
function ProblemSolution() {
  const problems = [
    'WhatsApp injury updates coaches never see',
    'Printed lift sheets no one follows up on',
    'Scattered wellness data from 3 different apps',
    'Blind match-day decisions based on gut feel',
    'Physio and S&C working in total silos',
    "No single version of an athlete's history",
  ];
  const solutions = [
    'Every touchpoint in one platform',
    'Training programs athletes actually complete',
    'Daily readiness score from structured check-ins',
    'Data-backed decisions before every session',
    'Shared visibility across every staff role',
    'Complete athlete profile from day one',
  ];
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: '-60px' });

  return (
    <section id="how-it-works" className="py-24 relative overflow-hidden">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="text-center mb-16">
          <motion.span
            initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}
            className="text-xs font-semibold uppercase tracking-widest text-status-red"
          >
            The problem
          </motion.span>
          <WordReveal
            text="The old way is costing you athletes."
            className="text-3xl sm:text-4xl lg:text-5xl font-black text-content-primary mt-3 tracking-tight"
            style={{ fontFamily: "'Space Grotesk', sans-serif", lineHeight: '1.1' }}
          />
          <motion.p
            initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            transition={{ delay: 0.4 }}
            className="text-content-secondary mt-4 max-w-lg mx-auto text-base"
          >
            Most performance teams run critical operations on tools built for offices, not sport. The result: gaps, delays, and preventable injuries.
          </motion.p>
        </div>

        <div ref={ref} className="grid md:grid-cols-2 gap-5 max-w-4xl mx-auto">
          <TiltCard
            className="rounded-2xl border border-status-red/20 bg-status-red/5 p-7"
            style={{ transformOrigin: 'center' }}
          >
            <div className="flex items-center gap-2.5 mb-6">
              <X size={16} className="text-status-red" />
              <h3 className="font-bold text-content-primary text-sm uppercase tracking-wider">Before P3rformX</h3>
            </div>
            <div className="space-y-3.5">
              {problems.map((item, i) => (
                <motion.div
                  key={item}
                  initial={{ opacity: 0, x: -20 }}
                  animate={inView ? { opacity: 1, x: 0 } : {}}
                  transition={{ duration: 0.45, delay: i * 0.08 }}
                  className="flex items-start gap-3"
                >
                  <motion.span
                    animate={inView ? { opacity: [1, 0.35, 1] } : {}}
                    transition={{ duration: 2.6, repeat: Infinity, delay: i * 0.38, ease: 'easeInOut' }}
                    className="flex-shrink-0 mt-0.5"
                  >
                    <AlertTriangle size={13} className="text-status-red" />
                  </motion.span>
                  <span className="text-content-secondary text-sm leading-snug">{item}</span>
                </motion.div>
              ))}
            </div>
          </TiltCard>

          <TiltCard
            className="rounded-2xl border border-primary/25 bg-primary/5 p-7"
            style={{ boxShadow: '0 0 40px rgba(0,229,160,0.04)' }}
          >
            <div className="flex items-center gap-2.5 mb-6">
              <CheckCircle size={16} className="text-primary" />
              <h3 className="font-bold text-content-primary text-sm uppercase tracking-wider">With P3rformX</h3>
            </div>
            <div className="space-y-3.5">
              {solutions.map((item, i) => (
                <motion.div
                  key={item}
                  initial={{ opacity: 0, x: 20 }}
                  animate={inView ? { opacity: 1, x: 0 } : {}}
                  transition={{ duration: 0.45, delay: 0.3 + i * 0.09, ease: [0.22, 1, 0.36, 1] }}
                  className="flex items-start gap-3"
                >
                  <motion.span
                    initial={{ scale: 0 }}
                    animate={inView ? { scale: 1 } : {}}
                    transition={{ type: 'spring', stiffness: 380, damping: 18, delay: 0.4 + i * 0.09 }}
                    className="flex-shrink-0 mt-0.5"
                  >
                    <CheckCircle size={13} className="text-primary" />
                  </motion.span>
                  <span className="text-content-primary text-sm leading-snug">{item}</span>
                </motion.div>
              ))}
            </div>
          </TiltCard>
        </div>
      </div>
    </section>
  );
}

// ─── ROLES ────────────────────────────────────────────────────────────────────
function Roles() {
  const roles = [
    { title: 'Head Coach', role: 'Coach / Admin', color: '#7B5CFA', icon: <Shield size={20} />, quote: '"I can see the whole team\'s status before I even step on the pitch."', features: ['Team readiness dashboard', 'Match-day calendar', 'Compliance reports', 'Staff communication'] },
    { title: 'S&C Coach', role: 'Strength & Conditioning', color: '#FF8C42', icon: <Dumbbell size={20} />, quote: '"ACWR monitoring has cut our soft tissue injuries by a third."', features: ['Training plan builder', 'ACWR monitoring', 'Performance testing', 'Load management'] },
    { title: 'Physiotherapist', role: 'Physio / Medical', color: '#4DA6FF', icon: <Activity size={20} />, quote: '"Return-to-play decisions used to be guesswork. Not anymore."', features: ['Injury case management', 'Rehab program builder', 'RTP stage tracker', 'Pain scale logging'] },
    { title: 'Athlete', role: 'Player', color: '#00E5A0', icon: <Heart size={20} />, quote: '"30-second check-in. I know exactly what I\'m doing today."', features: ['Daily check-in', 'Workout logging', 'Recovery tasks', 'Progress tracking'] },
  ];

  return (
    <section id="roles" className="py-24 bg-bg-card border-y border-border">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="mb-14">
          <motion.span
            initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}
            className="text-xs font-semibold uppercase tracking-widest text-primary"
          >
            Built for everyone
          </motion.span>
          <WordReveal
            text="One platform. Four expert views."
            className="text-3xl sm:text-4xl lg:text-5xl font-black text-content-primary mt-3 tracking-tight"
            style={{ fontFamily: "'Space Grotesk', sans-serif", lineHeight: '1.1' }}
          />
          <motion.p
            initial={{ opacity: 0, y: 10 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
            transition={{ delay: 0.35 }}
            className="text-content-secondary mt-4 max-w-lg text-base"
          >
            No role gets someone else's noise. Every view is built specifically for how that person works.
          </motion.p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {roles.map((role, i) => (
            <motion.div
              key={role.title}
              initial={{ opacity: 0, x: i % 2 === 0 ? -40 : 40, y: 20 }}
              whileInView={{ opacity: 1, x: 0, y: 0 }}
              whileHover={{ y: -6 }}
              viewport={{ once: true, margin: '-40px' }}
              transition={{ duration: 0.65, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] }}
            >
              <TiltCard
                className="h-full group bg-bg rounded-2xl border border-border p-6 transition-all duration-300 overflow-hidden cursor-default hover:border-opacity-60"
                style={{ borderLeft: `3px solid ${role.color}` }}
              >
                {/* Hover accent glow */}
                <div
                  className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                  style={{ background: `radial-gradient(ellipse 80% 60% at 50% 100%, ${role.color}0C 0%, transparent 70%)` }}
                />
                <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-5 transition-transform duration-300 group-hover:scale-110" style={{ background: role.color + '18', color: role.color }}>
                  {role.icon}
                </div>
                <div className="text-[10px] font-semibold uppercase tracking-widest mb-1" style={{ color: role.color }}>{role.role}</div>
                <h3 className="font-bold text-content-primary text-base mb-3">{role.title}</h3>
                <p className="text-content-muted text-xs italic leading-relaxed mb-5 border-l-2 pl-3" style={{ borderColor: role.color + '50' }}>
                  {role.quote}
                </p>
                <div className="space-y-2">
                  {role.features.map((f) => (
                    <motion.div
                      key={f}
                      className="flex items-center gap-2 text-xs text-content-secondary"
                      initial={{ opacity: 0.7 }}
                      whileHover={{ opacity: 1, x: 3 }}
                      transition={{ duration: 0.18 }}
                    >
                      <div className="w-1 h-1 rounded-full flex-shrink-0" style={{ background: role.color }} />
                      {f}
                    </motion.div>
                  ))}
                </div>
              </TiltCard>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── FEATURES ─────────────────────────────────────────────────────────────────
function Features() {
  const feats = [
    { icon: <Dumbbell size={22} />, title: 'Training Builder', desc: 'Build sessions with sets, reps, load, RPE targets, and match-day tags. Assign to individuals or the squad in seconds.', accent: '#FF8C42' },
    { icon: <Heart size={22} />, title: 'Daily Wellness Check-In', desc: 'Athletes spend 30 seconds logging sleep, soreness, mood, and fatigue. Readiness score calculated automatically.', accent: '#00E5A0' },
    { icon: <Activity size={22} />, title: 'Injury & Rehab Management', desc: 'Full lifecycle: intake, treatment logs, rehab programs, RTP stages — with coach visibility built in.', accent: '#4DA6FF' },
    { icon: <BarChart2 size={22} />, title: 'Performance Analytics', desc: 'Team readiness trends, ACWR charts, compliance rates, load progression, and individual athlete histories.', accent: '#7B5CFA' },
    { icon: <Calendar size={22} />, title: 'Calendar Intelligence', desc: 'MD-4 to MD+2 match-day tagging. Visual training load linked directly to the fixture schedule.', accent: '#00E5A0' },
    { icon: <Bell size={22} />, title: 'Smart Alerts', desc: 'Automated alerts for high ACWR, missed check-ins, injury status changes, and match-day prep windows.', accent: '#FFD166' },
    { icon: <Users size={22} />, title: 'Athlete Profiles', desc: 'Complete records: position, biometrics, VO2 max, injury history, workload history, and staff notes.', accent: '#FF8C42' },
    { icon: <TrendingUp size={22} />, title: 'ACWR Monitoring', desc: 'Track acute:chronic workload ratios per athlete. Surface injury risk before it becomes a problem.', accent: '#4DA6FF' },
    { icon: <Cpu size={22} />, title: 'Wearable-Ready', desc: 'Designed to accept GPS, heart rate, and HRV data. Integration layer ready for your existing devices.', accent: '#7B5CFA' },
  ];

  return (
    <section id="features" className="py-24">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="mb-14">
          <motion.span
            initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}
            className="text-xs font-semibold uppercase tracking-widest text-primary"
          >
            Features
          </motion.span>
          <WordReveal
            text="Every tool your performance team actually uses."
            className="text-3xl sm:text-4xl lg:text-5xl font-black text-content-primary mt-3 tracking-tight max-w-2xl"
            style={{ fontFamily: "'Space Grotesk', sans-serif", lineHeight: '1.1' }}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {feats.map((f, i) => (
            <motion.div
              key={f.title}
              initial={{ opacity: 0, y: 36 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '-24px' }}
              transition={{
                duration: 0.58,
                delay: Math.floor(i / 3) * 0.10 + (i % 3) * 0.07,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              <TiltCard className="h-full group bg-bg-card border border-border rounded-2xl p-6 transition-all duration-300 overflow-hidden">
                {/* Hover accent glow */}
                <div
                  className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                  style={{ background: `radial-gradient(ellipse 70% 50% at 50% 100%, ${f.accent}09 0%, transparent 70%)` }}
                />
                <motion.div
                  className="w-10 h-10 rounded-xl flex items-center justify-center mb-4 relative"
                  style={{ background: f.accent + '14', color: f.accent }}
                  whileHover={{ scale: 1.14, rotate: -4 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 14 }}
                >
                  {f.icon}
                </motion.div>
                <h3 className="font-bold text-content-primary mb-2 group-hover:text-white transition-colors duration-200">{f.title}</h3>
                <p className="text-content-muted text-sm leading-relaxed">{f.desc}</p>
              </TiltCard>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── TESTIMONIAL MARQUEE ──────────────────────────────────────────────────────
const TESTIMONIALS = [
  { quote: "We went from three apps and a shared Drive folder to one platform. My physio can see what the S&C coach loaded — it's changed how we make return-to-play calls entirely.", name: 'James Thornton', title: 'Head of Performance', org: 'Atletico B FC', color: '#7B5CFA' },
  { quote: "The morning readiness data has changed how I approach training days. When three athletes flag yellow, I adjust before anyone sets foot on the pitch. That's injury prevention in practice.", name: 'Sofia Renard', title: 'Head Coach', org: 'Fenix Athletics', color: '#00E5A0' },
  { quote: "Finally a platform that actually matches how a performance department works. The role separation is perfect — I see exactly what I need and nothing I don't.", name: 'Dr. Marcus Johal', title: 'Lead Physiotherapist', org: 'Hawks Rugby', color: '#4DA6FF' },
  { quote: "Athletes are actually completing their check-ins now because it's so fast. The data we're getting from 30-second wellness logs has transformed our pre-session planning.", name: 'Carla Weston', title: 'Athletic Performance Coach', org: 'City Swim Club', color: '#FF8C42' },
  { quote: "Seeing my S&C data alongside the physio's injury notes in the same view removed so much friction from our inter-staff communication. We're a tighter team now.", name: 'Rúben Ferreira', title: 'Strength & Conditioning Coach', org: 'Lusitano FC', color: '#FFD166' },
];

function TestimonialCard({ quote, name, title, org, color }: (typeof TESTIMONIALS)[0]) {
  return (
    <TiltCard
      className="bg-bg-card border border-border rounded-2xl p-7 flex flex-col gap-5 flex-shrink-0 w-[340px] sm:w-[380px] cursor-default"
    >
      <Quote size={20} style={{ color }} className="opacity-50" />
      <p className="text-content-secondary text-sm leading-relaxed flex-1">"{quote}"</p>
      <div className="flex items-center gap-3 pt-3 border-t border-border">
        <div className="w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold" style={{ background: color + '25', color }}>
          {name.charAt(0)}
        </div>
        <div>
          <div className="text-sm font-semibold text-content-primary">{name}</div>
          <div className="text-xs text-content-muted">{title} · {org}</div>
        </div>
      </div>
    </TiltCard>
  );
}

function Testimonials() {
  const [paused, setPaused] = useState(false);
  const doubled = [...TESTIMONIALS, ...TESTIMONIALS];

  return (
    <section className="py-24 bg-bg-card border-y border-border overflow-hidden">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 mb-12 text-center">
        <motion.span
          initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}
          className="text-xs font-semibold uppercase tracking-widest text-primary"
        >
          From the field
        </motion.span>
        <WordReveal
          text="Teams that made the switch."
          className="text-3xl sm:text-4xl font-black text-content-primary mt-3 tracking-tight"
          style={{ fontFamily: "'Space Grotesk', sans-serif" }}
        />
      </div>

      {/* Marquee */}
      <div
        className="relative"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        {/* Edge fades */}
        <div className="absolute left-0 top-0 bottom-0 w-20 z-10 pointer-events-none" style={{ background: 'linear-gradient(to right, #111118, transparent)' }} />
        <div className="absolute right-0 top-0 bottom-0 w-20 z-10 pointer-events-none" style={{ background: 'linear-gradient(to left, #111118, transparent)' }} />

        <motion.div
          className="flex gap-5 px-5"
          animate={{ x: paused ? undefined : ['0%', '-50%'] }}
          transition={{ duration: 35, ease: 'linear', repeat: Infinity, repeatType: 'loop' }}
        >
          {doubled.map((t, i) => (
            <TestimonialCard key={i} {...t} />
          ))}
        </motion.div>
      </div>
    </section>
  );
}

// ─── CTA ──────────────────────────────────────────────────────────────────────
function CTA() {
  return (
    <section className="py-28 relative overflow-hidden">
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[400px] rounded-full" style={{ background: 'radial-gradient(ellipse, rgba(0,229,160,0.09) 0%, rgba(123,92,250,0.05) 50%, transparent 100%)', filter: 'blur(80px)' }} />
      </div>
      <div className="max-w-3xl mx-auto px-5 sm:px-8 text-center relative">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-primary/30 bg-primary/8 text-primary text-xs font-semibold uppercase tracking-widest mb-7"
        >
          <Clock size={11} />
          Free demo available
        </motion.div>

        <WordReveal
          text="Ready to run a smarter team?"
          className="text-4xl sm:text-5xl lg:text-6xl font-black text-content-primary leading-[1.05] tracking-[-0.03em]"
          style={{ fontFamily: "'Space Grotesk', sans-serif" }}
        />

        <motion.p
          initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          transition={{ delay: 0.5 }}
          className="text-content-secondary text-lg mt-5 mb-9 max-w-lg mx-auto"
        >
          Join the performance teams already making faster, better decisions with P3rformX.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 12 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
          transition={{ delay: 0.65 }}
          className="flex flex-col sm:flex-row gap-3.5 justify-center"
        >
          <MagneticArea>
            <Link to="/signin" className="btn-primary text-base px-10 py-4 justify-center glow-primary font-semibold">
              Request demo <ArrowRight size={17} />
            </Link>
          </MagneticArea>
          <MagneticArea>
            <Link to="/signin" className="btn-secondary text-base px-10 py-4 justify-center">
              Explore platform
            </Link>
          </MagneticArea>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }}
          transition={{ delay: 0.8 }}
          className="text-content-muted text-sm mt-5"
        >
          No credit card required · Full platform access
        </motion.p>
      </div>
    </section>
  );
}

// ─── FOOTER ───────────────────────────────────────────────────────────────────
function Footer() {
  return (
    <footer className="border-t border-border bg-bg-card">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-10 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #00E5A0, #7B5CFA)' }}>
            <Zap size={13} className="text-bg" />
          </div>
          <span className="font-bold text-sm text-content-primary">P3rformX</span>
          <span className="text-border/80 text-xs hidden sm:inline">·</span>
          <span className="text-content-muted text-xs hidden sm:inline">Athlete Performance OS</span>
        </div>
        <div className="flex gap-6 text-xs text-content-muted">
          <a href="#" className="hover:text-content-primary transition-colors">Privacy</a>
          <a href="#" className="hover:text-content-primary transition-colors">Terms</a>
          <a href="mailto:hello@p3rformx.com" className="hover:text-content-primary transition-colors">Contact</a>
        </div>
        <p className="text-content-muted text-xs">© {new Date().getFullYear()} P3rformX</p>
      </div>
    </footer>
  );
}

// ─── PAGE ─────────────────────────────────────────────────────────────────────
export default function Landing() {
  return (
    <div className="bg-bg text-content-primary" style={{ scrollBehavior: 'smooth' }}>
      <ScrollProgress />
      <PremiumScrollIntro />
      <Nav />
      <CinematicHero />
      <StatsBar />
      <ProblemSolution />
      <Roles />
      <Features />
      <Testimonials />
      <CTA />
      <Footer />
    </div>
  );
}
