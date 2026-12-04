import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { FEATURED_CATEGORIES } from '../../data/portfolioData';
import type { CategoryType } from '../../types/portfolio';
import { useCursor } from '../../context/CursorContext';
import { Magnet } from '../reactbits/Magnet';
import { ScrollReveal } from '../reactbits/ScrollReveal';

interface FeaturedWorkProps {
  onSelectCategory: (category: CategoryType) => void;
  onViewAll: () => void;
}

export const FeaturedWork: React.FC<FeaturedWorkProps> = ({ onSelectCategory, onViewAll }) => {
  const { setCursor, resetCursor } = useCursor();

  return (
    <section id="featured" className="relative w-full bg-[#080808] py-24 px-6 md:px-10 select-none border-b border-white/[0.08]">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="flex items-center justify-between mb-12 pb-6 border-b border-white/10">
          <ScrollReveal direction="left">
            <div className="flex items-center gap-3">
              <span className="w-2 h-2 bg-white rounded-full" />
              <h2 className="text-xs md:text-sm font-semibold tracking-[0.35em] text-white uppercase font-sans">
                FEATURED WORK
              </h2>
            </div>
          </ScrollReveal>

          <ScrollReveal direction="right">
            <Magnet magnetStrength={0.25} padding={20}>
              <button
                onClick={onViewAll}
                onMouseEnter={() => setCursor('link')}
                onMouseLeave={resetCursor}
                className="group flex items-center gap-2 text-xs tracking-[0.25em] text-neutral-400 hover:text-white uppercase transition-colors font-sans"
              >
                <span>VIEW ALL WORK</span>
                <ArrowRight
                  size={14}
                  className="transform transition-transform duration-300 group-hover:translate-x-1"
                />
              </button>
            </Magnet>
          </ScrollReveal>
        </div>

        {/* 5-Column Asymmetric Category Grid matching visual reference */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 md:gap-4">
          {FEATURED_CATEGORIES.map((cat, index) => {
            return (
              <motion.div
                key={cat.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.7, delay: index * 0.1 }}
                onClick={() => onSelectCategory(cat.id)}
                onMouseEnter={() => setCursor('explore', 'EXPLORE')}
                onMouseLeave={resetCursor}
                className="group relative cursor-pointer overflow-hidden border border-white/[0.08] hover:border-white/30 transition-all duration-500 bg-[#0f0f0f] aspect-[3/4] sm:aspect-[4/5] lg:aspect-[9/16]"
              >
                {/* Background Image with Zoom & Darkening on Hover */}
                <div className="absolute inset-0 overflow-hidden">
                  <img
                    src={cat.featuredImage}
                    alt={cat.name}
                    className="w-full h-full object-cover object-center filter brightness-[0.75] contrast-[1.1] transition-transform duration-700 ease-out group-hover:scale-110 group-hover:brightness-90"
                    loading="lazy"
                  />
                  {/* Subtle Gradient Overlays */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent opacity-80 group-hover:opacity-60 transition-opacity duration-500" />
                  <div className="absolute inset-0 bg-black/20 group-hover:bg-transparent transition-colors duration-500" />
                </div>

                {/* Card Content & Badge */}
                <div className="absolute inset-0 p-6 flex flex-col justify-between z-10">
                  {/* Top Category Badge / Index */}
                  <div className="flex items-center justify-between opacity-70 group-hover:opacity-100 transition-opacity">
                    <span className="text-[10px] tracking-[0.25em] font-mono text-neutral-400">
                      0{index + 1}
                    </span>
                    <span className="text-[10px] tracking-[0.2em] font-mono text-neutral-400 uppercase bg-black/40 px-2 py-0.5 border border-white/10 backdrop-blur-sm">
                      ARCHIVE
                    </span>
                  </div>

                  {/* Bottom Info: Category Name + Photo Count */}
                  <div className="transform transition-transform duration-500 group-hover:-translate-y-1">
                    <h3 className="font-serif text-lg md:text-xl font-bold tracking-widest text-white uppercase mb-1">
                      {cat.name}
                    </h3>
                    <p className="text-[11px] font-mono tracking-[0.25em] text-neutral-400 group-hover:text-white uppercase transition-colors">
                      {cat.count} PHOTOS
                    </p>
                  </div>
                </div>

                {/* Subtle border highlight on bottom hover */}
                <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-white scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left" />
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
};
