import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { useCursor } from '../../context/CursorContext';
import { submitInquiryToSync } from '../../context/PortfolioSyncContext';
import { ContactMiniature } from '../miniatures/MiniatureScenes';

interface ContactSectionProps {
  preselectedService?: string;
}

export const ContactSection: React.FC<ContactSectionProps> = ({
  preselectedService = '',
}) => {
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

  useEffect(() => {
    if (preselectedService) {
      setFormData((prev) => ({ ...prev, projectType: preselectedService }));
    }
  }, [preselectedService]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    await submitInquiryToSync({
      source: 'Contact',
      clientName: formData.name,
      contactInfo: formData.email,
      service: formData.projectType,
      location: formData.location,
      budget: formData.budget,
      projectDescription: formData.message,
    });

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
    <section
      id="contact"
      className="relative w-full bg-[#0B0B0B] py-24 md:py-28 px-6 md:px-10 select-none"
    >
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16">
          {/* Left Column */}
          <div className="lg:col-span-5 flex flex-col justify-between">
            <div>
              <span className="text-[11px] tracking-[0.16em] text-[#999999] uppercase block mb-3">
                07 — Contact
              </span>

              <h2 className="font-serif text-3xl sm:text-4xl font-medium tracking-tight text-[#F5F5F5] leading-tight mb-4">
                Direct Enquiries
              </h2>

              <p className="text-[#999999] text-sm leading-relaxed mb-8 max-w-sm">
                For commercial licensing, exhibition prints, or press requests.
              </p>

              <div className="space-y-5">
                <div>
                  <span className="text-[11px] tracking-[0.12em] text-[#999999] uppercase block mb-1">
                    Email
                  </span>
                  <a
                    href="mailto:nicholassamuel2006@gmail.com"
                    onMouseEnter={() => setCursor('link')}
                    onMouseLeave={resetCursor}
                    className="font-serif text-lg text-[#F5F5F5] hover:text-[#999999] transition-colors"
                  >
                    nicholassamuel2006@gmail.com
                  </a>
                </div>

                <div>
                  <span className="text-[11px] tracking-[0.12em] text-[#999999] uppercase block mb-1">
                    Phone
                  </span>
                  <a
                    href="tel:7604897672"
                    onMouseEnter={() => setCursor('link')}
                    onMouseLeave={resetCursor}
                    className="font-serif text-lg text-[#F5F5F5] hover:text-[#999999] transition-colors"
                  >
                    7604897672
                  </a>
                </div>

                <div>
                  <span className="text-[11px] tracking-[0.12em] text-[#999999] uppercase block mb-1">
                    Location
                  </span>
                  <p className="text-sm text-[#F5F5F5]">Chennai, India</p>
                </div>

                <div>
                  <span className="text-[11px] tracking-[0.12em] text-[#999999] uppercase block mb-1">
                    Social
                  </span>
                  <div className="flex items-center gap-4 text-xs text-[#999999]">
                    <a
                      href="https://instagram.com/nicksamography"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-[#F5F5F5] transition-colors"
                    >
                      @nicksamography
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Miniature Photographer Packing Bag & Walking Away */}
            <div className="mt-10 pt-6 border-t border-[#303030]">
              <ContactMiniature />
            </div>
          </div>

          {/* Right Column: Printed Editorial Contact Form */}
          <div className="lg:col-span-7">
            <div className="border border-[#303030] bg-[#141414] p-7 sm:p-10">
              {isSuccess ? (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="py-16 text-center flex flex-col items-center justify-center"
                >
                  <div className="w-11 h-11 border border-[#F5F5F5] text-[#F5F5F5] flex items-center justify-center mb-4">
                    <CheckCircle2 size={20} />
                  </div>
                  <h3 className="font-serif text-2xl text-[#F5F5F5] font-medium mb-2">
                    Enquiry Transmitted
                  </h3>
                  <p className="text-sm text-[#999999] max-w-sm">
                    Thank you. Nick will review your brief and reply within 24 hours.
                  </p>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-[11px] tracking-[0.12em] text-[#999999] uppercase mb-2">
                        Name
                      </label>
                      <input
                        type="text"
                        required
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="Full name"
                        className="w-full bg-[#0B0B0B] border border-[#303030] focus:border-[#F5F5F5] text-[#F5F5F5] px-3.5 py-2.5 text-sm focus:outline-none transition-colors placeholder:text-[#555555]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] tracking-[0.12em] text-[#999999] uppercase mb-2">
                        Email
                      </label>
                      <input
                        type="email"
                        required
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="email@domain.com"
                        className="w-full bg-[#0B0B0B] border border-[#303030] focus:border-[#F5F5F5] text-[#F5F5F5] px-3.5 py-2.5 text-sm focus:outline-none transition-colors placeholder:text-[#555555]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] tracking-[0.12em] text-[#999999] uppercase mb-2">
                      Discipline
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {projectTypes.map((type) => {
                        const isSelected = formData.projectType === type;
                        return (
                          <button
                            type="button"
                            key={type}
                            onClick={() => setFormData({ ...formData, projectType: type })}
                            className={`p-2.5 text-xs text-left transition-colors border ${
                              isSelected
                                ? 'border-[#EAE8E3] bg-[#EAE8E3] text-[#0B0B0B] font-medium'
                                : 'border-[#303030] bg-[#0B0B0B] text-[#999999] hover:text-[#F5F5F5] hover:border-[#F5F5F5]'
                            }`}
                          >
                            {type}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                    <div>
                      <label className="block text-[11px] tracking-[0.12em] text-[#999999] uppercase mb-2">
                        Location
                      </label>
                      <input
                        type="text"
                        value={formData.location}
                        onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                        placeholder="City or studio"
                        className="w-full bg-[#0B0B0B] border border-[#303030] focus:border-[#F5F5F5] text-[#F5F5F5] px-3.5 py-2.5 text-sm focus:outline-none transition-colors placeholder:text-[#555555]"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] tracking-[0.12em] text-[#999999] uppercase mb-2">
                        Estimated Budget
                      </label>
                      <select
                        value={formData.budget}
                        onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                        className="w-full bg-[#0B0B0B] border border-[#303030] focus:border-[#F5F5F5] text-[#F5F5F5] px-3.5 py-2.5 text-sm focus:outline-none transition-colors"
                      >
                        <option value="Under $5,000">Under $5,000</option>
                        <option value="$5,000 - $15,000">$5,000 - $15,000</option>
                        <option value="$15,000 - $35,000">$15,000 - $35,000</option>
                        <option value="$35,000+">$35,000+</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] tracking-[0.12em] text-[#999999] uppercase mb-2">
                      Message
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      placeholder="Concept, dates, and deliverables..."
                      className="w-full bg-[#0B0B0B] border border-[#303030] focus:border-[#F5F5F5] text-[#F5F5F5] px-3.5 py-2.5 text-sm focus:outline-none transition-colors resize-none placeholder:text-[#555555]"
                    />
                  </div>

                  <div className="pt-1">
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      onMouseEnter={() => setCursor('link')}
                      onMouseLeave={resetCursor}
                      className="group inline-flex items-center gap-3 px-7 py-3.5 bg-[#EAE8E3] text-[#0B0B0B] hover:bg-[#F5F5F5] text-xs font-medium tracking-[0.14em] uppercase transition-colors disabled:opacity-50"
                    >
                      <span>{isSubmitting ? 'Sending...' : 'Send Enquiry'}</span>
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
