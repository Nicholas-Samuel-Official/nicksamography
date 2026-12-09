import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mail, Menu, Phone, X } from 'lucide-react';
import { Logo } from '../brand/Logo';
import { Magnet } from '../reactbits/Magnet';
import { useCursor } from '../../context/CursorContext';
import { InstagramIcon } from '../icons/SocialIcons';

interface NavbarProps {
  activeSection: string;
  onNavigate: (sectionId: string) => void;
}

export const Navbar: React.FC<NavbarProps> = ({ activeSection, onNavigate }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { setCursor, resetCursor } = useCursor();

  const navLinks = [
    { id: 'home', label: 'Home' },
    { id: 'booking', label: 'Book' },
    { id: 'featured', label: 'Featured' },
    { id: 'portfolio', label: 'Portfolio' },
    { id: 'about', label: 'About' },
    { id: 'philosophy', label: 'Philosophy' },
    { id: 'services', label: 'Services' },
    { id: 'contact', label: 'Contact' },
  ];

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 40) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLinkClick = (id: string) => {
    onNavigate(id);
    setMobileMenuOpen(false);
  };

  return (
    <>
      <motion.header
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.2 }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          isScrolled
            ? 'bg-[#0B0B0B]/95 py-3.5 border-b border-[#303030]'
            : 'bg-transparent py-6 border-b border-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-6 md:px-10 flex items-center justify-between">
          {/* Brand Logo on Left */}
          <div 
            onClick={() => handleLinkClick('home')}
            onMouseEnter={() => setCursor('link')}
            onMouseLeave={resetCursor}
            className="flex items-center"
          >
            <Logo size="md" />
          </div>

          {/* Desktop Navigation Links */}
          <nav className="hidden lg:flex items-center gap-8 xl:gap-10">
            {navLinks.map((link) => {
              const isActive = activeSection === link.id;
              return (
                <Magnet key={link.id} magnetStrength={0.2} padding={30}>
                  <button
                    onClick={() => handleLinkClick(link.id)}
                    onMouseEnter={() => setCursor('link')}
                    onMouseLeave={resetCursor}
                    className={`relative text-xs font-medium tracking-[0.12em] transition-colors duration-300 py-1 uppercase font-sans ${
                      isActive ? 'text-[#F5F5F5]' : 'text-[#999999] hover:text-[#F5F5F5]'
                    }`}
                  >
                    {link.label}
                    {isActive && (
                      <motion.span
                        layoutId="activeNavIndicator"
                        className="absolute bottom-0 left-0 right-0 h-[1.5px] bg-white"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                      />
                    )}
                  </button>
                </Magnet>
              );
            })}
          </nav>

          {/* Right Social Icons & CTA */}
          <div className="hidden lg:flex items-center gap-5">
            <Magnet magnetStrength={0.3} padding={20}>
              <a
                href="https://instagram.com/nicksamography"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Instagram"
                onMouseEnter={() => setCursor('link')}
                onMouseLeave={resetCursor}
                className="text-neutral-400 hover:text-white transition-colors duration-300 p-2"
              >
                <InstagramIcon size={17} />
              </a>
            </Magnet>

            <Magnet magnetStrength={0.3} padding={20}>
              <a
                href="mailto:nicholassamuel2006@gmail.com"
                aria-label="Email Nick Samography"
                onMouseEnter={() => setCursor('link')}
                onMouseLeave={resetCursor}
                className="text-neutral-400 hover:text-white transition-colors duration-300 p-2"
              >
                <Mail size={17} strokeWidth={1.5} />
              </a>
            </Magnet>

            <Magnet magnetStrength={0.3} padding={20}>
              <a
                href="tel:7604897672"
                aria-label="Call Nick Samography"
                onMouseEnter={() => setCursor('link')}
                onMouseLeave={resetCursor}
                className="text-neutral-400 hover:text-white transition-colors duration-300 p-2"
              >
                <Phone size={17} strokeWidth={1.5} />
              </a>
            </Magnet>

            <div className="w-[1px] h-4 bg-white/15 ml-1 mr-1" />

            <button
              onClick={() => handleLinkClick('contact')}
              onMouseEnter={() => setCursor('link')}
              onMouseLeave={resetCursor}
              className="text-[10px] tracking-[0.2em] font-mono border border-white/20 hover:border-white text-neutral-300 hover:text-white px-4 py-2 uppercase transition-all duration-300 bg-white/[0.02] hover:bg-white/[0.06]"
            >
              BOOK SHOOT
            </button>
          </div>

          {/* Mobile Menu Trigger */}
          <div className="flex items-center gap-3 lg:hidden">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              aria-label="Toggle Navigation Menu"
              className="text-white p-2 border border-white/10 bg-white/[0.03] rounded-none focus:outline-none"
            >
              {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </motion.header>

      {/* Fullscreen Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4, ease: [0.76, 0, 0.24, 1] }}
            className="fixed inset-0 z-40 bg-[#080808] flex flex-col justify-between px-8 py-24 lg:hidden"
          >
            <div className="flex flex-col space-y-6">
              <span className="text-[10px] tracking-[0.4em] text-neutral-500 font-mono uppercase">
                // NAVIGATION
              </span>
              <div className="flex flex-col space-y-4">
                {navLinks.map((link, idx) => (
                  <motion.button
                    key={link.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.05 * idx, duration: 0.4 }}
                    onClick={() => handleLinkClick(link.id)}
                    className="text-left font-serif text-2xl tracking-[0.1em] text-neutral-300 hover:text-white transition-colors"
                  >
                    {link.label}
                  </motion.button>
                ))}
              </div>
            </div>

            {/* Mobile Drawer Footer */}
            <div className="pt-8 border-t border-white/10 flex flex-col gap-3">
              <span className="text-xs text-neutral-400 tracking-wider">nicholassamuel2006@gmail.com</span>
              <span className="text-xs text-neutral-400 tracking-wider">7604897672 • Chennai</span>
              <div className="flex gap-6 text-neutral-400 pt-1">
                <a href="https://instagram.com/nicksamography" target="_blank" rel="noopener noreferrer" className="hover:text-white">
                  <InstagramIcon size={20} />
                </a>
                <a href="mailto:nicholassamuel2006@gmail.com" className="hover:text-white">
                  <Mail size={20} />
                </a>
                <a href="tel:7604897672" className="hover:text-white">
                  <Phone size={20} />
                </a>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
