import React from 'react';
import { Camera, Clock, Send } from 'lucide-react';
import { SpotlightCard } from '../reactbits/SpotlightCard';
import { ScrollReveal } from '../reactbits/ScrollReveal';

export const ValuePillars: React.FC = () => {
  const pillars = [
    {
      icon: Camera,
      title: 'PROFESSIONAL QUALITY',
      description: 'High-end gear and creative vision for stunning results.',
      detail: 'Sony A1 50MP & Prime G-Master Optics',
    },
    {
      icon: Clock,
      title: 'TIMELESS STORIES',
      description: 'Every shot is about emotion, connection and memory.',
      detail: 'Documentary depth beyond fleeting trends',
    },
    {
      icon: Send,
      title: 'AVAILABLE FOR PROJECTS',
      description: "Let's work together and create something unforgettable.",
      detail: 'Worldwide travel & commercial assignments',
    },
  ];

  return (
    <section className="relative w-full bg-black/20 py-16 px-6 md:px-10 border-b border-white/[0.08]">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
          {pillars.map((pillar, idx) => {
            const Icon = pillar.icon;
            return (
              <ScrollReveal key={pillar.title} delay={idx * 0.15}>
                <SpotlightCard className="p-8 h-full bg-black/35 backdrop-blur-md hover:bg-black/45 transition-colors border border-white/[0.12]">
                  <div className="flex items-start gap-5">
                    <div className="p-3 border border-white/15 bg-white/[0.03] text-white shrink-0">
                      <Icon size={22} strokeWidth={1.5} />
                    </div>
                    <div className="flex flex-col">
                      <h3 className="font-sans text-xs md:text-sm font-bold tracking-[0.25em] text-white uppercase mb-2">
                        {pillar.title}
                      </h3>
                      <p className="text-neutral-400 text-xs sm:text-sm font-light leading-relaxed mb-3">
                        {pillar.description}
                      </p>
                      <span className="text-[10px] font-mono tracking-widest text-neutral-500 uppercase">
                        // {pillar.detail}
                      </span>
                    </div>
                  </div>
                </SpotlightCard>
              </ScrollReveal>
            );
          })}
        </div>
      </div>
    </section>
  );
};
