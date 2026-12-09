import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView, useScroll, useTransform } from 'framer-motion';

function useReducedMotionPref(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return reduced;
}

/**
 * 1. Booking Scene: Miniature photographer sets up a tripod, adjusts camera,
 * takes a test shot (subtle flash) while a miniature client stands nearby.
 */
export const BookingMiniature: React.FC = () => {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.2 });
  const reduced = useReducedMotionPref();
  const active = inView && !reduced;

  return (
    <div ref={ref} aria-hidden="true" className="relative w-full max-w-[320px] h-24 select-none">
      <svg viewBox="0 0 320 96" className="w-full h-full overflow-visible">
        {/* Ground Baseline */}
        <line x1="0" y1="88" x2="320" y2="88" stroke="#303030" strokeWidth="1" />

        {/* Tripod Stand (legs unfold subtly on enter) */}
        <motion.g
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : { opacity: 0.4 }}
          transition={{ duration: 0.6 }}
        >
          <motion.line
            x1="120"
            y1="48"
            x2="104"
            y2="88"
            stroke="#999999"
            strokeWidth="1.5"
            animate={active ? { x2: [112, 104, 104] } : undefined}
            transition={{ duration: 1.6, repeat: Infinity, repeatDelay: 4 }}
          />
          <line x1="120" y1="48" x2="120" y2="88" stroke="#777777" strokeWidth="1.4" />
          <motion.line
            x1="120"
            y1="48"
            x2="136"
            y2="88"
            stroke="#999999"
            strokeWidth="1.5"
            animate={active ? { x2: [128, 136, 136] } : undefined}
            transition={{ duration: 1.6, repeat: Infinity, repeatDelay: 4 }}
          />
          {/* Camera on Tripod Head */}
          <motion.g
            style={{ originX: '120px', originY: '46px' }}
            animate={active ? { rotate: [-4, 2, -2, 0] } : undefined}
            transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
          >
            <rect x="112" y="38" width="16" height="10" rx="1.5" fill="#F5F5F5" />
            <rect x="128" y="40" width="9" height="6" fill="#D4D4D4" />
            <rect x="116" y="35" width="7" height="3" fill="#EAE8E3" />
          </motion.g>
        </motion.g>

        {/* Subtle Test-Shot Flash */}
        <motion.circle
          cx="140"
          cy="43"
          r="12"
          fill="#FFFFFF"
          initial={{ opacity: 0, scale: 0.4 }}
          animate={active ? { opacity: [0, 0.55, 0], scale: [0.4, 1.5, 0.4] } : { opacity: 0 }}
          transition={{ duration: 0.35, repeat: Infinity, repeatDelay: 4.2 }}
        />

        {/* Miniature Photographer Adjusting Camera */}
        <g transform="translate(76, 30)">
          {/* Legs */}
          <line x1="14" y1="32" x2="10" y2="58" stroke="#EAE8E3" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="18" y1="32" x2="22" y2="58" stroke="#D4D4D4" strokeWidth="2.4" strokeLinecap="round" />
          {/* Torso */}
          <path d="M10 14 L22 14 L20 33 L12 33 Z" fill="#F5F5F5" />
          {/* Head */}
          <circle cx="16" cy="8" r="5" fill="#EAE8E3" />
          {/* Articulated Arm reaching toward tripod camera */}
          <motion.path
            d="M19 17 L30 14 L38 13"
            fill="none"
            stroke="#EAE8E3"
            strokeWidth="2"
            strokeLinecap="round"
            animate={active ? { d: ['M19 17 L28 19 L34 16', 'M19 17 L30 14 L38 13', 'M19 17 L28 19 L34 16'] } : undefined}
            transition={{ duration: 3.6, repeat: Infinity, ease: 'easeInOut' }}
          />
        </g>

        {/* Miniature Client Standing Nearby */}
        <motion.g
          transform="translate(222, 30)"
          animate={active ? { y: [0, -1, 0] } : undefined}
          transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
        >
          <line x1="12" y1="33" x2="10" y2="58" stroke="#999999" strokeWidth="2.3" strokeLinecap="round" />
          <line x1="17" y1="33" x2="19" y2="58" stroke="#999999" strokeWidth="2.3" strokeLinecap="round" />
          <path d="M9 14 L20 14 L18 34 L11 34 Z" fill="#B5B5B5" />
          <circle cx="14.5" cy="8" r="4.8" fill="#CCCCCC" />
          <motion.line
            x1="10"
            y1="17"
            x2="6"
            y2="31"
            stroke="#B5B5B5"
            strokeWidth="2"
            strokeLinecap="round"
            animate={active ? { x2: [6, 8, 6] } : undefined}
            transition={{ duration: 3.4, repeat: Infinity }}
          />
        </motion.g>
      </svg>
    </div>
  );
};

