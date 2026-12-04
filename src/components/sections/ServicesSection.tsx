import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { SERVICES_LIST } from '../../data/portfolioData';
import { SpotlightCard } from '../reactbits/SpotlightCard';
import { ScrollReveal } from '../reactbits/ScrollReveal';
import { useCursor } from '../../context/CursorContext';

interface ServicesSectionProps {
  onBookClick: (serviceTitle: string) => void;
}

export const ServicesSection: React.FC<ServicesSectionProps> = ({ onBookClick }) => {
  const { setCursor, resetCursor } = useCursor();

  return (
    <section id="services" className="relative w-full bg-[#080808] py-28 px-6 md:px-10 select-none border-b border-white/[0.08]">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 pb-8 border-b border-white/10 gap-6">
          <ScrollReveal direction="left">
            <span className="text-[10px] tracking-[0.4em] text-neutral-500 font-mono uppercase block mb-2">
              // COMMISSIONS & ASSIGNMENTS
            </span>
            <h2 className="font-serif text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-white uppercase">
              SERVICES
            </h2>
          </ScrollReveal>

          <ScrollReveal direction="right">
            <p className="text-xs sm:text-sm text-neutral-400 font-light max-w-md">
              Available worldwide for bespoke commercial campaigns, private portrait sessions, and extreme wilderness expeditions.
            </p>
          </ScrollReveal>
        </div>

        {/* Services List / Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {SERVICES_LIST.map((service, index) => (
            <ScrollReveal key={service.id} delay={index * 0.1}>
              <SpotlightCard
                className="group relative cursor-pointer flex flex-col justify-between p-8 min-h-[420px] bg-[#0c0c0c] border border-white/10 hover:border-white/30 transition-all duration-500"
                onClick={() => onBookClick(service.title)}
                onMouseEnter={() => setCursor('link')}
                onMouseLeave={resetCursor}
              >
                {/* Background image preview on hover */}
                <div className="absolute inset-0 z-0 opacity-15 group-hover:opacity-30 transition-opacity duration-700 overflow-hidden">
                  <img
                    src={service.imageUrl}
                    alt={service.title}
                    className="w-full h-full object-cover object-center filter grayscale contrast-125 group-hover:scale-105 transition-transform duration-700"
                    loading="lazy"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0c0c0c] via-[#0c0c0c]/80 to-transparent" />
                </div>

                {/* Top Number & Arrow */}
                <div className="relative z-10 flex items-center justify-between mb-8">
                  <span className="text-xs font-mono tracking-[0.3em] text-neutral-500 font-semibold">
                    {service.number}
                  </span>
                  <div className="w-9 h-9 border border-white/20 group-hover:border-white group-hover:bg-white group-hover:text-black flex items-center justify-center transition-all duration-300">
                    <ArrowUpRight size={16} className="transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-300" />
                  </div>
                </div>

                {/* Content */}
                <div className="relative z-10">
                  <div className="flex flex-wrap gap-2 mb-3">
                    {service.tags.map((tag) => (
                      <span key={tag} className="text-[9px] font-mono tracking-widest text-neutral-400 uppercase bg-white/[0.04] px-2 py-0.5 border border-white/[0.08]">
                        {tag}
                      </span>
                    ))}
                  </div>

                  <h3 className="font-serif text-xl sm:text-2xl font-bold text-white uppercase tracking-wider mb-3 group-hover:text-white transition-colors">
                    {service.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-neutral-400 font-light leading-relaxed mb-6">
                    {service.description}
                  </p>

                  {/* Deliverables checklist */}
                  <div className="space-y-1.5 pt-4 border-t border-white/10">
                    {service.deliverables.map((item) => (
                      <div key={item} className="flex items-center gap-2 text-[11px] font-mono text-neutral-300">
                        <span className="w-1 h-1 bg-white/60 rounded-full" />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </SpotlightCard>
            </ScrollReveal>
          ))}
        </div>
      </div>
    </section>
  );
};
