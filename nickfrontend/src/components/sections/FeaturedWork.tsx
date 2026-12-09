import React, { useMemo, useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { FEATURED_CATEGORIES } from '../../data/portfolioData';
import { usePortfolioSync } from '../../context/PortfolioSyncContext';
import type { CategoryType } from '../../types/portfolio';
import { useCursor } from '../../context/CursorContext';
import { Magnet } from '../reactbits/Magnet';
import { ScrollReveal } from '../reactbits/ScrollReveal';

interface FeaturedWorkProps {
  onSelectCategory: (category: CategoryType) => void;
  onViewAll: () => void;
}

const SPROCKET_COUNT = 44;

export const FeaturedWork: React.FC<FeaturedWorkProps> = ({
  onSelectCategory,
  onViewAll,
}) => {
  const { setCursor, resetCursor } = useCursor();
  const { photos } = usePortfolioSync();
  const sectionRef = useRef<HTMLElement>(null);

  const topReelItems = useMemo(() => {
    const syncedFeatured = photos
      .filter((p) => p.featured)
      .sort((a, b) => (a.featuredOrder ?? 99) - (b.featuredOrder ?? 99))
      .map((p) => ({
        id: p.category,
        name: p.title,
        featuredImage: p.imageUrl,
      }));
    if (syncedFeatured.length > 0) return syncedFeatured;
    return FEATURED_CATEGORIES.map((c) => ({
      id: c.id,
      name: c.name,
      featuredImage: c.featuredImage,
    }));
  }, [photos]);

  const repeatedFeatured = [...topReelItems, ...topReelItems];

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start end', 'end start'],
  });

  // 3D Framer Motion scroll-driven perspective tilt on the 35mm film strip
  const filmRotateX = useTransform(scrollYProgress, [0, 0.5, 1], [10, 2, -8]);
  const filmRotateY = useTransform(scrollYProgress, [0, 0.5, 1], [-5, 0, 5]);
  const filmTranslateZ = useTransform(scrollYProgress, [0, 0.5, 1], [-40, 10, -30]);

  return (
    <section
      ref={sectionRef}
      id="featured"
      className="relative w-full bg-[#0B0B0B] py-24 md:py-28 select-none border-b border-[#303030] overflow-hidden"
    >
      <div className="relative z-10 max-w-7xl mx-auto px-6 md:px-10">
        {/* Compact Editorial Heading */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 pb-6 border-b border-[#303030] gap-6">
          <ScrollReveal direction="left">
            <span className="text-[11px] tracking-[0.16em] text-[#999999] uppercase block mb-2">
              02 — Selected Frames
            </span>
            <h2 className="font-serif text-3xl sm:text-5xl font-medium tracking-tight text-[#F5F5F5]">
              Featured Work
            </h2>
          </ScrollReveal>

          <ScrollReveal direction="right">
            <Magnet magnetStrength={0.18} padding={20}>
              <button
                onClick={onViewAll}
                onMouseEnter={() => setCursor('link')}
                onMouseLeave={resetCursor}
                className="group flex items-center gap-3 px-5 py-2.5 border border-[#303030] hover:border-[#F5F5F5] text-xs tracking-[0.12em] text-[#F5F5F5] hover:text-[#0B0B0B] hover:bg-[#EAE8E3] uppercase transition-colors"
              >
                <span>View Archive</span>
                <ArrowRight
                  size={14}
                  className="transform transition-transform duration-300 group-hover:translate-x-1"
                />
              </button>
            </Magnet>
          </ScrollReveal>
        </div>
      </div>

      {/* 3D Framer Motion 35mm Moving Film Strip — Only Top Photos */}
      <div
        className="relative z-10 w-full py-6"
        style={{ perspective: '1400px' }}
      >
        <motion.div
          style={{
            rotateX: filmRotateX,
            rotateY: filmRotateY,
            z: filmTranslateZ,
            transformStyle: 'preserve-3d',
          }}
          className="relative w-full overflow-hidden border-y border-white/15 bg-[#090909]/95 py-3 shadow-[0_30px_80px_rgba(0,0,0,0.85)]"
        >
          {/* Top 35mm Sprocket Perforations */}
          <div className="flex justify-between gap-4 px-3 mb-3 opacity-65">
            {Array.from({ length: SPROCKET_COUNT }).map((_, i) => (
              <span
                key={i}
                className="w-3.5 h-2 shrink-0 rounded-[1px] bg-[#040404] border border-white/20"
              />
            ))}
          </div>

          {/* Continuous Moving Film Reel */}
          <motion.div
            animate={{ x: ['0%', '-50%'] }}
            transition={{ repeat: Infinity, duration: 36, ease: 'linear' }}
            className="flex gap-4 w-max will-change-transform px-2"
          >
            {repeatedFeatured.map((cat, idx) => (
              <motion.div
                key={`${cat.id}-${idx}`}
                whileHover={{ scale: 1.03, y: -4 }}
                transition={{ duration: 0.35, ease: 'easeOut' }}
                onClick={() => onSelectCategory(cat.id)}
                onMouseEnter={() => setCursor('explore', 'OPEN')}
                onMouseLeave={resetCursor}
                className="group relative w-[280px] sm:w-[340px] md:w-[400px] aspect-[3/2] shrink-0 cursor-pointer overflow-hidden border border-white/15 hover:border-white/60 bg-[#121212]"
              >
                <img
                  src={cat.featuredImage}
                  alt={cat.name}
                  className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-105"
                  loading="lazy"
                />

                <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/75 via-black/20 to-transparent pointer-events-none" />

                <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between z-10">
                  <div>
                    <h3 className="font-serif text-lg md:text-xl font-bold tracking-widest text-white uppercase">
                      {cat.name}
                    </h3>
                  </div>
                  <span className="text-[10px] font-mono tracking-[0.2em] text-white/75">
                    0{(idx % topReelItems.length) + 1}A
                  </span>
                </div>
              </motion.div>
            ))}
          </motion.div>

          {/* Bottom 35mm Sprocket Perforations */}
          <div className="flex justify-between gap-4 px-3 mt-3 opacity-65">
            {Array.from({ length: SPROCKET_COUNT }).map((_, i) => (
              <span
                key={i}
                className="w-3.5 h-2 shrink-0 rounded-[1px] bg-[#040404] border border-white/20"
              />
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
};
