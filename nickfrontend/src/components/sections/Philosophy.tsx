import React from 'react';

const PRINCIPLES = [
  {
    number: '01',
    title: 'Observe.',
    sentence: 'Wait for natural light and authentic movement to align without interference.',
  },
  {
    number: '02',
    title: 'Compose.',
    sentence: 'Strip away distraction until only form, balance, and quiet tension remain.',
  },
  {
    number: '03',
    title: 'Capture.',
    sentence: 'Release the shutter at the exact fraction of a second that holds the story.',
  },
];

export const Philosophy: React.FC = () => {
  return (
    <section
      id="philosophy"
      className="relative w-full bg-[#0B0B0B] py-24 md:py-28 px-6 md:px-10 select-none border-b border-[#303030]"
    >
      <div className="max-w-6xl mx-auto">
        <div className="mb-14 pb-6 border-b border-[#303030] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="text-[11px] tracking-[0.16em] text-[#999999] uppercase block mb-2">
              05 — Approach
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-medium tracking-tight text-[#F5F5F5]">
              Philosophy
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12">
          {PRINCIPLES.map((item) => (
            <div key={item.number} className="pt-4 border-t border-[#303030]">
              <span className="text-xs tracking-[0.14em] text-[#999999] block mb-4">
                {item.number} —
              </span>
              <h3 className="font-serif text-2xl sm:text-3xl font-medium text-[#F5F5F5] mb-3">
                {item.title}
              </h3>
              <p className="text-sm text-[#999999] leading-relaxed">
                {item.sentence}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
