import React, { useEffect, useMemo, useRef, useState } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { Magnet } from '../reactbits/Magnet';
import { useCursor } from '../../context/CursorContext';
import { usePortfolioSync } from '../../context/PortfolioSyncContext';
import { PhotographerLensStage } from './PhotographerLensStage';
import { HeroMiniatureStudio } from './HeroMiniatureStudio';

interface HeroProps {
  onExploreClick: () => void;
}

const FILM_REEL_TOP = [
  {
    id: 'reel-top-1',
    frame: '01A',
    src: '/images/reel/verstappen-1.jpg',
    alt: 'Max Verstappen Red Bull Racing',
  },
  {
    id: 'reel-top-2',
    frame: '02A',
    src: '/images/reel/reel-madras-circuit.jpg',
    alt: 'Madras International Circuit Motorsport',
  },
  {
    id: 'reel-top-3',
    frame: '03A',
    src: '/images/reel/reel-dj-praj.jpg',
    alt: 'DJ Praj Live Stage Portrait',
  },
  {
    id: 'reel-top-4',
    frame: '04A',
    src: '/images/reel/reel-squirrel.jpg',
    alt: 'Wildlife Squirrel Study',
  },
  {
    id: 'reel-top-5',
    frame: '05A',
    src: '/images/reel/verstappen-2.jpg',
    alt: 'Max Verstappen Dutch GP',
  },
];

const SPROCKET_COUNT = 38;

interface FilmStripProps {
  frames: typeof FILM_REEL_TOP;
  direction: 'left' | 'right';
  duration: number;
}

const FilmStrip: React.FC<FilmStripProps> = ({ frames, direction, duration }) => {
  const repeatedFrames = [...frames, ...frames];
  const animateX = direction === 'left' ? ['0%', '-50%'] : ['-50%', '0%'];

  return (
    <div className="relative w-full overflow-hidden border-y border-white/15 bg-[#0b0b0b]/95 py-1.5">
      {/* Top Rectangular 35mm Sprocket Holes */}
      <div className="flex justify-between gap-3 px-2 mb-1.5 opacity-65">
        {Array.from({ length: SPROCKET_COUNT }).map((_, i) => (
          <span
            key={i}
            className="w-3.5 h-2 shrink-0 rounded-[1px] bg-[#040404] border border-white/20"
          />
        ))}
      </div>

      {/* Continuous Seamless Slow Film Frames */}
      <motion.div
        animate={{ x: animateX }}
        transition={{ repeat: Infinity, duration, ease: 'linear' }}
        className="flex gap-2.5 w-max will-change-transform"
      >
        {repeatedFrames.map((item, idx) => (
          <div
            key={`${item.id}-${idx}`}
            className="relative w-56 sm:w-64 md:w-72 aspect-[3/2] shrink-0 overflow-hidden border border-white/15 bg-[#121212]"
          >
            <img
              src={item.src}
              alt={item.alt}
              className="w-full h-full object-cover object-center filter grayscale contrast-[1.15] brightness-[0.86]"
              loading="eager"
            />
            <span className="absolute bottom-1 right-1.5 text-[8px] font-mono tracking-[0.2em] text-white/60 bg-black/55 px-1 py-0.5">
              {item.frame}
            </span>
          </div>
        ))}
      </motion.div>

      {/* Bottom Rectangular 35mm Sprocket Holes */}
      <div className="flex justify-between gap-3 px-2 mt-1.5 opacity-65">
        {Array.from({ length: SPROCKET_COUNT }).map((_, i) => (
          <span
            key={i}
            className="w-3.5 h-2 shrink-0 rounded-[1px] bg-[#040404] border border-white/20"
          />
        ))}
      </div>
    </div>
  );
};