/**
 * 2. Portrait Scene: Miniature photographer shoots a fashion model who subtly shifts poses,
 * with occasional subtle camera flash.
 */
export const PortraitMiniature: React.FC = () => {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.2 });
  const reduced = useReducedMotionPref();
  const active = inView && !reduced;

  return (
    <div ref={ref} aria-hidden="true" className="relative w-56 h-20 select-none">
      <svg viewBox="0 0 240 84" className="w-full h-full overflow-visible">
        <line x1="0" y1="78" x2="240" y2="78" stroke="#303030" strokeWidth="1" />

        {/* Photographer adjusting stance */}
        <motion.g
          transform="translate(36, 22)"
          animate={active ? { x: [36, 42, 36] } : undefined}
          transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
        >
          <line x1="12" y1="32" x2="8" y2="56" stroke="#EAE8E3" strokeWidth="2.3" strokeLinecap="round" />
          <line x1="17" y1="32" x2="22" y2="56" stroke="#D4D4D4" strokeWidth="2.3" strokeLinecap="round" />
          <path d="M9 14 L20 14 L18 33 L11 33 Z" fill="#F5F5F5" />
          <circle cx="15" cy="8" r="4.8" fill="#EAE8E3" />
          {/* Camera raised to eye */}
          <rect x="19" y="7" width="9" height="6" rx="1" fill="#EAE8E3" />
          <rect x="28" y="8" width="6" height="4" fill="#B5B5B5" />
          {/* Subtle Flash */}
          <motion.circle
            cx="36"
            cy="10"
            r="11"
            fill="#FFFFFF"
            initial={{ opacity: 0 }}
            animate={active ? { opacity: [0, 0.5, 0] } : { opacity: 0 }}
            transition={{ duration: 0.3, repeat: Infinity, repeatDelay: 3.8 }}
          />
        </motion.g>

        {/* Fashion Model changing poses */}
        <g transform="translate(172, 20)">
          <line x1="12" y1="34" x2="9" y2="58" stroke="#CCCCCC" strokeWidth="2.1" strokeLinecap="round" />
          <motion.line
            x1="16"
            y1="34"
            x2="20"
            y2="58"
            stroke="#CCCCCC"
            strokeWidth="2.1"
            strokeLinecap="round"
            animate={active ? { x2: [20, 17, 21] } : undefined}
            transition={{ duration: 3.8, repeat: Infinity }}
          />
          <path d="M9 14 L19 14 L17 35 L11 35 Z" fill="#EAE8E3" />
          <circle cx="14" cy="8" r="4.6" fill="#F5F5F5" />
          {/* Pose Arm */}
          <motion.path
            d="M10 16 L4 22 L8 10"
            fill="none"
            stroke="#EAE8E3"
            strokeWidth="1.8"
            strokeLinecap="round"
            animate={
              active
                ? { d: ['M10 16 L4 22 L8 10', 'M10 16 L6 28 L5 33', 'M10 16 L4 22 L8 10'] }
                : undefined
            }
            transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
          />
        </g>
      </svg>
    </div>
  );
};

/**
 * 3. Automotive Scene: Miniature sports car drives along track with rotating spoked wheels
 * while a crouching miniature photographer pans with his camera.
 */
