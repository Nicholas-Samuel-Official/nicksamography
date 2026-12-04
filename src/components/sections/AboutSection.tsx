import React from 'react';
import { Compass, Camera, Sparkles, MapPin } from 'lucide-react';
import { ScrollReveal } from '../reactbits/ScrollReveal';
import { useCursor } from '../../context/CursorContext';

export const AboutSection: React.FC = () => {
  const { setCursor, resetCursor } = useCursor();

  const badges = [
    { label: 'PHOTOGRAPHER', icon: Camera },
    { label: 'STORYTELLER', icon: Sparkles },
    { label: 'VISUAL EXPLORER', icon: Compass },
  ];

  return (
    <section id="about" className="relative w-full bg-[#080808] py-28 px-6 md:px-10 select-none border-b border-white/[0.08]">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Left Column: Portrait Image & Editorial Framed Presentation */}
          <div className="lg:col-span-5 relative">
            <ScrollReveal direction="left">
              <div 
                className="relative overflow-hidden border border-white/15 bg-[#101010] aspect-[4/5] shadow-2xl group cursor-pointer"
                onMouseEnter={() => setCursor('explore', 'NICK')}
                onMouseLeave={resetCursor}
              >
                <img
                  src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=1400&auto=format&fit=crop"
                  alt="Nick Samography"
                  className="w-full h-full object-cover object-top filter grayscale contrast-125 brightness-95 group-hover:scale-105 transition-transform duration-700 ease-out"
                />
                
                {/* Subtle Grain Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/20" />

                {/* Floating Bio Card */}
                <div className="absolute bottom-6 left-6 right-6 p-4 bg-black/80 backdrop-blur-md border border-white/10 flex items-center justify-between">
                  <div>
                    <h4 className="font-serif text-base text-white font-bold tracking-wider">
                      NICK SAMOGRAPHY
                    </h4>
                    <p className="text-[10px] font-mono text-neutral-400 tracking-widest mt-0.5">
                      PRINCIPAL VISIONARY & EXPEDITION LEAD
                    </p>
                  </div>
                  <div className="flex items-center gap-1 text-[10px] font-mono text-neutral-400">
                    <MapPin size={12} className="text-neutral-500" />
                    <span>GLOBAL</span>
                  </div>
                </div>
              </div>
            </ScrollReveal>
          </div>

          {/* Right Column: Editorial Text, Philosophy, Badges */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            <ScrollReveal direction="up" delay={0.1}>
              <div className="flex items-center gap-3 mb-4">
                <span className="w-8 h-[1px] bg-white/40" />
                <span className="text-[11px] tracking-[0.35em] text-neutral-400 font-mono uppercase">
                  // BEHIND THE LENS
                </span>
              </div>

              <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight text-white uppercase leading-tight mb-8">
                &ldquo;Photography is not just about capturing what is in front of the camera. It is about noticing what others might miss.&rdquo;
              </h2>
            </ScrollReveal>

            <ScrollReveal direction="up" delay={0.2}>
              <div className="space-y-6 text-neutral-400 text-sm sm:text-base font-light leading-relaxed mb-8">
                <p>
                  Over the past decade, my lens has traversed glacial peaks in the Karakoram, shadowed alleyways in Tokyo at 3 AM, and high-speed turns on European racetracks. What drives every frame is an uncompromising dedication to atmosphere, silhouette, and authenticity.
                </p>
                <p>
                  Specializing in extreme 300mm telephoto perspectives and chiaroscuro lighting, I isolate fleeting moments of raw emotion and natural grandeur, stripping away noise until only the essential visual truth remains.
                </p>
              </div>
            </ScrollReveal>

            {/* Badges Strip */}
            <ScrollReveal direction="up" delay={0.3}>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-10">
                {badges.map((badge) => {
                  const Icon = badge.icon;
                  return (
                    <div
                      key={badge.label}
                      className="p-4 border border-white/10 bg-white/[0.02] flex items-center gap-3"
                    >
                      <Icon size={16} className="text-neutral-400" />
                      <span className="text-[10px] font-mono tracking-[0.2em] text-white font-semibold uppercase">
                        {badge.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </ScrollReveal>

            {/* Stats Overview */}
            <ScrollReveal direction="up" delay={0.4}>
              <div className="grid grid-cols-3 gap-6 pt-6 border-t border-white/10">
                <div>
                  <span className="font-serif text-2xl sm:text-3xl font-bold text-white block">
                    12+
                  </span>
                  <span className="text-[10px] font-mono tracking-widest text-neutral-500 uppercase mt-1 block">
                    YEARS EXPEDITION
                  </span>
                </div>
                <div>
                  <span className="font-serif text-2xl sm:text-3xl font-bold text-white block">
                    48k+
                  </span>
                  <span className="text-[10px] font-mono tracking-widest text-neutral-500 uppercase mt-1 block">
                    FRAMES ARCHIVED
                  </span>
                </div>
                <div>
                  <span className="font-serif text-2xl sm:text-3xl font-bold text-white block">
                    34
                  </span>
                  <span className="text-[10px] font-mono tracking-widest text-neutral-500 uppercase mt-1 block">
                    GLOBAL AWARDS
                  </span>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </div>
      </div>
    </section>
  );
};
