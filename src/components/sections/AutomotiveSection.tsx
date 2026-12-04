import React from 'react';
import { ArrowRight } from 'lucide-react';
import { ScrollReveal } from '../reactbits/ScrollReveal';
import { Magnet } from '../reactbits/Magnet';
import { useCursor } from '../../context/CursorContext';

interface AutomotiveSectionProps {
  onViewAutomotive: () => void;
}

export const AutomotiveSection: React.FC<AutomotiveSectionProps> = ({ onViewAutomotive }) => {
  const { setCursor, resetCursor } = useCursor();

  return (
    <section className="relative w-full bg-[#050505] py-32 px-6 md:px-10 overflow-hidden select-none border-b border-white/[0.08]">
      {/* Background High-Speed Automotive Photo with Parallax & Dramatic Lighting */}
      <div className="absolute inset-0 z-0">
        <img
          src="https://images.unsplash.com/photo-1617788138017-80ad40651399?q=80&w=2200&auto=format&fit=crop"
          alt="Automotive Speed & Machine"
          className="w-full h-full object-cover object-center filter brightness-[0.45] contrast-[1.25] scale-105"
          loading="lazy"
        />
        {/* Gradients to keep text crystal sharp */}
        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/80 to-transparent" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#050505] via-transparent to-[#050505]" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto">
        <div className="max-w-2xl">
          <ScrollReveal direction="left">
            <div className="flex items-center gap-3 mb-6">
              <span className="w-8 h-[1px] bg-white/50" />
              <span className="text-[11px] font-mono tracking-[0.35em] text-neutral-400 uppercase">
                // AUTOMOTIVE EDITORIAL
              </span>
            </div>

            {/* Title: MOTION. MACHINE. MOMENT. */}
            <h2 className="font-serif text-4xl sm:text-6xl md:text-7xl font-bold tracking-tight text-white uppercase leading-[0.95] mb-8">
              MOTION.<br />
              MACHINE.<br />
              MOMENT.
            </h2>
          </ScrollReveal>

          <ScrollReveal direction="up" delay={0.2}>
            <p className="text-neutral-300 text-sm sm:text-base md:text-lg font-light leading-relaxed mb-10 max-w-xl">
              Capturing speed, design and the character behind every machine. From trackside high-speed tracking to meticulous studio rigging.
            </p>
          </ScrollReveal>

          {/* Key Capabilities */}
          <ScrollReveal direction="up" delay={0.3}>
            <div className="grid grid-cols-3 gap-4 mb-10 pt-6 border-t border-white/10 max-w-lg">
              <div>
                <span className="text-[10px] font-mono tracking-widest text-neutral-400 uppercase block mb-1">
                  CHASSIS TRACKING
                </span>
                <span className="text-sm font-bold text-white uppercase">200+ KM/H RIGS</span>
              </div>
              <div>
                <span className="text-[10px] font-mono tracking-widest text-neutral-400 uppercase block mb-1">
                  OPTICS
                </span>
                <span className="text-sm font-bold text-white uppercase">300MM F/2.8 GM</span>
              </div>
              <div>
                <span className="text-[10px] font-mono tracking-widest text-neutral-400 uppercase block mb-1">
                  LIGHTING
                </span>
                <span className="text-sm font-bold text-white uppercase">BRONCOLOR HSS</span>
              </div>
            </div>
          </ScrollReveal>

          {/* CTA */}
          <ScrollReveal direction="up" delay={0.4}>
            <Magnet magnetStrength={0.25} padding={30}>
              <button
                onClick={onViewAutomotive}
                onMouseEnter={() => setCursor('link')}
                onMouseLeave={resetCursor}
                className="group inline-flex items-center gap-3 px-8 py-4 bg-white text-black font-sans text-xs font-bold tracking-[0.25em] uppercase hover:bg-neutral-200 transition-all shadow-2xl"
              >
                <span>VIEW AUTOMOTIVE WORK</span>
                <ArrowRight
                  size={15}
                  className="transform transition-transform duration-300 group-hover:translate-x-1"
                />
              </button>
            </Magnet>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
};
