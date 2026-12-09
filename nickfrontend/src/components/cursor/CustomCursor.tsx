import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useSpring } from 'framer-motion';
import { useCursor } from '../../context/CursorContext';

interface FlashBurst {
  id: number;
  x: number;
  y: number;
}

/**
 * Synthesizes a realistic two-curtain mechanical camera shutter click
 * using the Web Audio API with zero external audio file dependencies.
 */
function playShutterSound(audioCtxRef: React.MutableRefObject<AudioContext | null>) {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!audioCtxRef.current) {
      audioCtxRef.current = new AudioCtx();
    }
    const ctx = audioCtxRef.current;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }

    const now = ctx.currentTime;

    const triggerCurtain = (startTime: number, duration: number, freq: number, gainPeak: number) => {
      const bufferSize = Math.floor(ctx.sampleRate * duration);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25));
      }

      const noise = ctx.createBufferSource();
      noise.buffer = buffer;

      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(freq, startTime);
      filter.Q.setValueAtTime(1.6, startTime);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(gainPeak, startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

      noise.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      noise.start(startTime);
    };

    // First curtain release + mechanical thump
    triggerCurtain(now, 0.024, 1850, 0.32);

    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(70, now + 0.025);
    oscGain.gain.setValueAtTime(0.18, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.028);
    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.03);

    // Second curtain snap ~45ms later
    triggerCurtain(now + 0.045, 0.02, 2600, 0.26);
  } catch {
    // Ignore audio errors if blocked by browser autoplay policy
  }
}

