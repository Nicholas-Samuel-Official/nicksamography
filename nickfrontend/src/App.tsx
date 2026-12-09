import React, { useState, useEffect } from 'react';
import Lenis from 'lenis';
import { CursorProvider } from './context/CursorContext';
import { PortfolioSyncProvider } from './context/PortfolioSyncContext';
import { CustomCursor } from './components/cursor/CustomCursor';
import { Preloader } from './components/preloader/Preloader';
import { Navbar } from './components/navigation/Navbar';
import { FilmScrollProgress } from './components/navigation/FilmScrollProgress';
import { Hero } from './components/hero/Hero';
import { BookingSection } from './components/sections/BookingSection';
import { FeaturedWork } from './components/sections/FeaturedWork';
import { PortfolioGallery } from './components/portfolio/PortfolioGallery';
import { AboutSection } from './components/sections/AboutSection';
import { Philosophy } from './components/sections/Philosophy';
import { ServicesSection } from './components/sections/ServicesSection';
import { ContactSection } from './components/sections/ContactSection';
import { Footer } from './components/footer/Footer';
import type { CategoryType } from './types/portfolio';

export const App: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [activeSection, setActiveSection] = useState('home');
  const [selectedCategory, setSelectedCategory] = useState<CategoryType>('ALL');
  const [selectedService, setSelectedService] = useState<string>('');

  // Setup Lenis Smooth Scroll (native touch momentum preserved on iOS/Android)
  useEffect(() => {
    const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    if (isTouch) return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
    });

    let rafId = 0;
    function raf(time: number) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }

    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  // Track active section via IntersectionObserver
  useEffect(() => {
    const sections = document.querySelectorAll('section[id]');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveSection(entry.target.id);
          }
        });
      },
      { threshold: 0.25 }
    );

    sections.forEach((s) => observer.observe(s));
    return () => sections.forEach((s) => observer.unobserve(s));
  }, [loading]);

  const handleNavigate = (sectionId: string) => {
    const elem = document.getElementById(sectionId);
    if (elem) {
      elem.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSelectFeaturedCategory = (category: CategoryType) => {
    setSelectedCategory(category);
    const portfolioElem = document.getElementById('portfolio');
    if (portfolioElem) {
      portfolioElem.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleBookService = (serviceTitle: string) => {
    setSelectedService(serviceTitle);
    const bookingElem = document.getElementById('booking');
    if (bookingElem) {
      bookingElem.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <PortfolioSyncProvider>
      <CursorProvider>
      {/* Subtle Film Grain Texture */}
      <div className="film-grain" />

      {/* Custom Desktop Cursor */}
      <CustomCursor />

      {/* Cinematic Initial Loading Screen */}
      {loading && <Preloader onComplete={() => setLoading(false)} />}

      {/* Main Monochrome Editorial Experience */}
      <div className="relative min-h-screen bg-[#0B0B0B] text-[#F5F5F5] flex flex-col justify-between">
        {/* Discreet Film-Inspired Scroll Progress Indicator */}
        <FilmScrollProgress />

        {/* Global Sticky Navigation */}
        <Navbar activeSection={activeSection} onNavigate={handleNavigate} />

        {/* Main Content Sections */}
        <main className="relative z-10 flex-1 w-full">
          {/* 1. Entry Page — Cinematic Hero with Hero-Only 3D Camera Disassembly */}
          <Hero onExploreClick={() => handleNavigate('portfolio')} />

          {/* 2. Dedicated Booking Section */}
          <BookingSection preselectedService={selectedService} />

          {/* 3. Featured Work (Asymmetric Editorial Showcase) */}
          <FeaturedWork
            onSelectCategory={handleSelectFeaturedCategory}
            onViewAll={() => handleNavigate('portfolio')}
          />

          {/* 4. Portfolio Gallery (Masonry + Pure Full-Bleed Second Tiles) */}
          <PortfolioGallery
            selectedCategory={selectedCategory}
            onCategoryChange={setSelectedCategory}
          />

          {/* 5. About the Photographer */}
          <AboutSection />

          {/* 6. Photography Philosophy */}
          <Philosophy />

          {/* 7. Services */}
          <ServicesSection onBookClick={handleBookService} />

          {/* 8. Contact */}
          <ContactSection preselectedService={selectedService} />
        </main>

        {/* 9. Footer & Social Links */}
        <Footer onNavigate={handleNavigate} />
      </div>
    </CursorProvider>
    </PortfolioSyncProvider>
  );
};

export default App;
