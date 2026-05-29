import { useState, useEffect } from 'react';
import { motion, AnimatePresence, useMotionValue } from 'framer-motion';

function Ring({ index }: { index: number }) {
  const baseSize = 80 + index * 72;
  const color = index % 3 === 0 ? '#00E5A0' : index % 3 === 1 ? '#7B5CFA' : '#ffffff';
  const maxOpacity = Math.max(0.02, 0.1 - index * 0.005);

  return (
    <motion.div
      className="absolute rounded-full border pointer-events-none"
      initial={{ scale: 0.1, opacity: 0 }}
      animate={{ scale: 1, opacity: maxOpacity }}
      transition={{ delay: index * 0.04, duration: 1.4, ease: [0.22, 1, 0.36, 1] }}
      style={{
        width: baseSize,
        height: baseSize,
        borderColor: color,
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        position: 'absolute',
      }}
    />
  );
}

interface PremiumScrollIntroProps {
  onComplete?: () => void;
}

export function PremiumScrollIntro({ onComplete }: PremiumScrollIntroProps) {
  const [visible, setVisible] = useState(true);
  const opacity = useMotionValue(1);

  useEffect(() => {
    const onScroll = () => {
      const y = window.scrollY;
      // Fade out between 60px and 320px of scroll
      const faded = Math.max(0, 1 - Math.max(0, y - 60) / 260);
      opacity.set(faded);
      if (y > 300) {
        setVisible(false);
        onComplete?.();
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [opacity, onComplete]);

  const dismiss = () => {
    window.scrollTo({ top: 360, behavior: 'smooth' });
  };

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-bg overflow-hidden"
          style={{ opacity }}
        >
          {/* Subtle grid */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              backgroundImage: 'linear-gradient(rgba(0,229,160,0.04) 1px, transparent 1px), linear-gradient(to right, rgba(0,229,160,0.04) 1px, transparent 1px)',
              backgroundSize: '64px 64px',
            }}
          />

          {/* Ambient glow */}
          <motion.div
            className="absolute inset-0 pointer-events-none"
            animate={{ opacity: [0.08, 0.18, 0.08] }}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            style={{ background: 'radial-gradient(ellipse 55% 45% at 50% 52%, rgba(0,229,160,0.18) 0%, rgba(123,92,250,0.08) 50%, transparent 100%)' }}
          />

          {/* Rings */}
          {Array.from({ length: 16 }, (_, i) => <Ring key={i} index={i} />)}

          {/* Center content */}
          <motion.div
            className="relative z-10 flex flex-col items-center text-center px-4"
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          >
            {/* Logo box */}
            <div className="relative mb-7">
              <motion.div
                className="absolute rounded-[26px] pointer-events-none"
                animate={{ opacity: [0.3, 0.65, 0.3] }}
                transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut' }}
                style={{ inset: '-18px', background: 'radial-gradient(circle, rgba(0,229,160,0.28) 0%, transparent 70%)', filter: 'blur(14px)' }}
              />
              <div
                className="relative w-24 h-24 rounded-[26px] flex items-center justify-center"
                style={{
                  background: 'linear-gradient(135deg, rgba(0,229,160,0.12) 0%, rgba(123,92,250,0.12) 100%)',
                  border: '1px solid rgba(0,229,160,0.28)',
                  boxShadow: '0 0 50px rgba(0,229,160,0.18), 0 0 20px rgba(123,92,250,0.1), inset 0 1px 0 rgba(255,255,255,0.08)',
                }}
              >
                <svg width="62" height="50" viewBox="0 0 62 50" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <defs>
                    <linearGradient id="px-intro-grad" x1="0" y1="0" x2="62" y2="50" gradientUnits="userSpaceOnUse">
                      <stop stopColor="#00E5A0" />
                      <stop offset="0.45" stopColor="#4DA6FF" />
                      <stop offset="1" stopColor="#7B5CFA" />
                    </linearGradient>
                  </defs>
                  <text x="1" y="42" fontFamily="system-ui,sans-serif" fontSize="42" fontWeight="900" fill="url(#px-intro-grad)" letterSpacing="-3">PX</text>
                </svg>
              </div>
            </div>

            {/* Wordmark */}
            <h1
              className="text-5xl sm:text-6xl font-black tracking-[-0.04em] text-white select-none"
              style={{ textShadow: '0 0 48px rgba(0,229,160,0.22)' }}
            >
              P3rform<span style={{ color: '#00E5A0' }}>X</span>
            </h1>

            {/* Tagline */}
            <motion.p
              className="mt-3 text-content-secondary text-sm sm:text-base max-w-xs"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5, duration: 0.7 }}
            >
              The performance command center for modern teams.
            </motion.p>

            {/* Scroll cue */}
            <motion.button
              className="mt-10 flex flex-col items-center gap-2 text-content-muted text-xs uppercase tracking-widest cursor-pointer hover:text-primary transition-colors"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1, duration: 0.7 }}
              onClick={dismiss}
            >
              <span>Scroll to enter</span>
              <motion.span
                className="text-primary text-lg"
                animate={{ y: [0, 7, 0] }}
                transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
              >
                ↓
              </motion.span>
            </motion.button>
          </motion.div>

          {/* Skip button */}
          <motion.button
            className="absolute top-5 right-6 text-xs text-content-muted hover:text-content-primary transition-colors px-3 py-1.5 rounded-full border border-border/60 hover:border-border bg-bg/60 backdrop-blur-sm"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.5 }}
            onClick={dismiss}
          >
            Skip →
          </motion.button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
