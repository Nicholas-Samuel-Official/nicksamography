import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView, useMotionValue, useTransform } from 'framer-motion';
import type { MotionValue } from 'framer-motion';

interface HeroMiniatureStudioProps {
  smoothProgress?: MotionValue<number>;
  variant?: 'hero' | 'booking-mobile';
}

/**
 * Miniature animated photography studio.
 * - 'hero': centered at bottom of Hero on desktop (hidden on mobile).
 * - 'booking-mobile': placed at the beginning of Booking on mobile only.
 */
export const HeroMiniatureStudio: React.FC<HeroMiniatureStudioProps> = ({
  smoothProgress,
  variant = 'hero',
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { amount: 0.15 });
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  const active = inView && !reduced;

  // Scroll-driven depth parallax & fade-out before Booking (hero variant only)
  const zeroMotion = useMotionValue(0);
  const activeScroll = smoothProgress ?? zeroMotion;
  const fallbackScroll = useTransform(activeScroll, [0, 1], [0, -32]);
  const fallbackOpacity = useTransform(activeScroll, [0, 0.68, 0.94], [1, 1, 0]);

  const wrapperClass =
    variant === 'booking-mobile'
      ? 'md:hidden w-full max-w-[260px] mb-6 pointer-events-none select-none'
      : 'hidden md:block absolute left-1/2 -translate-x-1/2 bottom-14 z-[3] w-[19vw] min-w-[235px] max-w-[300px] pointer-events-none select-none will-change-transform';

  return (
    <motion.div
      ref={ref}
      style={
        variant === 'hero' && smoothProgress
          ? { y: fallbackScroll, opacity: fallbackOpacity }
          : undefined
      }
      aria-hidden="true"
      className={wrapperClass}
    >
      <svg viewBox="0 0 320 155" className="w-full h-auto overflow-visible">
        <defs>
          {/* Seamless Backdrop Sweep Gradient */}
          <linearGradient id="seamlessSweep" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#D6D4CE" stopOpacity="0.92" />
            <stop offset="62%" stopColor="#EAE8E3" stopOpacity="0.96" />
            <stop offset="86%" stopColor="#B8B6B0" stopOpacity="0.88" />
            <stop offset="100%" stopColor="#0B0B0B" stopOpacity="0" />
          </linearGradient>

          {/* Softbox Light Cone */}
          <linearGradient id="softboxBeam" x1="0%" y1="0%" x2="100%" y2="40%">
            <stop offset="0%" stopColor="#F5F5F5" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#F5F5F5" stopOpacity="0" />
          </linearGradient>

          {/* Realistic Contact Shadow */}
          <radialGradient id="contactShadow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#000000" stopOpacity="0.78" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Studio Floor Plane Shadow */}
        <ellipse cx="170" cy="138" rx="145" ry="12" fill="url(#contactShadow)" />

        {/* 1. CURVED WHITE SEAMLESS STUDIO BACKDROP (Stationary) */}
        <g>
          {/* Backdrop Support Crossbar & Stands */}
          <line x1="205" y1="14" x2="205" y2="134" stroke="#444444" strokeWidth="1.4" />
          <line x1="305" y1="14" x2="305" y2="134" stroke="#444444" strokeWidth="1.4" />
          <line x1="202" y1="14" x2="308" y2="14" stroke="#555555" strokeWidth="1.8" />
          {/* Curved Seamless Paper Roll */}
          <path
            d="M210 15 L300 15 L300 112 Q300 132 284 136 L204 136 Q210 128 210 108 Z"
            fill="url(#seamlessSweep)"
          />
        </g>

        {/* 2. EQUIPMENT CASE (Stationary, Left) */}
        <g transform="translate(22, 118)">
          <ellipse cx="14" cy="18" rx="16" ry="3.5" fill="url(#contactShadow)" />
          <rect x="2" y="4" width="24" height="14" rx="1.5" fill="#1C1C1E" stroke="#4A4A4E" strokeWidth="0.9" />
          <line x1="6" y1="4" x2="6" y2="18" stroke="#2E2E32" strokeWidth="1" />
          <line x1="22" y1="4" x2="22" y2="18" stroke="#2E2E32" strokeWidth="1" />
          <rect x="10" y="1.5" width="8" height="2.5" rx="0.8" fill="none" stroke="#555555" strokeWidth="1" />
        </g>

        {/* 3. SMALL TRIPOD (Stationary) */}
        <g transform="translate(66, 94)">
          <ellipse cx="10" cy="43" rx="11" ry="2.5" fill="url(#contactShadow)" />
          <line x1="10" y1="8" x2="2" y2="42" stroke="#777777" strokeWidth="1.2" />
          <line x1="10" y1="8" x2="10" y2="43" stroke="#5E5E5E" strokeWidth="1.1" />
          <line x1="10" y1="8" x2="18" y2="42" stroke="#777777" strokeWidth="1.2" />
          <rect x="6" y="4" width="8" height="4" fill="#A0A0A0" />
        </g>

        {/* 4. STUDIO SOFTBOX LIGHT 1 (Left Key Light — Stationary) */}
        <g transform="translate(102, 26)">
          <ellipse cx="12" cy="111" rx="14" ry="3" fill="url(#contactShadow)" />
          {/* Stand & Legs */}
          <line x1="12" y1="30" x2="12" y2="110" stroke="#666666" strokeWidth="1.4" />
          <line x1="12" y1="96" x2="2" y2="111" stroke="#666666" strokeWidth="1.2" />
          <line x1="12" y1="96" x2="22" y2="111" stroke="#666666" strokeWidth="1.2" />
          {/* Softbox Housing & Luminous Diffuser */}
          <polygon points="0,12 18,4 28,28 10,36" fill="#18181A" stroke="#444444" strokeWidth="0.9" />
          <polygon points="18,4 28,28 24,30 14,6" fill="#EAE8E3" />
          {/* Subtle Light Beam toward Model */}
          <polygon points="24,6 155,34 155,108 22,30" fill="url(#softboxBeam)" />
        </g>

        {/* 5. STUDIO SOFTBOX LIGHT 2 (Right Fill Light — Stationary) */}
        <g transform="translate(284, 34)">
          <ellipse cx="12" cy="103" rx="12" ry="2.8" fill="url(#contactShadow)" />
          <line x1="12" y1="28" x2="12" y2="102" stroke="#5A5A5A" strokeWidth="1.3" />
          <line x1="12" y1="90" x2="3" y2="103" stroke="#5A5A5A" strokeWidth="1.1" />
          <line x1="12" y1="90" x2="21" y2="103" stroke="#5A5A5A" strokeWidth="1.1" />
          <polygon points="24,10 6,4 -2,26 16,32" fill="#18181A" stroke="#444444" strokeWidth="0.9" />
          <polygon points="6,4 -2,26 2,28 10,6" fill="#D4D2CC" />
        </g>

        {/* 6. ARTICULATED MINIATURE FASHION MODEL ON SEAMLESS BACKDROP */}
        <g transform="translate(242, 66)">
          <ellipse cx="14" cy="68" rx="12" ry="3" fill="url(#contactShadow)" />
          {/* Left & Right Legs (Subtle stance shift) */}
          <motion.line
            x1="12"
            y1="40"
            x2="9"
            y2="67"
            stroke="#1C1C1E"
            strokeWidth="2.5"
            strokeLinecap="round"
            animate={active ? { x2: [9, 7, 10, 9] } : undefined}
            transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
          />
          <motion.line
            x1="16"
            y1="40"
            x2="19"
            y2="67"
            stroke="#141416"
            strokeWidth="2.5"
            strokeLinecap="round"
            animate={active ? { x2: [19, 21, 18, 19] } : undefined}
            transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
          />
          {/* Editorial Silhouette Torso & Coat */}
          <motion.path
            d="M9 15 L19 15 L22 42 L6 42 Z"
            fill="#141416"
            animate={
              active
                ? {
                    d: [
                      'M9 15 L19 15 L22 42 L6 42 Z',
                      'M10 15 L20 15 L21 42 L7 42 Z',
                      'M8 15 L18 15 L22 42 L6 42 Z',
                      'M9 15 L19 15 L22 42 L6 42 Z',
                    ],
                  }
                : undefined
            }
            transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
          />
          {/* Head & Hair */}
          <motion.g
            animate={active ? { y: [0, -0.6, 0.4, 0], rotate: [0, -4, 3, 0] } : undefined}
            style={{ originX: '14px', originY: '14px' }}
            transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
          >
            <circle cx="14" cy="8.5" r="4.5" fill="#1C1C1E" />
            <path d="M10 7 Q14 3 19 8 Q18 13 15 12" fill="#0E0E10" />
          </motion.g>
          {/* Posing Arm (changes pose smoothly) */}
          <motion.path
            d="M10 17 L4 24 L8 31"
            fill="none"
            stroke="#1C1C1E"
            strokeWidth="2.1"
            strokeLinecap="round"
            strokeLinejoin="round"
            animate={
              active
                ? {
                    d: [
                      'M10 17 L4 24 L8 31',
                      'M10 17 L3 14 L7 9',
                      'M10 17 L6 26 L12 28',
                      'M10 17 L4 24 L8 31',
                    ],
                  }
                : undefined
            }
            transition={{ duration: 12, repeat: Infinity, ease: 'easeInOut' }}
          />
        </g>

        {/* 7. ARTICULATED MINIATURE PHOTOGRAPHER (Walks -> Raises Camera -> Crouches -> Flash -> Checks LCD) */}
        <motion.g
          animate={
            active
              ? {
                  // Walks from left (78) towards model (132), adjusts angle (144), stays, returns smoothly
                  x: [78, 128, 134, 142, 142, 134, 78],
                }
              : { x: 128 }
          }
          transition={{
            duration: 14,
            times: [0, 0.22, 0.36, 0.55, 0.72, 0.86, 1],
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        >
          {/* Contact Shadow */}
          <ellipse cx="14" cy="136" rx="11" ry="2.8" fill="url(#contactShadow)" />

          {/* Left Leg (stride & crouch knee bend) */}
          <motion.path
            d="M11 104 L9 120 L7 135"
            fill="none"
            stroke="#DCDAD4"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            animate={
              active
                ? {
                    d: [
                      'M11 104 L14 119 L16 135',
                      'M11 104 L8 119 L6 135',
                      'M11 104 L9 120 L7 135',
                      'M11 112 L5 123 L7 135',
                      'M11 104 L9 120 L7 135',
                      'M11 104 L14 119 L16 135',
                      'M11 104 L14 119 L16 135',
                    ],
                  }
                : undefined
            }
            transition={{
              duration: 14,
              times: [0, 0.12, 0.22, 0.55, 0.72, 0.88, 1],
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />

          {/* Right Leg (stride & crouch knee bend) */}
          <motion.path
            d="M16 104 L18 120 L20 135"
            fill="none"
            stroke="#B8B6B0"
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
            animate={
              active
                ? {
                    d: [
                      'M16 104 L12 119 L10 135',
                      'M16 104 L19 119 L21 135',
                      'M16 104 L18 120 L20 135',
                      'M16 112 L21 123 L19 135',
                      'M16 104 L18 120 L20 135',
                      'M16 104 L12 119 L10 135',
                      'M16 104 L12 119 L10 135',
                    ],
                  }
                : undefined
            }
            transition={{
              duration: 14,
              times: [0, 0.12, 0.22, 0.55, 0.72, 0.88, 1],
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          />

          {/* Upper Body Group (lowers smoothly during crouch at t=0.55) */}
          <motion.g
            animate={active ? { y: [0, 0, 0, 8, 0, 0, 0] } : undefined}
            transition={{
              duration: 14,
              times: [0, 0.22, 0.36, 0.55, 0.72, 0.86, 1],
              repeat: Infinity,
              ease: 'easeInOut',
            }}
          >
            {/* Torso */}
            <path d="M8 82 L19 82 L18 105 L9 105 Z" fill="#EAE8E3" />

            {/* Head (tilts down at t=0.72 to check camera LCD display) */}
            <motion.circle
              cx="14"
              cy="75.5"
              r="4.7"
              fill="#F5F5F5"
              animate={active ? { cy: [75.5, 75.5, 75.5, 76, 77.5, 75.5, 75.5] } : undefined}
              transition={{
                duration: 14,
                times: [0, 0.22, 0.36, 0.55, 0.72, 0.86, 1],
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            />

            {/* Articulated Arm & Camera (at side walking -> raised to eye -> angled -> lowered to check LCD) */}
            <motion.g
              animate={
                active
                  ? {
                      y: [11, 11, 0, 1, 7, 11, 11],
                      rotate: [0, 0, -2, -4, 6, 0, 0],
                    }
                  : undefined
              }
              style={{ originX: '14px', originY: '84px' }}
              transition={{
                duration: 14,
                times: [0, 0.22, 0.34, 0.55, 0.72, 0.86, 1],
                repeat: Infinity,
                ease: 'easeInOut',
              }}
            >
              <path
                d="M17 85 L22 86 L23 78"
                fill="none"
                stroke="#DCDAD4"
                strokeWidth="2.1"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Professional Camera & Lens */}
              <rect x="20" y="73" width="9" height="6" rx="1" fill="#EAE8E3" />
              <rect x="29" y="74" width="6.5" height="4" fill="#999999" />
            </motion.g>

            {/* Subtle Studio Camera Flash during capture (t=0.58) */}
            <motion.circle
              cx="37"
              cy="76"
              r="14"
              fill="#FFFFFF"
              animate={
                active
                  ? {
                      opacity: [0, 0, 0, 0.65, 0, 0, 0],
                      scale: [0.4, 0.4, 0.4, 1.5, 0.4, 0.4, 0.4],
                    }
                  : { opacity: 0 }
              }
              transition={{
                duration: 14,
                times: [0, 0.55, 0.57, 0.585, 0.61, 0.9, 1],
                repeat: Infinity,
                ease: 'easeOut',
              }}
            />
          </motion.g>
        </motion.g>
      </svg>
    </motion.div>
  );
};
