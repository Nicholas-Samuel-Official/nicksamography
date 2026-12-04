import React from 'react';
import { PHILOSOPHY_PRINCIPLES } from '../../data/portfolioData';
import { ScrollReveal } from '../reactbits/ScrollReveal';
import { useCursor } from '../../context/CursorContext';

export const Philosophy: React.FC = () => {
  const { setCursor, resetCursor } = useCursor();

  return (
    <section id="philosophy" className="relative w-full bg-[#050505] py-28 px-6 md:px-10 select-none border-b border-white/[0.08]">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="text-center max-w-2xl mx-auto mb-20">
          <ScrollReveal direction="up">
            <span className="text-[10px] tracking-[0.4em] text-neutral-500 font-mono uppercase block mb-3">
              // CREATIVE ETHOS
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white uppercase mb-4">
              THE WAY I SEE IT
            </h2>
            <p className="text-neutral-400 text-xs sm:text-sm font-light leading-relaxed">
              Three fundamental pillars guiding every composition, shutter release, and darkroom grade.
            </p>
          </ScrollReveal>
        </div>

        {/* 3 Principles with Large luxury numbers and photographic backgrounds */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {PHILOSOPHY_PRINCIPLES.map((principle, index) => (
            <ScrollReveal key={principle.number} delay={index * 0.15}>
              <div
                onMouseEnter={() => setCursor('explore', principle.title)}
                onMouseLeave={resetCursor}
                className="group relative h-[450px] overflow-hidden border border-white/10 hover:border-white/30 bg-[#0a0a0a] transition-all duration-700 flex flex-col justify-between p-8"
              >
                {/* Background Image with Ambient Zoom & Fade */}
                <div className="absolute inset-0 z-0 overflow-hidden">
                  <img
                    src={principle.imageUrl}
                    alt={principle.title}
                    className="w-full h-full object-cover object-center filter grayscale contrast-125 brightness-[0.4] group-hover:scale-110 group-hover:brightness-[0.55] transition-all duration-700 ease-out"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent" />
                </div>

                {/* Top Giant Number */}
                <div className="relative z-10 flex items-start justify-between">
                  <span className="font-serif text-6xl md:text-7xl font-bold text-white/20 group-hover:text-white/40 transition-colors">
                    {principle.number}
                  </span>
                  <span className="text-[10px] font-mono tracking-[0.25em] text-neutral-400 uppercase bg-black/60 px-2 py-1 border border-white/10">
                    ETHOS
                  </span>
                </div>

                {/* Bottom Content */}
                <div className="relative z-10 transform transition-transform duration-500 group-hover:-translate-y-2">
                  <h3 className="font-serif text-2xl font-bold text-white tracking-wider uppercase mb-2">
                    {principle.title}
                  </h3>
                  <p className="text-xs text-neutral-300 font-medium italic mb-3">
                    &ldquo;{principle.quote}&rdquo;
                  </p>
                  <p className="text-xs text-neutral-400 font-light leading-relaxed">
                    {principle.description}
                  </p>
                </div>

                {/* Bottom Active Accent Line */}
                <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-white scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left" />
              </div>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
};
