import React, { useState, useEffect } from 'react';
import Lenis from 'lenis';
import { CursorProvider } from './context/CursorContext';
import { CustomCursor } from './components/cursor/CustomCursor';
import { Preloader } from './components/preloader/Preloader';
import { Navbar } from './components/navigation/Navbar';
import { Hero } from './components/hero/Hero';
import { FeaturedWork } from './components/sections/FeaturedWork';
import { ValuePillars } from './components/sections/ValuePillars';
import { PortfolioGallery } from './components/portfolio/PortfolioGallery';
import { AboutSection } from './components/sections/AboutSection';
import { Philosophy } from './components/sections/Philosophy';
import { ServicesSection } from './components/sections/ServicesSection';
import { AutomotiveSection } from './components/sections/AutomotiveSection';
import { InstagramSection } from './components/sections/InstagramSection';
import { ContactSection } from './components/sections/ContactSection';
import { Footer } from './components/footer/Footer';
import type { CategoryType } from './types/portfolio';

export const App: React.FC = () => {
  const [loading, setLoading] = useState(true);
  const [activeSection, setActiveSection] = useState('home');
  const [selectedCategory, setSelectedCategory] = useState<CategoryType>('ALL');
  const [selectedService, setSelectedService] = useState<string>('');

  // Setup Lenis Smooth Scroll
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      touchMultiplier: 2,
    });

    function raf(time: number) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }

    requestAnimationFrame(raf);

    return () => {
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
      { threshold: 0.35 }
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
    const contactElem = document.getElementById('contact');
    if (contactElem) {
      contactElem.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleViewAutomotive = () => {
    setSelectedCategory('AUTOMOTIVE');
    const portfolioElem = document.getElementById('portfolio');
    if (portfolioElem) {
      portfolioElem.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <CursorProvider>
      {/* Film Grain Texture for Luxury Editorial Vibe */}
      <div className="film-grain" />

      {/* Custom Desktop Cursor */}
      <CustomCursor />

      {/* Cinematic Initial Loading Screen */}
      {loading && <Preloader onComplete={() => setLoading(false)} />}

      {/* Main Portfolio Experience */}
      <div className="relative min-h-screen bg-[#060606] text-neutral-100 flex flex-col justify-between">
        {/* Global Sticky Navigation */}
        <Navbar
          activeSection={activeSection}
          onNavigate={handleNavigate}
        />

        {/* Main Content Sections */}
        <main className="flex-1 w-full">
          {/* Hero Section */}
          <Hero
            onExploreClick={() => handleNavigate('portfolio')}
          />

          {/* Featured Work Grid (5 Columns) */}
          <FeaturedWork
            onSelectCategory={handleSelectFeaturedCategory}
            onViewAll={() => handleNavigate('portfolio')}
          />

          {/* 3 Value Pillars */}
          <ValuePillars />

          {/* Dedicated Full Portfolio with Live Category Filter Tabs */}
          <PortfolioGallery
            selectedCategory={selectedCategory}
            onCategoryChange={setSelectedCategory}
          />

          {/* Behind The Lens (About) */}
          <AboutSection />

          {/* Photography Philosophy ("THE WAY I SEE IT") */}
          <Philosophy />

          {/* Services & Commercial Work */}
          <ServicesSection
            onBookClick={handleBookService}
          />

          {/* Automotive Magazine Editorial Showcase */}
          <AutomotiveSection
            onViewAutomotive={handleViewAutomotive}
          />

          {/* Instagram Journey Grid */}
          <InstagramSection />

          {/* Contact & Inquiries */}
          <ContactSection
            preselectedService={selectedService}
          />
        </main>

        {/* Editorial Footer */}
        <Footer onNavigate={handleNavigate} />
      </div>
    </CursorProvider>
  );
};

export default App;
