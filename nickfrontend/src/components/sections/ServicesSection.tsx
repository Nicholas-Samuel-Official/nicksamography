import React from 'react';
import { ArrowUpRight } from 'lucide-react';
import { SERVICES_LIST } from '../../data/portfolioData';
import { useCursor } from '../../context/CursorContext';

interface ServicesSectionProps {
  onBookClick: (serviceTitle: string) => void;
}

export const ServicesSection: React.FC<ServicesSectionProps> = ({ onBookClick }) => {
  const { setCursor, resetCursor } = useCursor();

  return (
    <section
      id="services"
      className="relative w-full bg-[#141414] py-24 md:py-28 px-6 md:px-10 select-none border-b border-[#303030]"
    >
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 pb-6 border-b border-[#303030] gap-4">
          <div>
            <span className="text-[11px] tracking-[0.16em] text-[#999999] uppercase block mb-2">
              06 — Commissions
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-medium tracking-tight text-[#F5F5F5]">
              Services
            </h2>
          </div>

          <p className="text-sm text-[#999999] max-w-sm">
            Editorial portraiture, commercial automotive campaigns, and remote assignments.
          </p>
        </div>

        <div className="divide-y divide-[#303030] border-t border-b border-[#303030]">
          {SERVICES_LIST.map((service) => (
            <div
              key={service.id}
              onClick={() => onBookClick(service.title)}
              onMouseEnter={() => setCursor('link')}
              onMouseLeave={resetCursor}
              className="group py-7 flex flex-col md:flex-row md:items-center justify-between gap-6 cursor-pointer hover:bg-[#0B0B0B]/50 px-2 transition-colors"
            >
              <div className="flex items-baseline gap-6 md:w-5/12">
                <span className="text-xs text-[#999999]">{service.number}</span>
                <h3 className="font-serif text-xl sm:text-2xl font-medium text-[#F5F5F5]">
                  {service.title}
                </h3>
              </div>

              <p className="text-sm text-[#999999] md:w-5/12 leading-relaxed">
                {service.description}
              </p>

              <div className="flex items-center justify-end md:w-2/12">
                <span className="inline-flex items-center gap-1.5 text-xs tracking-[0.12em] uppercase text-[#F5F5F5] border border-[#303030] group-hover:bg-[#EAE8E3] group-hover:text-[#0B0B0B] group-hover:border-[#EAE8E3] px-3.5 py-2 transition-colors">
                  <span>Book</span>
                  <ArrowUpRight size={13} />
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