export const Hero: React.FC<HeroProps> = ({ onExploreClick }) => {
  const { setCursor, resetCursor } = useCursor();
  const { filmReel } = usePortfolioSync();
  const heroContainerRef = useRef<HTMLElement>(null);
  const [isCompact, setIsCompact] = useState(false);

  const [topFrames, middleFrames, bottomFrames] = useMemo(() => {
    const source = filmReel.length > 0 ? filmReel : FILM_REEL_TOP;
    const padded = Array.from({ length: Math.max(15, source.length) }, (_, i) => {
      const item = source[i % source.length];
      return {
        id: `${item.id}-${i}`,
        frame: `${String(i + 1).padStart(2, '0')}A`,
        src: item.src,
        alt: item.alt,
      };
    });
    const third = Math.ceil(padded.length / 3);
    return [
      padded.slice(0, third),
      padded.slice(third, third * 2),
      padded.slice(third * 2),
    ];
  }, [filmReel]);

  useEffect(() => {
    const checkCompact = () => {
      setIsCompact(window.innerWidth < 768);
    };
    checkCompact();
    window.addEventListener('resize', checkCompact);
    return () => window.removeEventListener('resize', checkCompact);
  }, []);

  const { scrollYProgress } = useScroll({
    target: heroContainerRef,
    offset: ['start start', 'end start'],
  });

  // Silky spring for buttery-smooth lens disassembly & zoom
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 42,
    damping: 20,
    mass: 0.75,
  });

  // Left-aligned heading stays prominent early, then smoothly fades & drifts up
  const headingOpacity = useTransform(smoothProgress, [0, 0.35, 0.68], [1, 1, 0]);
  const headingY = useTransform(smoothProgress, [0.35, 0.7], [0, -70]);

  // Background 35mm film strips stay at ~38% opacity and fade smoothly into Booking
  const reelFade = useTransform(smoothProgress, [0, 0.72, 0.96], [0.38, 0.38, 0]);

  const handleBookClick = () => {
    const bookingElem = document.getElementById('booking');
    if (bookingElem) {
      bookingElem.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      ref={heroContainerRef}
      id="home"
      className="relative w-full h-[155svh] md:h-[230vh] bg-[#070707] select-none"
    >
      {/* 100svh Sticky Immersive Hero Stage (mobile magazine cover + desktop split) */}
      <div className="sticky top-0 w-full h-[100svh] min-h-[100svh] md:h-[100dvh] overflow-hidden flex items-end md:items-center">
        {/* Three Alternating 35mm Film Strips Background (subtly angled on mobile) */}
        <motion.div
          style={{ opacity: reelFade }}
          aria-hidden="true"
          className="absolute inset-0 z-0 pointer-events-none flex flex-col justify-center gap-2.5 -rotate-3 scale-105 md:rotate-0 md:scale-100"
        >
          <FilmStrip frames={topFrames} direction="left" duration={64} />
          <FilmStrip frames={middleFrames} direction="right" duration={72} />
          <FilmStrip frames={bottomFrames} direction="left" duration={60} />
        </motion.div>

        {/* Readability gradient: bottom-up over lower torso on mobile, left-to-right on desktop */}
        <div
          aria-hidden="true"
          className="md:hidden absolute inset-0 z-[2] pointer-events-none"
          style={{
            background:
              'linear-gradient(to top, rgba(7,7,7,0.98) 0%, rgba(7,7,7,0.92) 28%, rgba(7,7,7,0.35) 50%, rgba(7,7,7,0.18) 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="hidden md:block absolute inset-0 z-[1] pointer-events-none"
          style={{
            background:
              'linear-gradient(90deg, rgba(7,7,7,0.86) 0%, rgba(7,7,7,0.56) 42%, rgba(7,7,7,0.12) 76%, rgba(7,7,7,0.35) 100%)',
          }}
        />

        {/* Solid 100% Opaque Photographer Portrait + Backpack + 45° Scroll Lens Disassembly (z-2) */}
        <PhotographerLensStage smoothProgress={smoothProgress} isCompact={isCompact} />

        {/* Miniature Live Photography Studio in Bottom-Left of Hero (z-3) */}
        <HeroMiniatureStudio smoothProgress={smoothProgress} />

        {/* Shared Analog Film-Grain Layer Unifying Foreground & Background (z-2) */}
        <div
          aria-hidden="true"
          className="absolute inset-0 z-[2] pointer-events-none opacity-[0.045] mix-blend-overlay"
          style={{
            backgroundImage:
              "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E\")",
          }}
        />

        {/* Foreground Title, Description & CTAs (lower cover on mobile, left-aligned on desktop) */}
        <motion.div
          style={{ y: headingY, opacity: headingOpacity }}
          className="relative z-[3] max-w-7xl w-full mx-auto px-5 sm:px-6 md:px-10 pb-[max(2rem,env(safe-area-inset-bottom))] md:pt-16 md:pb-32"
        >
          <div className="max-w-xl lg:max-w-2xl mx-auto md:mx-0 flex flex-col items-center text-center md:items-start md:text-left">
            <div className="hidden md:flex mb-4 items-center gap-3">
              <span className="w-7 h-[1px] bg-[#EAE8E3]/50" />
              <span className="text-[11px] tracking-[0.16em] text-[#999999] uppercase">
                Nicksamography
              </span>
            </div>

            {/* Mobile Magazine-Cover Stacked Heading */}
            <h1 className="md:hidden font-serif text-[clamp(1.75rem,7.4vw,2.65rem)] font-medium text-[#F5F5F5] tracking-tight leading-[1.04] mb-3">
              CAPTURING MOMENTS,
              <br />
              TELLING
              <br />
              STORIES.
            </h1>

            {/* Desktop Heading (Preserved Unchanged) */}
            <h1 className="hidden md:block font-serif text-7xl lg:text-[4.85rem] font-medium text-[#F5F5F5] tracking-tight leading-[1.02] mb-6 drop-shadow-[0_6px_28px_rgba(0,0,0,0.85)]">
              CAPTURING MOMENTS,
              <br />
              TELLING STORIES.
            </h1>

            <p className="md:hidden text-[#EAE8E3]/85 text-xs font-normal tracking-wide mb-5">
              Portraiture. Motorsport. Life.
            </p>
            <p className="hidden md:block text-[#EAE8E3]/85 text-base max-w-md font-normal leading-relaxed mb-8 drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)]">
              Editorial photography across portraiture, motorsport, wildlife, and architecture.
            </p>

            {/* Mobile CTAs: Full-width BOOK A SHOOT + text link underneath */}
            <div className="flex md:hidden flex-col items-center w-full gap-3">
              <button
                onClick={handleBookClick}
                className="w-full min-h-[48px] inline-flex items-center justify-center gap-2.5 px-6 py-3.5 bg-[#EAE8E3] text-[#0B0B0B] active:bg-[#F5F5F5] text-xs tracking-[0.16em] font-sans font-semibold uppercase"
              >
                <span>BOOK A SHOOT</span>
                <ArrowRight size={14} />
              </button>

              <button
                onClick={onExploreClick}
                className="py-2 text-[11px] tracking-[0.16em] text-[#CCCCCC] hover:text-[#F5F5F5] uppercase underline underline-offset-4"
              >
                VIEW PORTFOLIO
              </button>
            </div>

            {/* Desktop CTAs (Preserved Unchanged) */}
            <div className="hidden md:flex flex-wrap items-center gap-5">
              <Magnet magnetStrength={0.22} padding={32}>
                <button
                  onClick={handleBookClick}
                  onMouseEnter={() => setCursor('link')}
                  onMouseLeave={resetCursor}
                  className="group inline-flex items-center gap-2.5 px-7 py-3.5 bg-white text-black hover:bg-neutral-200 transition-colors text-xs tracking-[0.2em] font-sans font-semibold uppercase"
                >
                  <span>BOOK A SHOOT</span>
                  <ArrowRight
                    size={14}
                    className="transform transition-transform duration-300 group-hover:translate-x-1"
                  />
                </button>
              </Magnet>

              <Magnet magnetStrength={0.22} padding={32}>
                <button
                  onClick={onExploreClick}
                  onMouseEnter={() => setCursor('link')}
                  onMouseLeave={resetCursor}
                  className="group inline-flex items-center gap-2.5 px-7 py-3.5 border border-white/45 hover:border-white bg-black/55 hover:bg-white text-white hover:text-black transition-all duration-300 text-xs tracking-[0.2em] font-sans font-medium uppercase"
                >
                  <span>VIEW PORTFOLIO</span>
                </button>
              </Magnet>

              <span className="font-signature text-5xl text-neutral-200 tracking-wide select-none -rotate-3 ml-1 drop-shadow-[0_2px_12px_rgba(0,0,0,0.8)]">
                Nick
              </span>
            </div>
          </div>
        </motion.div>

        {/* Scroll Cue (Desktop) */}
        <motion.div
          style={{ opacity: headingOpacity }}
          className="hidden md:flex absolute bottom-3 left-1/2 -translate-x-1/2 z-[3] flex-col items-center gap-1.5 pointer-events-none"
        >
          <span className="text-[9px] tracking-[0.4em] text-neutral-400 uppercase font-mono">
            SCROLL TO SPLIT LENS
          </span>
          <div className="w-[1px] h-5 bg-white/30" />
        </motion.div>
      </div>
    </section>
  );
};
