import React from 'react';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';

/**
 * Curated sequence of existing raw photographs from portfolioData.ts
 * used as the full-screen, multi-layered animated background across the site.
 * Zero stock/AI additions and zero baked-in UI elements.
 */
const BACKGROUND_SCENES = [
  {
    id: 'scene-landscapes',
    src: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?q=80&w=1600&auto=format&fit=crop',
    alt: 'Alpine Peaks',
    range: [0, 0.14, 0.24] as const,
    speed: 'slow' as const,
  },
  {
    id: 'scene-karakoram',
    src: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=1800&auto=format&fit=crop',
    alt: 'Karakoram Range',
    range: [0.12, 0.24, 0.38] as const,
    speed: 'medium' as const,
  },
  {
    id: 'scene-street',
    src: 'https://images.unsplash.com/photo-1477959858617-67f30bc75b82?q=80&w=1600&auto=format&fit=crop',
    alt: 'Golden Canyon Solitude',
    range: [0.28, 0.40, 0.54] as const,
    speed: 'fast' as const,
  },
  {
    id: 'scene-wildlife',
    src: 'https://images.unsplash.com/photo-1484406566174-9da000fda645?q=80&w=1600&auto=format&fit=crop',
    alt: 'Highland Stag',
    range: [0.44, 0.56, 0.68] as const,
    speed: 'medium' as const,
  },
  {
    id: 'scene-architecture',
    src: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?q=80&w=1600&auto=format&fit=crop',
    alt: 'Monolith in Carbon',
    range: [0.58, 0.70, 0.82] as const,
    speed: 'slow' as const,
  },
  {
    id: 'scene-automotive',
    src: 'https://images.unsplash.com/photo-1617788138017-80ad40651399?q=80&w=1800&auto=format&fit=crop',
    alt: 'Alpine Automotive Pass',
    range: [0.72, 0.84, 0.94] as const,
    speed: 'fast' as const,
  },
  {
    id: 'scene-dolomites',
    src: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?q=80&w=1800&auto=format&fit=crop',
    alt: 'Mist of the Dolomites',
    range: [0.82, 0.94, 1.0] as const,
    speed: 'medium' as const,
  },
];

interface ParallaxLayerProps {
  src: string;
  alt: string;
  range: readonly [number, number, number];
  speed: 'slow' | 'medium' | 'fast';
  index: number;
  smoothProgress: ReturnType<typeof useSpring>;
}

const ParallaxPhotoLayer: React.FC<ParallaxLayerProps> = ({
  src,
  alt,
  range,
  speed,
  index,
  smoothProgress,
}) => {
  const [start, peak, end] = range;

  // First scene starts visible at scroll 0; last scene stays visible at scroll 1
  const inputRange =
    index === 0
      ? [0, peak, end]
      : index === BACKGROUND_SCENES.length - 1
      ? [start, peak, 1]
      : [start, peak, end];

  const outputOpacity =
    index === 0
      ? [1, 1, 0]
      : index === BACKGROUND_SCENES.length - 1
      ? [0, 1, 1]
      : [0, 0.95, 0];

  const opacity = useTransform(smoothProgress, inputRange, outputOpacity);

  // Distinct parallax speeds per layer
  const yTravel = speed === 'slow' ? ['-2%', '2%'] : speed === 'medium' ? ['-5%', '5%'] : ['-9%', '9%'];
  const y = useTransform(smoothProgress, [0, 1], yTravel);

  const scaleTravel = speed === 'slow' ? [1.06, 1.1] : speed === 'medium' ? [1.08, 1.14] : [1.1, 1.05];
  const scale = useTransform(smoothProgress, [0, 1], scaleTravel);

  return (
    <motion.div
      style={{ opacity, y, scale }}
      className="absolute inset-[-6%] will-change-transform"
    >
      <img
        src={src}
        alt={alt}
        className="w-full h-full object-cover object-center filter brightness-[0.88] contrast-[1.06]"
        loading={index < 2 ? 'eager' : 'lazy'}
      />
    </motion.div>
  );
};

export const PhotographicBackground: React.FC = () => {
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 60,
    damping: 24,
    mass: 0.6,
  });

  // Secondary atmospheric depth floating photo layer moving faster for multi-plane parallax
  const secondaryY = useTransform(smoothProgress, [0, 1], ['6%', '-14%']);
  const secondaryX = useTransform(smoothProgress, [0, 1], ['-2%', '2%']);
  const secondaryOpacity = useTransform(
    smoothProgress,
    [0, 0.25, 0.5, 0.75, 1],
    [0.24, 0.3, 0.25, 0.3, 0.22]
  );

  // Tertiary subtle depth layer moving in counter-direction
  const tertiaryY = useTransform(smoothProgress, [0, 1], ['-8%', '10%']);
  const tertiaryOpacity = useTransform(smoothProgress, [0, 0.5, 1], [0.18, 0.24, 0.16]);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 z-0 pointer-events-none overflow-hidden bg-[#121212]"
    >
      {/* Primary Crossfading Photographic Layers */}
      {BACKGROUND_SCENES.map((scene, idx) => (
        <ParallaxPhotoLayer
          key={scene.id}
          src={scene.src}
          alt={scene.alt}
          range={scene.range}
          speed={scene.speed}
          index={idx}
          smoothProgress={smoothProgress}
        />
      ))}

      {/* Secondary Multi-Layer Depth Plane (Dolomites / Mist) */}
      <motion.div
        style={{ y: secondaryY, x: secondaryX, opacity: secondaryOpacity }}
        className="absolute inset-[-8%] mix-blend-screen will-change-transform"
      >
        <img
          src="https://images.unsplash.com/photo-1519681393784-d120267933ba?q=80&w=1800&auto=format&fit=crop"
          alt=""
          className="w-full h-full object-cover object-center filter contrast-110 saturate-75"
        />
      </motion.div>

      {/* Tertiary Depth Plane (Karakoram Peaks) */}
      <motion.div
        style={{ y: tertiaryY, opacity: tertiaryOpacity }}
        className="absolute inset-[-8%] mix-blend-soft-light will-change-transform"
      >
        <img
          src="https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=1800&auto=format&fit=crop"
          alt=""
          className="w-full h-full object-cover object-center"
        />
      </motion.div>

      {/* Light Editorial Readability Scrim (keeps raw photos clearly visible) */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/55 via-black/30 to-black/20" />
      <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-black/20 to-black/45" />
    </div>
  );
};
