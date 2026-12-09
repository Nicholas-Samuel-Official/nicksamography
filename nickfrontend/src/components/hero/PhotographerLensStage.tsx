import React from 'react';
import { motion, useTransform } from 'framer-motion';
import type { MotionValue } from 'framer-motion';

interface PhotographerLensStageProps {
  smoothProgress: MotionValue<number>;
  isCompact: boolean;
}

/**
 * Renders the photographer holding the Sony Alpha camera with a real
 * photographic Peak Design/Lowepro-style camera backpack at a 45-degree angle
 * using a true 1024x1024 alpha-masked PNG at 100% opacity and normal blend mode.
 */
export const PhotographerLensStage: React.FC<PhotographerLensStageProps> = ({
  smoothProgress,
  isCompact,
}) => {
  // Gradual zoom into photographer & camera (backpack moves in lockstep)
  const stageScale = useTransform(
    smoothProgress,
    [0, 0.14, 0.44, 0.74, 1],
    [1, 1, 1.16, 1.26, 1.22]
  );

  // Keep photographer & backpack 100% opaque during lens animation; fade before Booking
  const stageOpacity = useTransform(smoothProgress, [0, 0.72, 0.96], [1, 1, 0]);

  // Resting lens piece fades out cleanly as separation begins
  const restingLensOpacity = useTransform(smoothProgress, [0.06, 0.15], [1, 0]);

  // Internal optical components reveal smoothly as barrel slides forward
  const internalsOpacity = useTransform(smoothProgress, [0.08, 0.24, 0.72, 0.96], [0, 1, 1, 0]);

  // Responsive compact separation factor so lens stays inside 320px–430px mobile viewports
  const k = isCompact ? 0.34 : 1;

  // Smooth staggered separation along the 45-degree optical axis (-X, +Y)
  const mountX = useTransform(smoothProgress, [0.1, 0.42, 0.72], [0, -14 * k, -26 * k]);
  const mountY = useTransform(smoothProgress, [0.1, 0.42, 0.72], [0, 2 * k, 4 * k]);

  const rearGlassX = useTransform(smoothProgress, [0.1, 0.42, 0.72], [0, -34 * k, -68 * k]);
  const rearGlassY = useTransform(smoothProgress, [0.1, 0.42, 0.72], [0, 4 * k, 8 * k]);

  const apertureX = useTransform(smoothProgress, [0.09, 0.42, 0.72], [0, -56 * k, -112 * k]);
  const apertureY = useTransform(smoothProgress, [0.09, 0.42, 0.72], [0, 7 * k, 13 * k]);
  const apertureSpin = useTransform(smoothProgress, [0.09, 0.72], [0, 40]);

  const innerElem1X = useTransform(smoothProgress, [0.08, 0.42, 0.72], [0, -82 * k, -162 * k]);
  const innerElem1Y = useTransform(smoothProgress, [0.08, 0.42, 0.72], [0, 10 * k, 19 * k]);

  const innerElem2X = useTransform(smoothProgress, [0.07, 0.42, 0.72], [0, -108 * k, -210 * k]);
  const innerElem2Y = useTransform(smoothProgress, [0.07, 0.42, 0.72], [0, 13 * k, 25 * k]);

  const barrelX = useTransform(smoothProgress, [0.06, 0.42, 0.72], [0, -124 * k, -248 * k]);
  const barrelY = useTransform(smoothProgress, [0.06, 0.42, 0.72], [0, 15 * k, 29 * k]);

  const frontGlassX = useTransform(smoothProgress, [0.05, 0.42, 0.72], [0, -152 * k, -296 * k]);
  const frontGlassY = useTransform(smoothProgress, [0.05, 0.42, 0.72], [0, 18 * k, 34 * k]);

  const hoodX = useTransform(smoothProgress, [0.04, 0.42, 0.72], [0, -184 * k, -356 * k]);
  const hoodY = useTransform(smoothProgress, [0.04, 0.42, 0.72], [0, 22 * k, 41 * k]);

  const torsoFadeMask: React.CSSProperties = {
    maskImage: 'linear-gradient(to top, transparent 0%, black 16%, black 100%)',
    WebkitMaskImage: 'linear-gradient(to top, transparent 0%, black 16%, black 100%)',
  };

  return (
    <motion.div
      style={{ opacity: stageOpacity }}
      aria-hidden="true"
      className="absolute inset-0 z-[2] pointer-events-none flex items-start justify-center pt-14 pl-3 md:items-end md:justify-end md:pt-0 md:pl-0 md:pr-[1vw] lg:pr-[2vw] overflow-hidden"
    >
      {/* Soft radial depth shadow behind photographer & backpack */}
      <div
        className="absolute right-0 bottom-0 w-full md:w-[64%] h-full md:h-[92%] pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 64% 74% at 56% 42%, rgba(6,6,6,0.78) 0%, rgba(6,6,6,0.38) 50%, transparent 78%)',
        }}
      />

      {/* Unified 1024x1024 Square Stage (90vw upper-middle on mobile, 86vh right on desktop) */}
      <motion.div
        style={{ scale: stageScale, transformOrigin: '30% 42%' }}
        className="relative w-[90vw] max-w-[410px] translate-x-[3%] md:translate-x-0 md:w-auto md:max-w-none md:h-[86vh] md:max-h-[800px] aspect-square will-change-transform"
      >
        {/* 1. SOLID BASE PORTRAIT WITH INTEGRATED BACKPACK */}
        <div className="absolute inset-0" style={torsoFadeMask}>
          <img
            src="/images/nick-holding-camera-backpack.png"
            alt="Photographer holding Sony camera with camera backpack"
            className="w-full h-full object-cover filter grayscale contrast-[1.08] brightness-[1.08]"
            style={{
              clipPath:
                'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%, 0% 52%, 31% 49.5%, 33.5% 34.5%, 0% 32%)',
            }}
          />
        </div>

        {/* Resting lens bridge (visible 0-10% before barrel/hood split, zero seam) */}
        <motion.img
          src="/images/nick-holding-camera-backpack.png"
          alt=""
          style={{
            opacity: restingLensOpacity,
            clipPath: 'polygon(0% 32%, 33.5% 34.5%, 31% 49.5%, 0% 52%)',
          }}
          className="absolute inset-0 w-full h-full object-cover filter grayscale contrast-[1.08] brightness-[1.08]"
        />

        {/* 2. LENS MOUNT */}
        <motion.div
          style={{ x: mountX, y: mountY, opacity: internalsOpacity }}
          className="absolute left-[29.5%] top-[35.5%] w-[7.5%] h-[13.5%] flex items-center justify-center will-change-transform"
        >
          <div
            className="w-full h-full rounded-full border-[3px] border-neutral-300/90 bg-[#0b0b0c]"
            style={{ transform: 'perspective(600px) rotateY(-54deg) rotateZ(-5deg)' }}
          >
            <div className="w-full h-full rounded-full border border-white/40 scale-75" />
          </div>
        </motion.div>

        {/* 3. REAR OPTICAL GLASS ELEMENT */}
        <motion.div
          style={{ x: rearGlassX, y: rearGlassY, opacity: internalsOpacity }}
          className="absolute left-[26.8%] top-[35.6%] w-[7.4%] h-[13.2%] flex items-center justify-center will-change-transform"
        >
          <div
            className="w-full h-full rounded-full border border-white/55 shadow-[inset_0_0_12px_rgba(255,255,255,0.4)]"
            style={{
              transform: 'perspective(600px) rotateY(-54deg) rotateZ(-5deg)',
              background:
                'radial-gradient(circle at 35% 35%, rgba(255,255,255,0.55) 0%, rgba(170,180,195,0.28) 55%, rgba(16,16,20,0.75) 100%)',
            }}
          />
        </motion.div>

        {/* 4. APERTURE MECHANISM (9-Blade Iris) */}
        <motion.div
          style={{ x: apertureX, y: apertureY, opacity: internalsOpacity }}
          className="absolute left-[24%] top-[35.4%] w-[7.8%] h-[14%] flex items-center justify-center will-change-transform"
        >
          <motion.svg
            viewBox="0 0 100 100"
            style={{
              rotate: apertureSpin,
              transform: 'perspective(600px) rotateY(-54deg) rotateZ(-5deg)',
            }}
            className="w-full h-full"
          >
            <circle
              cx="50"
              cy="50"
              r="46"
              fill="rgba(16,16,18,0.94)"
              stroke="rgba(220,220,225,0.8)"
              strokeWidth="2.5"
            />
            {Array.from({ length: 9 }).map((_, i) => {
              const angle = (i * 360) / 9;
              return (
                <path
                  key={i}
                  d="M50 8 L76 34 L56 44 Z"
                  fill="rgba(45,48,54,0.95)"
                  stroke="rgba(255,255,255,0.35)"
                  strokeWidth="1"
                  transform={`rotate(${angle} 50 50)`}
                />
              );
            })}
            <circle cx="50" cy="50" r="14" fill="rgba(5,5,6,0.98)" stroke="rgba(255,255,255,0.28)" />
          </motion.svg>
        </motion.div>

        {/* 5A. INTERNAL OPTICAL ELEMENT 1 */}
        <motion.div
          style={{ x: innerElem1X, y: innerElem1Y, opacity: internalsOpacity }}
          className="absolute left-[21%] top-[35%] w-[8.4%] h-[15%] flex items-center justify-center will-change-transform"
        >
          <div
            className="w-full h-full rounded-full border-2 border-neutral-200/75"
            style={{
              transform: 'perspective(600px) rotateY(-54deg) rotateZ(-5deg)',
              background:
                'radial-gradient(circle at 32% 30%, rgba(255,255,255,0.68) 0%, rgba(185,195,210,0.3) 52%, rgba(14,14,18,0.75) 100%)',
            }}
          />
        </motion.div>

        {/* 5B. INTERNAL OPTICAL ELEMENT 2 */}
        <motion.div
          style={{ x: innerElem2X, y: innerElem2Y, opacity: internalsOpacity }}
          className="absolute left-[18%] top-[34.6%] w-[8.8%] h-[15.6%] flex items-center justify-center will-change-transform"
        >
          <div
            className="w-full h-full rounded-full border-2 border-white/70"
            style={{
              transform: 'perspective(600px) rotateY(-54deg) rotateZ(-5deg)',
              background:
                'radial-gradient(circle at 38% 32%, rgba(255,255,255,0.62) 0%, rgba(165,175,190,0.28) 56%, rgba(12,12,15,0.78) 100%)',
            }}
          />
        </motion.div>

        {/* 6. OUTER LENS BARREL (Photographic Cutout) */}
        <motion.div
          style={{ x: barrelX, y: barrelY }}
          className="absolute inset-0 will-change-transform"
        >
          <img
            src="/images/nick-holding-camera-backpack.png"
            alt=""
            className="w-full h-full object-cover filter grayscale contrast-[1.08] brightness-[1.08]"
            style={{
              clipPath: 'polygon(15% 33.8%, 33.5% 34.5%, 31% 49.5%, 14.5% 50.5%)',
            }}
          />
        </motion.div>

        {/* 7. FRONT OPTICAL GLASS ELEMENT */}
        <motion.div
          style={{ x: frontGlassX, y: frontGlassY, opacity: internalsOpacity }}
          className="absolute left-[11.5%] top-[33.8%] w-[9.6%] h-[17%] flex items-center justify-center will-change-transform"
        >
          <div
            className="w-full h-full rounded-full border-2 border-white/80"
            style={{
              transform: 'perspective(600px) rotateY(-54deg) rotateZ(-5deg)',
              background:
                'radial-gradient(circle at 34% 32%, rgba(255,255,255,0.75) 0%, rgba(200,210,225,0.32) 54%, rgba(10,10,14,0.78) 100%)',
            }}
          />
        </motion.div>

        {/* 8. LENS HOOD (Photographic Cutout) */}
        <motion.div
          style={{ x: hoodX, y: hoodY }}
          className="absolute inset-0 will-change-transform"
        >
          <img
            src="/images/nick-holding-camera-backpack.png"
            alt=""
            className="w-full h-full object-cover filter grayscale contrast-[1.08] brightness-[1.08]"
            style={{
              clipPath: 'polygon(1.5% 32.5%, 16% 33.5%, 15.5% 50.5%, 1.5% 52%)',
            }}
          />
        </motion.div>
      </motion.div>
    </motion.div>
  );
};
