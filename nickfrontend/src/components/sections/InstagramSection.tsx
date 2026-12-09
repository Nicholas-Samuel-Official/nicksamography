import React from 'react';
import { ArrowRight, Heart } from 'lucide-react';
import { INSTAGRAM_POSTS } from '../../data/portfolioData';
import { ScrollReveal } from '../reactbits/ScrollReveal';
import { Magnet } from '../reactbits/Magnet';
import { useCursor } from '../../context/CursorContext';
import { InstagramIcon } from '../icons/SocialIcons';

export const InstagramSection: React.FC = () => {
  const { setCursor, resetCursor } = useCursor();

  return (
    <section className="relative w-full bg-black/20 backdrop-blur-[1px] py-24 px-6 md:px-10 select-none border-b border-white/[0.08]">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 pb-6 border-b border-white/10 gap-4">
          <ScrollReveal direction="left">
            <span className="text-[10px] font-mono tracking-[0.4em] text-neutral-500 uppercase block mb-1">
              // SOCIAL FEED
            </span>
            <div className="flex items-center gap-3">
              <InstagramIcon size={20} className="text-white" />
              <h2 className="font-serif text-2xl sm:text-3xl font-bold tracking-tight text-white uppercase">
                FOLLOW THE JOURNEY
              </h2>
            </div>
          </ScrollReveal>

          <ScrollReveal direction="right">
            <a
              href="https://instagram.com/nicksamography"
              target="_blank"
              rel="noopener noreferrer"
              onMouseEnter={() => setCursor('link')}
              onMouseLeave={resetCursor}
              className="text-xs font-mono tracking-[0.25em] text-neutral-400 hover:text-white uppercase transition-colors"
            >
              @nicksamography
            </a>
          </ScrollReveal>
        </div>

        {/* 6 Photo Tiles */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-10">
          {INSTAGRAM_POSTS.map((post, index) => (
            <ScrollReveal key={post.id} delay={index * 0.08}>
              <a
                href={post.link}
                target="_blank"
                rel="noopener noreferrer"
                onMouseEnter={() => setCursor('link')}
                onMouseLeave={resetCursor}
                className="group relative block aspect-square overflow-hidden border border-white/10 bg-[#121212] transition-all"
              >
                <img
                  src={post.imageUrl}
                  alt={post.caption}
                  className="w-full h-full object-cover object-center filter grayscale contrast-125 group-hover:grayscale-0 group-hover:scale-110 transition-all duration-500"
                  loading="lazy"
                />

                {/* Hover Overlay */}
                <div className="absolute inset-0 bg-black/75 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center p-3 text-center">
                  <InstagramIcon size={20} className="text-white mb-2" />
                  <div className="flex items-center gap-1 text-[10px] font-mono text-white">
                    <Heart size={12} fill="white" />
                    <span>{post.likes.toLocaleString()}</span>
                  </div>
                </div>
              </a>
            </ScrollReveal>
          ))}
        </div>

        {/* Bottom CTA */}
        <div className="flex justify-center">
          <Magnet magnetStrength={0.25} padding={25}>
            <a
              href="https://instagram.com/nicksamography"
              target="_blank"
              rel="noopener noreferrer"
              onMouseEnter={() => setCursor('link')}
              onMouseLeave={resetCursor}
              className="group inline-flex items-center gap-3 px-6 py-3 border border-white/20 hover:border-white text-xs font-sans font-medium tracking-[0.25em] uppercase text-neutral-300 hover:text-white bg-white/[0.02] hover:bg-white/[0.06] transition-all"
            >
              <span>FOLLOW ON INSTAGRAM</span>
              <ArrowRight
                size={14}
                className="transform transition-transform duration-300 group-hover:translate-x-1"
              />
            </a>
          </Magnet>
        </div>
      </div>
    </section>
  );
};
