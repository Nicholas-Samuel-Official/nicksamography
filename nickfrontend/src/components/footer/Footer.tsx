import React from 'react';
import { ArrowUp, Mail } from 'lucide-react';
import { Logo } from '../brand/Logo';
import { Magnet } from '../reactbits/Magnet';
import { useCursor } from '../../context/CursorContext';
import { InstagramIcon, BehanceIcon } from '../icons/SocialIcons';

interface FooterProps {
  onNavigate: (sectionId: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const { setCursor, resetCursor } = useCursor();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navLinks = [
    { id: 'home', label: 'HOME' },
    { id: 'featured', label: 'FEATURED' },
    { id: 'portfolio', label: 'PORTFOLIO' },
    { id: 'about', label: 'ABOUT' },
    { id: 'philosophy', label: 'PHILOSOPHY' },
    { id: 'services', label: 'SERVICES' },
    { id: 'contact', label: 'CONTACT' },
  ];

  return (
    <footer className="relative z-10 w-full bg-[#0B0B0B] text-[#F5F5F5] pt-20 pb-12 px-6 md:px-10 border-t border-[#303030] select-none">
      <div className="max-w-7xl mx-auto">
        {/* Top Massive Logo Showcase */}
        <div className="flex flex-col md:flex-row items-start md:items-end justify-between pb-16 border-b border-white/10 gap-8">
          <div 
            onClick={scrollToTop}
            onMouseEnter={() => setCursor('link')}
            onMouseLeave={resetCursor}
            className="cursor-pointer"
          >
            <Logo size="lg" />
            <span className="text-[10px] font-mono tracking-[0.4em] text-neutral-500 uppercase block mt-3">
              PREMIUM CINEMATIC PHOTOGRAPHY & VISUAL STORIES
            </span>
          </div>

          <div className="flex items-center gap-6">
            <Magnet magnetStrength={0.3} padding={20}>
              <a
                href="https://instagram.com/nicksamography"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                onMouseEnter={() => setCursor('link')}
                onMouseLeave={resetCursor}
                className="p-3 border border-white/10 hover:border-white text-neutral-400 hover:text-white transition-all bg-white/[0.02]"
              >
                <InstagramIcon size={18} />
              </a>
            </Magnet>

            <Magnet magnetStrength={0.3} padding={20}>
              <a
                href="https://behance.net"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Behance"
                onMouseEnter={() => setCursor('link')}
                onMouseLeave={resetCursor}
                className="p-3 border border-white/10 hover:border-white text-neutral-400 hover:text-white transition-all bg-white/[0.02]"
              >
                <BehanceIcon size={18} />
              </a>
            </Magnet>

            <Magnet magnetStrength={0.3} padding={20}>
              <a
                href="mailto:hello@nicksamography.com"
                aria-label="Email"
                onMouseEnter={() => setCursor('link')}
                onMouseLeave={resetCursor}
                className="p-3 border border-white/10 hover:border-white text-neutral-400 hover:text-white transition-all bg-white/[0.02]"
              >
                <Mail size={18} />
              </a>
            </Magnet>

            <div className="w-[1px] h-6 bg-white/15" />

            <Magnet magnetStrength={0.25} padding={25}>
              <button
                onClick={scrollToTop}
                onMouseEnter={() => setCursor('link')}
                onMouseLeave={resetCursor}
                className="flex items-center gap-2 text-[11px] font-mono tracking-[0.25em] text-neutral-400 hover:text-white uppercase transition-colors"
              >
                <span>BACK TO TOP</span>
                <ArrowUp size={14} />
              </button>
            </Magnet>
          </div>
        </div>

        {/* Middle Navigation Link Matrix */}
        <div className="py-12 border-b border-white/10 flex flex-wrap items-center justify-between gap-6">
          <div className="flex flex-wrap items-center gap-6 md:gap-10">
            {navLinks.map((link) => (
              <button
                key={link.id}
                onClick={() => onNavigate(link.id)}
                onMouseEnter={() => setCursor('link')}
                onMouseLeave={resetCursor}
                className="text-[11px] font-mono tracking-[0.25em] text-neutral-400 hover:text-white uppercase transition-colors"
              >
                {link.label}
              </button>
            ))}
          </div>

          <div className="text-xs text-neutral-400 font-mono tracking-wider">
            OPTICS: 300MM F/2.8 GM • SONY A1 50MP
          </div>
        </div>

        {/* Bottom Copyright & Colophon */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-[11px] font-mono text-neutral-400 gap-4">
          <div>
            © 2026 NICKSAMOGRAPHY. ALL RIGHTS RESERVED.
          </div>

          <div className="flex items-center gap-6">
            <span>ZURICH • TOKYO • NEW YORK</span>
            <span>DESIGNED WITH EDITORIAL GRAVITAS</span>
          </div>
        </div>
      </div>
    </footer>
  );
};
