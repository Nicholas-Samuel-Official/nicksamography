import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Check } from 'lucide-react';
import { useCursor } from '../../context/CursorContext';
import { submitInquiryToSync } from '../../context/PortfolioSyncContext';
import { BookingMiniature } from '../miniatures/MiniatureScenes';
import { HeroMiniatureStudio } from '../hero/HeroMiniatureStudio';

interface BookingSectionProps {
  preselectedService?: string;
}

const BOOKING_SERVICES = [
  'Portrait Photography',
  'Automotive & Commercial',
  'Events & Private Gatherings',
  'Travel & Expeditions',
  'Creative Commissions',
];

export const BookingSection: React.FC<BookingSectionProps> = ({
  preselectedService = '',
}) => {
  const { setCursor, resetCursor } = useCursor();
  const nameInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    service: preselectedService || 'Portrait Photography',
    preferredDate: '',
    clientName: '',
    email: '',
    phone: '',
    projectDescription: '',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);

  useEffect(() => {
    if (preselectedService) {
      setFormData((prev) => ({ ...prev, service: preselectedService }));
    }
  }, [preselectedService]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    await submitInquiryToSync({
      source: 'Booking',
      clientName: formData.clientName,
      contactInfo: [formData.email, formData.phone].filter(Boolean).join(' • '),
      service: formData.service,
      preferredDate: formData.preferredDate,
      projectDescription: formData.projectDescription,
    });

    setIsSubmitting(false);
    setIsSubmitted(true);
    setTimeout(() => {
      setIsSubmitted(false);
      setFormData({
        service: 'Portrait Photography',
        preferredDate: '',
        clientName: '',
        email: '',
        phone: '',
        projectDescription: '',
      });
    }, 5000);
  };

  return (
    <section
      id="booking"
      className="relative w-full py-24 md:py-28 px-6 md:px-10 bg-[#0B0B0B] select-none border-t border-b border-[#303030]"
    >
      <div className="max-w-6xl mx-auto">
        <HeroMiniatureStudio variant="booking-mobile" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Column: Compact Editorial Header & Miniature Diorama */}
          <div className="lg:col-span-4 flex flex-col justify-between">
            <div>
              <span className="text-[11px] tracking-[0.16em] text-[#999999] uppercase block mb-3">
                01 — Commissions
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-medium tracking-tight text-[#F5F5F5] leading-tight mb-4">
                Book a Shoot.
              </h2>
              <p className="text-sm text-[#999999] font-normal leading-relaxed max-w-xs mb-8">
                Select a discipline, preferred date, and brief to schedule a session.
              </p>
            </div>

            {/* Miniature Photographer Setting Up Tripod & Client */}
            <div className="pt-6 border-t border-[#303030]">
              <BookingMiniature />
            </div>
          </div>

          {/* Right Column: Printed Editorial Form */}
          <div className="lg:col-span-8">
            <div className="border border-[#303030] bg-[#141414] p-7 sm:p-10">
              {isSubmitted ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="py-14 text-center flex flex-col items-center justify-center"
                >
                  <div className="w-10 h-10 border border-[#F5F5F5] text-[#F5F5F5] flex items-center justify-center mb-4">
                    <Check size={18} />
                  </div>
                  <h3 className="font-serif text-2xl text-[#F5F5F5] font-medium mb-2">
                    Enquiry Received
                  </h3>
                  <p className="text-sm text-[#999999] max-w-sm">
                    Your brief has been logged. Nick will reply within 24 hours.
                  </p>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  {/* Discipline Selector */}
                  <div>
                    <label className="block text-[11px] tracking-[0.12em] text-[#999999] uppercase mb-2.5">
                      Photography Service
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                      {BOOKING_SERVICES.map((srv) => {
                        const isSelected =
                          formData.service.toLowerCase() === srv.toLowerCase();
                        return (
                          <button
                            type="button"
                            key={srv}
                            onClick={() => setFormData({ ...formData, service: srv })}
                            className={`px-3 py-2.5 text-xs text-left transition-colors border ${
                              isSelected
                                ? 'border-[#EAE8E3] bg-[#EAE8E3] text-[#0B0B0B] font-medium'
                                : 'border-[#303030] bg-[#0B0B0B] text-[#999999] hover:border-[#F5F5F5] hover:text-[#F5F5F5]'
                            }`}
                          >
                            {srv}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Client Name & Preferred Date */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="booking-client-name"
                        className="block text-[11px] tracking-[0.12em] text-[#999999] uppercase mb-2"
                      >
                        Client Name
                      </label>
                      <input
                        ref={nameInputRef}
                        id="booking-client-name"
                        type="text"
                        required
                        value={formData.clientName}
                        onChange={(e) =>
                          setFormData({ ...formData, clientName: e.target.value })
                        }
                        placeholder="Full name"
                        className="w-full bg-[#0B0B0B] border border-[#303030] focus:border-[#F5F5F5] text-[#F5F5F5] px-3.5 py-2.5 text-sm focus:outline-none transition-colors placeholder:text-[#555555]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="booking-preferred-date"
                        className="block text-[11px] tracking-[0.12em] text-[#999999] uppercase mb-2"
                      >
                        Preferred Date
                      </label>
                      <input
                        id="booking-preferred-date"
                        type="date"
                        required
                        value={formData.preferredDate}
                        onChange={(e) =>
                          setFormData({ ...formData, preferredDate: e.target.value })
                        }
                        className="w-full bg-[#0B0B0B] border border-[#303030] focus:border-[#F5F5F5] text-[#F5F5F5] px-3.5 py-2.5 text-sm focus:outline-none transition-colors [color-scheme:dark]"
                      />
                    </div>
                  </div>

                  {/* Email & Phone Number */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label
                        htmlFor="booking-email"
                        className="block text-[11px] tracking-[0.12em] text-[#999999] uppercase mb-2"
                      >
                        Email Address
                      </label>
                      <input
                        id="booking-email"
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) =>
                          setFormData({ ...formData, email: e.target.value })
                        }
                        placeholder="email@domain.com"
                        className="w-full bg-[#0B0B0B] border border-[#303030] focus:border-[#F5F5F5] text-[#F5F5F5] px-3.5 py-2.5 text-sm focus:outline-none transition-colors placeholder:text-[#555555]"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="booking-phone"
                        className="block text-[11px] tracking-[0.12em] text-[#999999] uppercase mb-2"
                      >
                        Phone Number
                      </label>
                      <input
                        id="booking-phone"
                        type="tel"
                        required
                        value={formData.phone}
                        onChange={(e) =>
                          setFormData({ ...formData, phone: e.target.value })
                        }
                        placeholder="+91 98765 43210"
                        className="w-full bg-[#0B0B0B] border border-[#303030] focus:border-[#F5F5F5] text-[#F5F5F5] px-3.5 py-2.5 text-sm focus:outline-none transition-colors placeholder:text-[#555555]"
                      />
                    </div>
                  </div>

                  {/* Project Description */}
                  <div>
                    <label
                      htmlFor="booking-project-description"
                      className="block text-[11px] tracking-[0.12em] text-[#999999] uppercase mb-2"
                    >
                      Project Description
                    </label>
                    <textarea
                      id="booking-project-description"
                      required
                      rows={3}
                      value={formData.projectDescription}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          projectDescription: e.target.value,
                        })
                      }
                      placeholder="Location, mood, and deliverables..."
                      className="w-full bg-[#0B0B0B] border border-[#303030] focus:border-[#F5F5F5] text-[#F5F5F5] px-3.5 py-2.5 text-sm focus:outline-none transition-colors resize-none placeholder:text-[#555555]"
                    />
                  </div>

                  {/* Submit Button */}
                  <div className="pt-1">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      onMouseEnter={() => setCursor('link')}
                      onMouseLeave={resetCursor}
                      className="group inline-flex items-center gap-3 px-7 py-3.5 bg-[#EAE8E3] text-[#0B0B0B] hover:bg-[#F5F5F5] text-xs font-medium tracking-[0.14em] uppercase transition-colors disabled:opacity-50"
                    >
                      <span>{isSubmitting ? 'Submitting...' : 'Submit Enquiry'}</span>
                      <ArrowRight
                        size={14}
                        className="transform transition-transform duration-300 group-hover:translate-x-1"
                      />
                    </button>
                  </div>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