export const AutomotiveMiniature: React.FC = () => {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.2 });
  const reduced = useReducedMotionPref();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });

  const carX = useTransform(scrollYProgress, [0, 1], [18, 175]);
  const wheelSpin = useTransform(scrollYProgress, [0, 1], [0, 540]);
  const panAngle = useTransform(scrollYProgress, [0, 1], [-12, 14]);

  return (
    <div ref={ref} aria-hidden="true" className="relative w-72 h-20 select-none">
      <svg viewBox="0 0 288 80" className="w-full h-full overflow-visible">
        <line x1="0" y1="72" x2="288" y2="72" stroke="#303030" strokeWidth="1" />

        {/* Crouching Photographer Panning */}
        <motion.g
          transform="translate(18, 32)"
          style={!reduced ? { rotate: panAngle, originX: '14px', originY: '36px' } : undefined}
        >
          <path d="M8 26 L4 40 M16 26 L22 40" stroke="#EAE8E3" strokeWidth="2.3" strokeLinecap="round" />
          <path d="M7 14 L18 14 L16 27 L8 27 Z" fill="#F5F5F5" />
          <circle cx="13" cy="8" r="4.5" fill="#EAE8E3" />
          <rect x="17" y="9" width="11" height="5" fill="#D4D4D4" />
        </motion.g>

        {/* Moving Sports Car with Rotating Spoked Wheels */}
        <motion.g
          style={!reduced && inView ? { x: carX } : { x: 110 }}
          transform="translate(0, 44)"
        >
          {/* Sleek Coupe Silhouette */}
          <path
            d="M4 20 L12 12 L32 8 L54 9 L72 15 L84 18 L84 23 L4 23 Z"
            fill="#EAE8E3"
          />
          <path d="M26 10 L48 10 L58 15 L22 15 Z" fill="#141414" />

          {/* Rear Wheel */}
          <motion.g
            style={!reduced ? { rotate: wheelSpin, originX: '20px', originY: '23px' } : undefined}
          >
            <circle cx="20" cy="23" r="6.5" fill="#0B0B0B" stroke="#F5F5F5" strokeWidth="1.5" />
            <line x1="14" y1="23" x2="26" y2="23" stroke="#999999" strokeWidth="1" />
            <line x1="20" y1="17" x2="20" y2="29" stroke="#999999" strokeWidth="1" />
          </motion.g>

          {/* Front Wheel */}
          <motion.g
            style={!reduced ? { rotate: wheelSpin, originX: '68px', originY: '23px' } : undefined}
          >
            <circle cx="68" cy="23" r="6.5" fill="#0B0B0B" stroke="#F5F5F5" strokeWidth="1.5" />
            <line x1="62" y1="23" x2="74" y2="23" stroke="#999999" strokeWidth="1" />
            <line x1="68" y1="17" x2="68" y2="29" stroke="#999999" strokeWidth="1" />
          </motion.g>
        </motion.g>
      </svg>
    </div>
  );
};

/**
 * 4. Wildlife Scene: Kneeling photographer with telephoto lens tracking a slowly moving deer.
 */
export const WildlifeMiniature: React.FC = () => {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.2 });
  const reduced = useReducedMotionPref();
  const active = inView && !reduced;

  return (
    <div ref={ref} aria-hidden="true" className="relative w-64 h-20 select-none">
      <svg viewBox="0 0 256 80" className="w-full h-full overflow-visible">
        <line x1="0" y1="72" x2="256" y2="72" stroke="#303030" strokeWidth="1" />

        {/* Kneeling Photographer with Telephoto */}
        <g transform="translate(24, 30)">
          <path d="M10 26 L4 42 M16 26 L22 42" stroke="#EAE8E3" strokeWidth="2.3" strokeLinecap="round" />
          <path d="M8 14 L18 14 L16 27 L9 27 Z" fill="#F5F5F5" />
          <circle cx="13" cy="8" r="4.6" fill="#EAE8E3" />
          <motion.g
            style={{ originX: '18px', originY: '12px' }}
            animate={active ? { rotate: [-4, 3, -4] } : undefined}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
          >
            <rect x="17" y="9" width="22" height="5" fill="#D4D4D4" />
            <line x1="31" y1="14" x2="31" y2="42" stroke="#777777" strokeWidth="1.2" />
          </motion.g>
        </g>

        {/* Slowly Moving Miniature Deer */}
        <motion.g
          transform="translate(168, 28)"
          animate={active ? { x: [168, 182, 168] } : undefined}
          transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
        >
          {/* Deer Body */}
          <ellipse cx="18" cy="24" rx="12" ry="6" fill="#CCCCCC" />
          {/* Legs */}
          <motion.line
            x1="10"
            y1="28"
            x2="8"
            y2="44"
            stroke="#CCCCCC"
            strokeWidth="1.8"
            animate={active ? { x2: [8, 12, 8] } : undefined}
            transition={{ duration: 1.8, repeat: Infinity }}
          />
          <line x1="14" y1="28" x2="14" y2="44" stroke="#999999" strokeWidth="1.6" />
          <motion.line
            x1="24"
            y1="28"
            x2="26"
            y2="44"
            stroke="#CCCCCC"
            strokeWidth="1.8"
            animate={active ? { x2: [26, 22, 26] } : undefined}
            transition={{ duration: 1.8, repeat: Infinity }}
          />
          {/* Neck & Antlers */}
          <motion.g
            style={{ originX: '26px', originY: '22px' }}
            animate={active ? { rotate: [0, 12, 0] } : undefined}
            transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
          >
            <line x1="26" y1="22" x2="31" y2="10" stroke="#CCCCCC" strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="33" cy="9" r="3.2" fill="#EAE8E3" />
            <path d="M31 6 L29 1 M31 4 L34 1" stroke="#EAE8E3" strokeWidth="1.1" />
          </motion.g>
        </motion.g>
      </svg>
    </div>
  );
};