export const CustomCursor: React.FC = () => {
  const { cursorVariant, cursorText } = useCursor();
  const [isVisible, setIsVisible] = useState(false);
  const [isTouchDevice, setIsTouchDevice] = useState(true);
  const [isPressed, setIsPressed] = useState(false);
  const [flashBursts, setFlashBursts] = useState<FlashBurst[]>([]);
  const [screenFlashKey, setScreenFlashKey] = useState(0);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const flashIdRef = useRef(0);

  const mouseX = useSpring(-100, { damping: 28, stiffness: 420 });
  const mouseY = useSpring(-100, { damping: 28, stiffness: 420 });

  const triggerShutterAndFlash = useCallback((x: number, y: number) => {
    playShutterSound(audioCtxRef);
    const id = ++flashIdRef.current;
    setFlashBursts((prev) => [...prev.slice(-3), { id, x, y }]);
    setScreenFlashKey(id);
    setIsPressed(true);
    setTimeout(() => setIsPressed(false), 120);
    setTimeout(() => {
      setFlashBursts((prev) => prev.filter((b) => b.id !== id));
    }, 280);
  }, []);

  useEffect(() => {
    const checkTouch = () => {
      const isTouch =
        'ontouchstart' in window ||
        navigator.maxTouchPoints > 0 ||
        window.innerWidth < 1024;
      setIsTouchDevice(isTouch);
      if (!isTouch) {
        document.body.classList.add('has-custom-cursor');
      } else {
        document.body.classList.remove('has-custom-cursor');
      }
    };

    checkTouch();
    window.addEventListener('resize', checkTouch);

    const handleMouseMove = (e: MouseEvent) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
      if (!isVisible) setIsVisible(true);
    };

    const handleMouseDown = (e: MouseEvent) => {
      if (window.innerWidth >= 1024) {
        triggerShutterAndFlash(e.clientX, e.clientY);
      }
    };

    const handleMouseLeave = () => setIsVisible(false);
    const handleMouseEnter = () => setIsVisible(true);

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('mouseleave', handleMouseLeave);
    document.addEventListener('mouseenter', handleMouseEnter);

    return () => {
      window.removeEventListener('resize', checkTouch);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('mouseleave', handleMouseLeave);
      document.removeEventListener('mouseenter', handleMouseEnter);
      document.body.classList.remove('has-custom-cursor');
    };
  }, [isVisible, mouseX, mouseY, triggerShutterAndFlash]);

  if (isTouchDevice || !isVisible || cursorVariant === 'hidden') {
    return null;
  }

  const isExpanded =
    cursorVariant === 'view' || cursorVariant === 'explore' || cursorVariant === 'drag';
  const isLink = cursorVariant === 'link';

  return (
    <div className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden">
      {/* Subtle Screen-Wide Camera Flash Pulse on Click */}
      <AnimatePresence>
        {screenFlashKey > 0 && (
          <motion.div
            key={screenFlashKey}
            initial={{ opacity: 0.22 }}
            animate={{ opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.22, ease: 'easeOut' }}
            className="fixed inset-0 bg-white pointer-events-none"
          />
        )}
      </AnimatePresence>

      {/* Localized Strobe Flashlight Burst at Click Coordinates */}
      <AnimatePresence>
        {flashBursts.map((burst) => (
          <motion.div
            key={burst.id}
            initial={{ opacity: 0.95, scale: 0.25 }}
            animate={{ opacity: 0, scale: 2.4 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.26, ease: 'easeOut' }}
            style={{
              left: burst.x,
              top: burst.y,
              background:
                'radial-gradient(circle, rgba(255,255,255,0.95) 0%, rgba(255,255,255,0.45) 35%, rgba(255,255,255,0) 70%)',
            }}
            className="fixed w-40 h-40 -translate-x-1/2 -translate-y-1/2 rounded-full pointer-events-none"
          />
        ))}
      </AnimatePresence>

      {/* Camera Cursor */}
      <motion.div
        style={{
          x: mouseX,
          y: mouseY,
        }}
        className="fixed top-0 left-0 -translate-x-1/2 -translate-y-1/2 will-change-transform pointer-events-none"
      >
        <motion.div
          animate={{
            scale: isPressed ? 0.84 : isExpanded ? 1.2 : isLink ? 1.12 : 1,
          }}
          transition={{
            type: 'spring',
            damping: 22,
            stiffness: 360,
            mass: 0.18,
          }}
          className="flex flex-col items-center justify-center gap-1.5"
        >
          {/* Monochrome Camera / Viewfinder Reticle SVG */}
          <div className="relative flex items-center justify-center">
            {isExpanded ? (
              <svg
                width="44"
                height="44"
                viewBox="0 0 44 44"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                {/* Viewfinder Corner Brackets */}
                <path d="M4 13V4H13" stroke="#F5F5F5" strokeWidth="1.5" />
                <path d="M31 4H40V13" stroke="#F5F5F5" strokeWidth="1.5" />
                <path d="M40 31V40H31" stroke="#F5F5F5" strokeWidth="1.5" />
                <path d="M13 40H4V31" stroke="#F5F5F5" strokeWidth="1.5" />
                {/* Center Crosshair */}
                <line x1="22" y1="17" x2="22" y2="27" stroke="#F5F5F5" strokeWidth="1.2" />
                <line x1="17" y1="22" x2="27" y2="22" stroke="#F5F5F5" strokeWidth="1.2" />
              </svg>
            ) : (
              <svg
                width="32"
                height="24"
                viewBox="0 0 34 26"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <rect
                  x="1.5"
                  y="5.5"
                  width="31"
                  height="19"
                  rx="2"
                  fill="rgba(11,11,11,0.9)"
                  stroke="#F5F5F5"
                  strokeWidth="1.3"
                />
                <path
                  d="M11 5.5L13 2H21L23 5.5"
                  fill="rgba(11,11,11,0.9)"
                  stroke="#F5F5F5"
                  strokeWidth="1.3"
                  strokeLinejoin="round"
                />
                <circle
                  cx="17"
                  cy="15"
                  r="6"
                  fill="rgba(20,20,20,0.95)"
                  stroke="#F5F5F5"
                  strokeWidth="1.3"
                />
                <circle cx="17" cy="15" r="2.5" stroke="#F5F5F5" strokeWidth="1" opacity="0.75" />
              </svg>
            )}
          </div>

          {isExpanded && (
            <motion.span
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="px-2 py-0.5 bg-[#0B0B0B] border border-[#303030] text-[9px] tracking-[0.16em] text-[#F5F5F5] uppercase select-none"
            >
              {cursorText || (cursorVariant === 'view' ? 'VIEW' : 'OPEN')}
            </motion.span>
          )}
        </motion.div>
      </motion.div>
    </div>
  );
};
