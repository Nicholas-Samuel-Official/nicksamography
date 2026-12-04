import React, { useState } from 'react';
import { motion, useMotionValue, useTransform } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { BlurText } from '../reactbits/BlurText';
import { Magnet } from '../reactbits/Magnet';
import { useCursor } from '../../context/CursorContext';

interface HeroProps {
  onExploreClick: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onExploreClick }) => {
  const { setCursor, resetCursor } = useCursor();
  const [bgLoaded, setBgLoaded] = useState(false);

  // Subtle Mouse Parallax
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const parallaxX = useTransform(mouseX, [-500, 500], [-12, 12]);
  const parallaxY = useTransform(mouseY, [-500, 500], [-8, 8]);
  const silhouetteX = useTransform(mouseX, [-500, 500], [15, -15]);
  const silhouetteY = useTransform(mouseY, [-500, 500], [8, -8]);

  const handleMouseMove = (e: React.MouseEvent) => {
    const { clientX, clientY } = e;
    const centerX = window.innerWidth / 2;
    const centerY = window.innerHeight / 2;
    mouseX.set(clientX - centerX);
    mouseY.set(clientY - centerY);
  };

  return (
    <section
      id="home"
      onMouseMove={handleMouseMove}
      className="relative w-full min-h-screen flex items-center justify-between overflow-hidden bg-[#050505] select-none"
    >
      {/* Background Mountain Photo with Slow Cinematic Zoom & Vignette */}
      <motion.div
        style={{ x: parallaxX, y: parallaxY }}
        className="absolute inset-0 z-0 scale-105 will-change-transform"
      >
        <img
          src="/images/reference-hero.jpg"
          alt="Cinematic Mountain Landscape"
          onLoad={() => setBgLoaded(true)}
          className={`w-full h-full object-cover object-center filter brightness-[0.7] contrast-[1.12] transition-opacity duration-1000 ${
            bgLoaded ? 'opacity-100' : 'opacity-0'
          }`}
        />
        {/* Cinematic Vignettes & Gradients */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#080808] via-transparent to-[#080808]/70" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#080808]/90 via-[#080808]/40 to-transparent" />
        <div className="absolute inset-0 bg-black/30" />
      </motion.div>

      {/* Floating subtle fog particles / light rays */}
      <div className="absolute inset-0 z-[1] pointer-events-none opacity-25 mix-blend-screen bg-radial-gradient from-white/10 via-transparent to-transparent" />

      {/* Hero Main Content Grid */}
      <div className="relative z-10 max-w-7xl w-full mx-auto px-6 md:px-10 pt-32 pb-20 flex flex-col justify-center min-h-screen">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Column: Typography & CTAs */}
          <div className="lg:col-span-8 flex flex-col items-start text-left">
            {/* Small Eyebrow with BlurText */}
            <div className="mb-4 flex items-center gap-3">
              <span className="w-8 h-[1px] bg-white/40" />
              <BlurText
                text="CAPTURING MOMENTS,"
                delay={40}
                animateBy="letters"
                className="text-[11px] md:text-[13px] tracking-[0.35em] text-neutral-300 font-sans font-medium uppercase"
              />
            </div>

            {/* Large Bold Headline */}
            <div className="overflow-hidden mb-6">
              <motion.h1
                initial={{ y: 80, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{
                  duration: 1,
                  ease: [0.16, 1, 0.3, 1],
                  delay: 0.5,
                }}
                className="font-serif text-5xl sm:text-7xl md:text-8xl lg:text-[5.75rem] font-bold text-white tracking-tight uppercase leading-[0.95]"
              >
                TELLING STORIES.
              </motion.h1>
            </div>

            {/* Subtitle / Bio Description */}
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.8 }}
              className="text-neutral-400 text-sm sm:text-base md:text-lg max-w-xl font-light leading-relaxed mb-10"
            >
              A passionate photographer dedicated to freezing real moments and turning them into timeless stories.
            </motion.p>

            {/* Actions: View Portfolio Button + Signature */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 1.0 }}
              className="flex flex-wrap items-center gap-8"
            >
              <Magnet magnetStrength={0.25} padding={40}>
                <button
                  onClick={onExploreClick}
                  onMouseEnter={() => setCursor('link')}
                  onMouseLeave={resetCursor}
                  className="group relative inline-flex items-center gap-3 px-7 py-3.5 border border-white/25 hover:border-white bg-black/40 hover:bg-white text-white hover:text-black transition-all duration-300 text-xs tracking-[0.25em] font-sans font-medium uppercase backdrop-blur-sm"
                >
                  <span>VIEW PORTFOLIO</span>
                  <ArrowRight
                    size={15}
                    className="transform transition-transform duration-300 group-hover:translate-x-1"
                  />
                </button>
              </Magnet>

              {/* Handwritten "Nick" Signature */}
              <div className="flex items-center gap-3">
                <span className="font-signature text-4xl sm:text-5xl text-neutral-200 tracking-wide select-none transform -rotate-6">
                  Nick
                </span>
                <span className="text-[10px] tracking-[0.3em] font-mono text-neutral-500 uppercase mt-2">
                  // VISUAL ARCHIVE
                </span>
              </div>
            </motion.div>
          </div>

          {/* Right Column: Photographer Silhouette Parallax Target */}
          <div className="hidden lg:col-span-4 lg:flex justify-end items-end relative h-full">
            <motion.div
              style={{ x: silhouetteX, y: silhouetteY }}
              className="relative w-full max-w-sm pointer-events-none"
            >
              {/* Subtle badge / focal point indicator */}
              <div className="absolute top-10 right-0 p-4 border border-white/10 bg-black/60 backdrop-blur-md rounded-none text-left max-w-[200px]">
                <div className="flex items-center gap-2 mb-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  <span className="text-[9px] tracking-[0.2em] font-mono text-neutral-300 uppercase">
                    EXPEDITION 2026
                  </span>
                </div>
                <p className="text-[11px] text-neutral-400 font-light">
                  Northern Ridge Wilderness • 300mm Lens
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Right Edge: Vertical "SCROLL DOWN" indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2, duration: 0.8 }}
        className="hidden md:flex absolute right-8 bottom-12 z-20 flex-col items-center gap-3"
      >
        <span className="text-[9px] tracking-[0.4em] text-neutral-400 uppercase font-mono [writing-mode:vertical-rl]">
          SCROLL DOWN
        </span>
        <div className="w-[1px] h-12 bg-white/20 relative overflow-hidden">
          <motion.div
            animate={{ y: ['-100%', '100%'] }}
            transition={{ repeat: Infinity, duration: 2, ease: 'linear' }}
            className="w-full h-1/2 bg-white"
          />
        </div>
      </motion.div>

      {/* Bottom subtle edge divider */}
      <div className="absolute bottom-0 left-0 right-0 h-[1px] bg-white/[0.08] z-20" />
    </section>
  );
};