/**
 * 5. Landscape Scene: Miniature photographer walks along terrain ridge, opens tripod & frames horizon.
 */
export const LandscapeMiniature: React.FC = () => {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.2 });
  const reduced = useReducedMotionPref();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const walkX = useTransform(scrollYProgress, [0, 0.6, 1], [16, 120, 132]);
  const legSwing = useTransform(scrollYProgress, [0, 0.5], [-6, 6]);

  return (
    <div ref={ref} aria-hidden="true" className="relative w-64 h-20 select-none">
      <svg viewBox="0 0 256 80" className="w-full h-full overflow-visible">
        {/* Subtle Mountain Ridge Terrain */}
        <path d="M0 72 L70 64 L145 68 L256 60" fill="none" stroke="#303030" strokeWidth="1.2" />

        <motion.g style={!reduced && inView ? { x: walkX } : { x: 110 }} transform="translate(0, 14)">
          {/* Tripod */}
          <line x1="34" y1="28" x2="26" y2="54" stroke="#888888" strokeWidth="1.3" />
          <line x1="34" y1="28" x2="42" y2="54" stroke="#888888" strokeWidth="1.3" />
          <rect x="29" y="23" width="10" height="6" fill="#EAE8E3" />

          {/* Photographer */}
          <motion.line
            x1="12"
            y1="32"
            x2="8"
            y2="54"
            stroke="#EAE8E3"
            strokeWidth="2.2"
            style={!reduced ? { originX: '12px', originY: '32px', rotate: legSwing } : undefined}
          />
          <line x1="16" y1="32" x2="18" y2="54" stroke="#CCCCCC" strokeWidth="2.2" />
          <path d="M9 14 L19 14 L17 33 L11 33 Z" fill="#F5F5F5" />
          <circle cx="14" cy="8" r="4.6" fill="#EAE8E3" />
          <line x1="17" y1="16" x2="28" y2="25" stroke="#EAE8E3" strokeWidth="1.8" />
        </motion.g>
      </svg>
    </div>
  );
};

/**
 * 6. Street Scene: Miniature photographer & small pedestrians walking naturally in opposite directions.
 */
export const StreetMiniature: React.FC = () => {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.2 });
  const reduced = useReducedMotionPref();
  const active = inView && !reduced;

  return (
    <div ref={ref} aria-hidden="true" className="relative w-64 h-20 select-none">
      <svg viewBox="0 0 256 80" className="w-full h-full overflow-visible">
        <line x1="0" y1="72" x2="256" y2="72" stroke="#303030" strokeWidth="1" />

        {/* Pedestrian 1 walking right */}
        <motion.g
          transform="translate(20, 22)"
          animate={active ? { x: [20, 190, 20] } : undefined}
          transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
        >
          <line x1="10" y1="28" x2="7" y2="50" stroke="#777777" strokeWidth="2" />
          <line x1="14" y1="28" x2="17" y2="50" stroke="#777777" strokeWidth="2" />
          <path d="M8 12 L16 12 L15 29 L9 29 Z" fill="#888888" />
          <circle cx="12" cy="7" r="4" fill="#999999" />
        </motion.g>

        {/* Street Photographer walking left & snapping */}
        <motion.g
          transform="translate(180, 20)"
          animate={active ? { x: [180, 70, 180] } : undefined}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
        >
          <line x1="12" y1="30" x2="8" y2="52" stroke="#EAE8E3" strokeWidth="2.3" />
          <line x1="16" y1="30" x2="20" y2="52" stroke="#CCCCCC" strokeWidth="2.3" />
          <path d="M9 13 L19 13 L17 31 L11 31 Z" fill="#F5F5F5" />
          <circle cx="14" cy="7" r="4.5" fill="#EAE8E3" />
          <rect x="3" y="8" width="7" height="5" fill="#D4D4D4" />
        </motion.g>
      </svg>
    </div>
  );
};

