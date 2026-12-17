import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useT } from '@/context/LanguageContext';
import { Logo } from './Logo';

const LABELS = {
  fr: { charging: 'Chargement du terrain…', shooting: 'Tir au but !', goal: 'BUT !', skip: 'Passer' },
  en: { charging: 'Charging up…', shooting: 'Strike!', goal: 'GOAL!', skip: 'Skip' },
  ar: { charging: 'جاري شحن الطاقة…', shooting: 'تسديدة!', goal: 'هدف!', skip: 'تخطي' },
} as const;

export function SplashLoader() {
  const { lang } = useT();
  const text = LABELS[lang];

  const [visible, setVisible] = useState(true);
  const [progress, setProgress] = useState(0);
  const [phase, setPhase] = useState<'charging' | 'shooting' | 'goal'>('charging');

  useEffect(() => {
    if (!visible) return;

    const start = performance.now();
    const chargeMs = 1150;
    let raf = 0;

    const tick = (now: number) => {
      const pct = Math.min(100, Math.round(((now - start) / chargeMs) * 100));
      setProgress(pct);
      if (pct < 100) {
        raf = requestAnimationFrame(tick);
      } else {
        setPhase('shooting');
      }
    };

    raf = requestAnimationFrame(tick);
    const goalTimer = window.setTimeout(() => setPhase('goal'), 1620);
    const doneTimer = window.setTimeout(() => setVisible(false), 2350);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(goalTimer);
      clearTimeout(doneTimer);
    };
  }, [visible]);

  const circumference = 2 * Math.PI * 30;
  const strokeOffset = circumference * (1 - progress / 100);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="playmatch-splash"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, scale: 1.03 }}
          transition={{ duration: 0.4, ease: 'easeInOut' }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-background px-6 overflow-hidden select-none"
        >
          {/* Ambient radial glow & grid */}
          <div className="pointer-events-none absolute inset-0 grid-pattern opacity-40" />
          <div
            className="pointer-events-none absolute h-[420px] w-[420px] rounded-full blur-3xl opacity-25"
            style={{ background: 'radial-gradient(circle, #A5F04C 0%, transparent 70%)' }}
          />

          {/* Skip button */}
          <button
            type="button"
            onClick={() => setVisible(false)}
            className="absolute top-6 end-6 rounded-xl border border-white/10 bg-surface-2/80 px-3.5 py-1.5 text-xs font-semibold text-muted hover:text-white hover:border-primary/40 transition-colors cursor-pointer"
          >
            {text.skip}
          </button>

          {/* Brand */}
          <motion.div
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="relative mb-8"
          >
            <Logo className="scale-110" />
          </motion.div>

          {/* Animated pitch stage (kept LTR for ball -> net trajectory) */}
          <div dir="ltr" className="relative w-full max-w-md h-44 flex items-center justify-center">
            <svg viewBox="0 0 420 170" className="w-full h-full overflow-visible" role="img" aria-label="PlayMatch loading animation">
              <defs>
                <linearGradient id="pm-trail" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#A5F04C" stopOpacity="0" />
                  <stop offset="100%" stopColor="#A5F04C" stopOpacity="0.95" />
                </linearGradient>
                <filter id="pm-glow" x="-40%" y="-40%" width="180%" height="180%">
                  <feGaussianBlur stdDeviation="4" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Pitch turf horizon line */}
              <line x1="20" y1="142" x2="400" y2="142" stroke="rgba(165,240,76,0.28)" strokeWidth="2" strokeLinecap="round" />
              <ellipse cx="78" cy="142" rx="22" ry="4" fill="rgba(165,240,76,0.22)" />

              {/* Goal Net (right side) */}
              <motion.g
                animate={
                  phase === 'goal'
                    ? { x: [0, 7, -3, 2, 0], scaleX: [1, 1.07, 0.98, 1] }
                    : { x: 0, scaleX: 1 }
                }
                transition={{ duration: 0.45, ease: 'easeOut' }}
                style={{ originX: '315px', originY: '142px' }}
              >
                {/* Net interior shading */}
                <path
                  d="M318 44 L388 54 L396 142 L318 142 Z"
                  fill={phase === 'goal' ? 'rgba(165,240,76,0.2)' : 'rgba(27,48,40,0.55)'}
                  stroke="rgba(167,181,174,0.35)"
                  strokeWidth="1.5"
                />
                {/* Net mesh vertical lines */}
                {[332, 346, 360, 374, 386].map((x) => (
                  <line
                    key={x}
                    x1={x}
                    y1={46 + (x - 318) * 0.14}
                    x2={x + 4}
                    y2="142"
                    stroke={phase === 'goal' ? 'rgba(165,240,76,0.65)' : 'rgba(167,181,174,0.24)'}
                    strokeWidth="1.2"
                  />
                ))}
                {/* Net mesh horizontal lines */}
                {[64, 84, 104, 124].map((y) => (
                  <line
                    key={y}
                    x1="318"
                    y1={y}
                    x2={389 + (y - 54) * 0.08}
                    y2={y + 4}
                    stroke={phase === 'goal' ? 'rgba(165,240,76,0.65)' : 'rgba(167,181,174,0.24)'}
                    strokeWidth="1.2"
                  />
                ))}
                {/* Goal crossbar & front post */}
                <path
                  d="M318 142 L318 44 L388 54"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Impact burst when goal is scored */}
                {phase === 'goal' && (
                  <motion.circle
                    cx="358"
                    cy="94"
                    r="10"
                    fill="none"
                    stroke="#A5F04C"
                    strokeWidth="3"
                    filter="url(#pm-glow)"
                    initial={{ r: 8, opacity: 1 }}
                    animate={{ r: 44, opacity: 0 }}
                    transition={{ duration: 0.55, ease: 'easeOut' }}
                  />
                )}
              </motion.g>

              {/* Neon shot trail */}
              {phase !== 'charging' && (
                <motion.path
                  d="M78 116 Q 210 38 355 94"
                  fill="none"
                  stroke="url(#pm-trail)"
                  strokeWidth="5"
                  strokeLinecap="round"
                  filter="url(#pm-glow)"
                  initial={{ pathLength: 0, opacity: 0.95 }}
                  animate={{ pathLength: 1, opacity: phase === 'goal' ? 0 : 0.9 }}
                  transition={{ duration: 0.45, ease: 'easeOut' }}
                />
              )}

              {/* Recharging energy ring around the ball */}
              <motion.g
                animate={{ opacity: phase === 'charging' ? 1 : 0, scale: phase === 'charging' ? 1 : 1.35 }}
                transition={{ duration: 0.25 }}
                style={{ originX: '78px', originY: '116px' }}
              >
                <circle cx="78" cy="116" r="30" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="4" />
                <circle
                  cx="78"
                  cy="116"
                  r="30"
                  fill="none"
                  stroke="#A5F04C"
                  strokeWidth="4"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeOffset}
                  transform="rotate(-90 78 116)"
                  filter="url(#pm-glow)"
                />
                {/* Pulsing charge aura */}
                <motion.circle
                  cx="78"
                  cy="116"
                  r="34"
                  fill="none"
                  stroke="#72D936"
                  strokeWidth="1.5"
                  animate={{ r: [32, 42], opacity: [0.55, 0] }}
                  transition={{ duration: 0.85, repeat: Infinity, ease: 'easeOut' }}
                />
              </motion.g>

              {/* Soccer ball: charges with subtle vibration, then launches into the goal net */}
              <motion.g
                initial={{ x: 78, y: 116, rotate: 0, scale: 1 }}
                animate={
                  phase === 'charging'
                    ? {
                        x: 78,
                        y: [116, 114, 116],
                        rotate: progress * 1.4,
                        scale: 1 + (progress / 100) * 0.08,
                      }
                    : phase === 'shooting'
                      ? {
                          x: [78, 215, 355],
                          y: [116, 62, 94],
                          rotate: 720,
                          scale: [1.1, 0.96, 0.88],
                        }
                      : {
                          x: 358,
                          y: 122,
                          rotate: 780,
                          scale: 0.86,
                        }
                }
                transition={
                  phase === 'charging'
                    ? { duration: 0.25 }
                    : phase === 'shooting'
                      ? { duration: 0.48, ease: [0.22, 1, 0.36, 1] }
                      : { type: 'spring', stiffness: 260, damping: 16 }
                }
              >
                <circle cx="0" cy="0" r="19" fill="#FFFFFF" stroke="#101A17" strokeWidth="2.2" />
                {/* Classic soccer ball pentagons */}
                <polygon points="0,-8 7.5,-2.5 4.6,6.5 -4.6,6.5 -7.5,-2.5" fill="#101A17" />
                <path
                  d="M0,-8 L0,-18 M7.5,-2.5 L16.5,-6 M4.6,6.5 L11,15 M-4.6,6.5 L-11,15 M-7.5,-2.5 L-16.5,-6"
                  stroke="#101A17"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
                {/* Neon charge core glow */}
                <circle
                  cx="0"
                  cy="0"
                  r="19"
                  fill="none"
                  stroke="#A5F04C"
                  strokeWidth="2.5"
                  opacity={phase === 'charging' ? progress / 100 : 0.9}
                  filter="url(#pm-glow)"
                />
              </motion.g>
            </svg>
          </div>

          {/* Progress bar & status text */}
          <div className="relative mt-4 w-full max-w-xs space-y-2.5 text-center">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className={phase === 'goal' ? 'text-primary text-sm tracking-wider' : 'text-white'}>
                {phase === 'charging' ? text.charging : phase === 'shooting' ? text.shooting : text.goal}
              </span>
              <span className="text-primary tabular-nums">{progress}%</span>
            </div>
            <div className="h-2 w-full rounded-full bg-surface-2 border border-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-secondary to-primary transition-all duration-75"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
