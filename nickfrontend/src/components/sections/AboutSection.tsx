import React from 'react';
import { useCursor } from '../../context/CursorContext';

export const AboutSection: React.FC = () => {
  const { setCursor, resetCursor } = useCursor();

  return (
    <section
      id="about"
      className="relative w-full matte-paper text-[#0B0B0B] py-24 md:py-28 px-6 md:px-10 select-none border-b border-[#303030]/25"
    >
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Portrait Image */}
          <div className="lg:col-span-5">
            <div
              className="relative overflow-hidden border border-[#0B0B0B]/20 bg-[#141414] aspect-[4/5] group cursor-pointer"
              onMouseEnter={() => setCursor('view', 'NICK')}
              onMouseLeave={resetCursor}
            >
              <img
                src="/images/nick-profile.jpg"
                alt="Nick Samography"
                className="w-full h-full object-cover object-top filter grayscale contrast-[1.18] group-hover:scale-[1.03] transition-transform duration-700 ease-out"
                loading="lazy"
              />
            </div>
          </div>

          {/* Compact Editorial Introduction (2–3 short sentences, no stats or filler) */}
          <div className="lg:col-span-7 flex flex-col justify-center">
            <span className="text-[11px] tracking-[0.16em] text-[#555555] uppercase block mb-3">
              04 — About
            </span>

            <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-medium tracking-tight text-[#0B0B0B] leading-tight mb-6">
              Nicholas Samuel
            </h2>

            <p className="text-[#2A2A2A] text-base sm:text-lg font-normal leading-relaxed max-w-xl">
              Independent photographer working across editorial portraiture, motorsport, wildlife, and architecture. Focused on honest light, patient framing, and unhurried visual storytelling. Available for commissions worldwide.
            </p>

            <div className="mt-8 pt-6 border-t border-[#0B0B0B]/15 flex items-center justify-between max-w-xl">
              <span className="font-signature text-4xl text-[#0B0B0B] -rotate-3">
                Nick
              </span>
              <span className="text-[11px] tracking-[0.12em] text-[#555555] uppercase">
                Visual Archive
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