/**
 * 7. Architecture Scene: Miniature photographer tilts camera upward toward geometric facade.
 */
export const ArchitectureMiniature: React.FC = () => {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.2 });
  const reduced = useReducedMotionPref();
  const active = inView && !reduced;

  return (
    <div ref={ref} aria-hidden="true" className="relative w-56 h-20 select-none">
      <svg viewBox="0 0 224 80" className="w-full h-full overflow-visible">
        <line x1="0" y1="72" x2="224" y2="72" stroke="#303030" strokeWidth="1" />

        {/* Architectural Facade Corner */}
        <rect x="160" y="6" width="38" height="66" fill="none" stroke="#555555" strokeWidth="1.2" />
        <line x1="170" y1="6" x2="170" y2="72" stroke="#303030" strokeWidth="1" />
        <line x1="184" y1="6" x2="184" y2="72" stroke="#303030" strokeWidth="1" />

        {/* Photographer Tilting Camera Upward */}
        <g transform="translate(54, 22)">
          <line x1="12" y1="30" x2="9" y2="50" stroke="#EAE8E3" strokeWidth="2.3" />
          <line x1="16" y1="30" x2="20" y2="50" stroke="#CCCCCC" strokeWidth="2.3" />
          <path d="M9 13 L19 13 L17 31 L11 31 Z" fill="#F5F5F5" />
          <motion.g
            style={{ originX: '14px', originY: '12px' }}
            animate={active ? { rotate: [-18, -28, -18] } : { rotate: -22 }}
            transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
          >
            <circle cx="14" cy="7" r="4.5" fill="#EAE8E3" />
            <rect x="18" y="6" width="9" height="6" fill="#D4D4D4" />
          </motion.g>
        </g>
      </svg>
    </div>
  );
};

/**
 * 8. Contact Scene: Miniature photographer packs camera into bag and walks away.
 */
export const ContactMiniature: React.FC = () => {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.2 });
  const reduced = useReducedMotionPref();
  const active = inView && !reduced;

  return (
    <div ref={ref} aria-hidden="true" className="relative w-64 h-20 select-none">
      <svg viewBox="0 0 256 80" className="w-full h-full overflow-visible">
        <line x1="0" y1="72" x2="256" y2="72" stroke="#303030" strokeWidth="1" />

        {/* Photographer with Shoulder Camera Bag Walking Away */}
        <motion.g
          transform="translate(24, 20)"
          animate={active ? { x: [24, 180], opacity: [1, 1, 0.2] } : undefined}
          transition={{ duration: 8, repeat: Infinity, repeatDelay: 2, ease: 'easeInOut' }}
        >
          <motion.line
            x1="12"
            y1="30"
            x2="8"
            y2="52"
            stroke="#EAE8E3"
            strokeWidth="2.3"
            animate={active ? { x2: [8, 16, 8] } : undefined}
            transition={{ duration: 0.9, repeat: Infinity }}
          />
          <motion.line
            x1="16"
            y1="30"
            x2="20"
            y2="52"
            stroke="#CCCCCC"
            strokeWidth="2.3"
            animate={active ? { x2: [20, 12, 20] } : undefined}
            transition={{ duration: 0.9, repeat: Infinity }}
          />
          <path d="M9 13 L19 13 L17 31 L11 31 Z" fill="#F5F5F5" />
          <circle cx="14" cy="7" r="4.6" fill="#EAE8E3" />
          {/* Camera Bag slung at side */}
          <rect x="4" y="21" width="9" height="8" rx="1" fill="#999999" stroke="#303030" />
        </motion.g>
      </svg>
    </div>
  );
};
