import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { ScrollReveal } from '../reactbits/ScrollReveal';
import { Magnet } from '../reactbits/Magnet';
import { useCursor } from '../../context/CursorContext';

interface ContactSectionProps {
  preselectedService?: string;
}

export const ContactSection: React.FC<ContactSectionProps> = ({ preselectedService = '' }) => {
  const { setCursor, resetCursor } = useCursor();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    projectType: preselectedService || 'Commercial / Editorial',
    location: '',
    budget: '$5,000 - $15,000',
    message: '',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  // Sync preselectedService
  React.useEffect(() => {
    if (preselectedService) {
      setFormData((prev) => ({ ...prev, projectType: preselectedService }));
    }
  }, [preselectedService]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    // Simulate luxury API submission
    setTimeout(() => {
      setIsSubmitting(false);
      setIsSuccess(true);
      setTimeout(() => {
        setIsSuccess(false);
        setFormData({
          name: '',
          email: '',
          projectType: 'Commercial / Editorial',
          location: '',
          budget: '$5,000 - $15,000',
          message: '',
        });
      }, 5000);
    }, 1200);
  };

  const projectTypes = [
    'Commercial / Editorial',
    'Automotive Campaign',
    'Portrait Session',
    'Expedition / Travel',
    'Private Event',
    'Fine Art Print',
  ];

  return (
    <section id="contact" className="relative w-full bg-[#050505] py-28 px-6 md:px-10 select-none">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          {/* Left Column: Editorial Headline & Direct Contacts */}
          <div className="lg:col-span-5 flex flex-col justify-between">
            <div>
              <ScrollReveal direction="left">
                <div className="flex items-center gap-3 mb-4">
                  <span className="w-8 h-[1px] bg-white/40" />
                  <span className="text-[11px] font-mono tracking-[0.35em] text-neutral-400 uppercase">
                    // COMMISSIONS & INQUIRIES
                  </span>
                </div>

                <h2 className="font-serif text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-white uppercase leading-[0.95] mb-8">
                  LET&apos;S CREATE<br />
                  SOMETHING<br />
                  TIMELESS.
                </h2>
              </ScrollReveal>

              <ScrollReveal direction="up" delay={0.2}>
                <p className="text-neutral-400 text-sm sm:text-base font-light leading-relaxed mb-10 max-w-md">
                  Available globally for commercial photography, private commissions, and remote expeditions. Let&apos;s discuss vision, locations, and timelines.
                </p>
              </ScrollReveal>

              {/* Direct Channels */}
              <ScrollReveal direction="up" delay={0.3}>
                <div className="space-y-6">
                  <div>
                    <span className="text-[10px] font-mono tracking-widest text-neutral-500 uppercase block mb-1">
                      DIRECT EMAIL
                    </span>
                    <a
                      href="mailto:hello@nicksamography.com"
                      onMouseEnter={() => setCursor('link')}
                      onMouseLeave={resetCursor}
                      className="font-serif text-lg md:text-xl text-white hover:text-neutral-300 transition-colors"
                    >
                      hello@nicksamography.com
                    </a>
                  </div>

                  <div>
                    <span className="text-[10px] font-mono tracking-widest text-neutral-500 uppercase block mb-1">
                      STUDIO LOCATION
                    </span>
                    <p className="text-sm text-neutral-300 font-light">
                      Global Traveler • Primary Studios in Zurich & Tokyo
                    </p>
                  </div>

                  <div>
                    <span className="text-[10px] font-mono tracking-widest text-neutral-500 uppercase block mb-1">
                      SOCIAL & ARCHIVE
                    </span>
                    <div className="flex items-center gap-4 text-xs font-mono text-neutral-400">
                      <a href="https://instagram.com/nicksamography" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">
                        @NICKSAMOGRAPHY
                      </a>
                      <span>•</span>
                      <a href="https://behance.net" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">
                        BEHANCE
                      </a>
                    </div>
                  </div>
                </div>
              </ScrollReveal>
            </div>

            {/* Availability Status */}
            <ScrollReveal direction="up" delay={0.4}>
              <div className="mt-12 pt-6 border-t border-white/10 flex items-center gap-3">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                <span className="text-[11px] font-mono text-neutral-300 uppercase tracking-widest">
                  CURRENTLY BOOKING Q3/Q4 2026 ASSIGNMENTS
                </span>
              </div>
            </ScrollReveal>
          </div>

          {/* Right Column: Luxury Minimal Contact Form */}
          <div className="lg:col-span-7">
            <ScrollReveal direction="up" delay={0.2}>
              <div className="border border-white/15 bg-[#0c0c0c] p-8 md:p-12 relative shadow-2xl">
                {/* Form Header */}
                <div className="mb-8 pb-4 border-b border-white/10 flex items-center justify-between">
                  <span className="text-xs font-mono tracking-[0.25em] text-neutral-400 uppercase">
                    INQUIRY BRIEF
                  </span>
                  <span className="text-[10px] font-mono text-neutral-500">
                    EST. RESPONSE &lt; 24H
                  </span>
                </div>

                {isSuccess ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="py-16 text-center flex flex-col items-center justify-center"
                  >
                    <div className="w-12 h-12 rounded-full border border-emerald-500/50 bg-emerald-500/10 text-emerald-400 flex items-center justify-center mb-4">
                      <CheckCircle2 size={24} />
                    </div>
                    <h3 className="font-serif text-2xl text-white font-bold tracking-wide uppercase mb-2">
                      INQUIRY TRANSMITTED
                    </h3>
                    <p className="text-sm text-neutral-400 font-light max-w-sm">
                      Thank you for reaching out. Nick will review your project brief and get back to you within 24 hours.
                    </p>
                  </motion.div>
                ) : (
                  <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Name & Email Row */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-[10px] font-mono tracking-[0.25em] text-neutral-400 uppercase mb-2">
                          YOUR NAME *
                        </label>
                        <input
                          type="text"
                          required
                          value={formData.name}
                          onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                          placeholder="Julian Vance"
                          className="w-full bg-black/50 border border-white/15 focus:border-white text-white px-4 py-3 text-sm focus:outline-none transition-colors"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-mono tracking-[0.25em] text-neutral-400 uppercase mb-2">
                          EMAIL ADDRESS *
                        </label>
                        <input
                          type="email"
                          required
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          placeholder="julian@brand.com"
                          className="w-full bg-black/50 border border-white/15 focus:border-white text-white px-4 py-3 text-sm focus:outline-none transition-colors"
                        />
                      </div>
                    </div>

                    {/* Project Type Select */}
                    <div>
                      <label className="block text-[10px] font-mono tracking-[0.25em] text-neutral-400 uppercase mb-2">
                        PROJECT SCOPE / DISCIPLINE
                      </label>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {projectTypes.map((type) => {
                          const isSelected = formData.projectType === type;
                          return (
                            <button
                              type="button"
                              key={type}
                              onClick={() => setFormData({ ...formData, projectType: type })}
                              className={`p-2.5 text-[11px] font-mono tracking-wider text-left transition-all border ${
                                isSelected
                                  ? 'border-white bg-white text-black font-semibold'
                                  : 'border-white/10 bg-black/30 text-neutral-400 hover:text-white hover:border-white/30'
                              }`}
                            >
                              {type}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Location & Estimated Budget */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <div>
                        <label className="block text-[10px] font-mono tracking-[0.25em] text-neutral-400 uppercase mb-2">
                          SHOOT LOCATION / CITY
                        </label>
                        <input
                          type="text"
                          value={formData.location}
                          onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                          placeholder="e.g. St. Moritz or Studio"
                          className="w-full bg-black/50 border border-white/15 focus:border-white text-white px-4 py-3 text-sm focus:outline-none transition-colors"
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-mono tracking-[0.25em] text-neutral-400 uppercase mb-2">
                          ESTIMATED BUDGET
                        </label>
                        <select
                          value={formData.budget}
                          onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                          className="w-full bg-black/50 border border-white/15 focus:border-white text-white px-4 py-3 text-sm focus:outline-none transition-colors"
                        >
                          <option value="Under $5,000">Under $5,000</option>
                          <option value="$5,000 - $15,000">$5,000 - $15,000</option>
                          <option value="$15,000 - $35,000">$15,000 - $35,000</option>
                          <option value="$35,000+">$35,000+</option>
                        </select>
                      </div>
                    </div>

                    {/* Message Box */}
                    <div>
                      <label className="block text-[10px] font-mono tracking-[0.25em] text-neutral-400 uppercase mb-2">
                        PROJECT BRIEF / DETAILS *
                      </label>
                      <textarea
                        required
                        rows={4}
                        value={formData.message}
                        onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                        placeholder="Tell me about the concept, dates, deliverables, or creative direction..."
                        className="w-full bg-black/50 border border-white/15 focus:border-white text-white px-4 py-3 text-sm focus:outline-none transition-colors resize-none"
                      />
                    </div>

                    {/* Submit Button */}
                    <div className="pt-2">
                      <Magnet magnetStrength={0.25} padding={30}>
                        <button
                          type="submit"
                          disabled={isSubmitting}
                          onMouseEnter={() => setCursor('link')}
                          onMouseLeave={resetCursor}
                          className="group w-full sm:w-auto inline-flex items-center justify-center gap-3 px-8 py-4 bg-white text-black font-sans text-xs font-bold tracking-[0.25em] uppercase hover:bg-neutral-200 transition-all disabled:opacity-50"
                        >
                          <span>{isSubmitting ? 'TRANSMITTING...' : 'SEND INQUIRY'}</span>
                          <ArrowRight
                            size={15}
                            className="transform transition-transform duration-300 group-hover:translate-x-1"
                          />
                        </button>
                      </Magnet>
                    </div>
                  </form>
                )}
              </div>
            </ScrollReveal>
          </div>
        </div>
      </div>
    </section>
  );
};
