import React, { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, Eye, MapPin } from 'lucide-react';
import { PORTFOLIO_PHOTOS } from '../../data/portfolioData';
import type { CategoryType, PhotoItem } from '../../types/portfolio';
import { Lightbox } from './Lightbox';
import { useCursor } from '../../context/CursorContext';
import { Magnet } from '../reactbits/Magnet';
import { ScrollReveal } from '../reactbits/ScrollReveal';

interface PortfolioGalleryProps {
  selectedCategory?: CategoryType;
  onCategoryChange?: (cat: CategoryType) => void;
}

export const PortfolioGallery: React.FC<PortfolioGalleryProps> = ({
  selectedCategory = 'ALL',
  onCategoryChange,
}) => {
  const [activeCategory, setActiveCategory] = useState<CategoryType>(selectedCategory);
  const [activePhoto, setActivePhoto] = useState<PhotoItem | null>(null);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const { setCursor, resetCursor } = useCursor();

  const categories: CategoryType[] = [
    'ALL',
    'LANDSCAPES',
    'PORTRAITS',
    'STREET',
    'WILDLIFE',
    'ARCHITECTURE',
    'AUTOMOTIVE',
  ];

  // Sync external category changes
  React.useEffect(() => {
    if (selectedCategory) {
      setActiveCategory(selectedCategory);
    }
  }, [selectedCategory]);

  const handleCategorySelect = (cat: CategoryType) => {
    setActiveCategory(cat);
    if (onCategoryChange) {
      onCategoryChange(cat);
    }
  };

  const filteredPhotos = useMemo(() => {
    if (activeCategory === 'ALL') {
      return PORTFOLIO_PHOTOS;
    }
    return PORTFOLIO_PHOTOS.filter((photo) => photo.category === activeCategory);
  }, [activeCategory]);

  const openLightbox = (photo: PhotoItem) => {
    setActivePhoto(photo);
    setIsLightboxOpen(true);
  };

  const handleNextPhoto = () => {
    if (!activePhoto) return;
    const currentIndex = filteredPhotos.findIndex((p) => p.id === activePhoto.id);
    const nextIndex = (currentIndex + 1) % filteredPhotos.length;
    setActivePhoto(filteredPhotos[nextIndex]);
  };

  const handlePrevPhoto = () => {
    if (!activePhoto) return;
    const currentIndex = filteredPhotos.findIndex((p) => p.id === activePhoto.id);
    const prevIndex = (currentIndex - 1 + filteredPhotos.length) % filteredPhotos.length;
    setActivePhoto(filteredPhotos[prevIndex]);
  };

  return (
    <section id="portfolio" className="relative w-full bg-[#080808] py-28 px-6 md:px-10 select-none border-b border-white/[0.08]">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 pb-8 border-b border-white/10 gap-6">
          <div>
            <ScrollReveal direction="left">
              <span className="text-[10px] tracking-[0.4em] text-neutral-500 font-mono uppercase block mb-2">
                // CURATED ARCHIVE
              </span>
              <h2 className="font-serif text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-white uppercase">
                PORTFOLIO
              </h2>
            </ScrollReveal>
          </div>

          <ScrollReveal direction="right">
            <p className="text-xs sm:text-sm text-neutral-400 font-light max-w-sm">
              Selected moments, stories and perspectives. Frozen with intention through dedicated prime optics.
            </p>
          </ScrollReveal>
        </div>

        {/* Filter Navigation Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-10 no-scrollbar">
          {categories.map((cat) => {
            const isActive = activeCategory === cat;
            const count = cat === 'ALL' 
              ? PORTFOLIO_PHOTOS.length 
              : PORTFOLIO_PHOTOS.filter(p => p.category === cat).length;

            return (
              <Magnet key={cat} magnetStrength={0.15} padding={15}>
                <button
                  onClick={() => handleCategorySelect(cat)}
                  onMouseEnter={() => setCursor('link')}
                  onMouseLeave={resetCursor}
                  className={`relative px-4 py-2 text-[11px] font-mono tracking-[0.2em] uppercase transition-all duration-300 whitespace-nowrap flex items-center gap-2 ${
                    isActive
                      ? 'border border-white bg-white text-black font-semibold shadow-lg'
                      : 'border border-white/10 bg-white/[0.02] text-neutral-400 hover:text-white hover:border-white/30'
                  }`}
                >
                  <span>{cat}</span>
                  <span className={`text-[9px] px-1.5 py-0.2 rounded-none ${isActive ? 'bg-black text-white' : 'bg-white/10 text-neutral-400'}`}>
                    {count}
                  </span>
                </button>
              </Magnet>
            );
          })}
        </div>

        {/* Dynamic Masonry Gallery Grid */}
        <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence mode="popLayout">
            {filteredPhotos.map((photo, index) => {
              const isTall = photo.aspectRatio === 'tall' || photo.aspectRatio === 'portrait';
              return (
                <motion.div
                  key={photo.id}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.5, delay: index * 0.05 }}
                  onClick={() => openLightbox(photo)}
                  onMouseEnter={() => setCursor('view', 'VIEW')}
                  onMouseLeave={resetCursor}
                  className={`group relative cursor-pointer overflow-hidden border border-white/[0.08] hover:border-white/40 bg-[#0d0d0d] transition-all duration-500 ${
                    isTall ? 'aspect-[3/4]' : 'aspect-[4/3]'
                  }`}
                >
                  {/* Photo Image */}
                  <img
                    src={photo.imageUrl}
                    alt={photo.title}
                    className="w-full h-full object-cover object-center filter brightness-[0.8] contrast-[1.1] transition-transform duration-700 ease-out group-hover:scale-105 group-hover:brightness-95"
                    loading="lazy"
                  />

                  {/* Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent opacity-80 group-hover:opacity-60 transition-opacity duration-500" />

                  {/* Card Badges and Top Header */}
                  <div className="absolute top-4 left-4 right-4 flex items-center justify-between z-10 opacity-70 group-hover:opacity-100 transition-opacity">
                    <span className="text-[10px] font-mono tracking-[0.2em] text-neutral-300 bg-black/60 backdrop-blur-md px-2 py-0.5 border border-white/10">
                      {photo.category}
                    </span>
                    <span className="text-[10px] font-mono text-neutral-400">
                      {photo.year}
                    </span>
                  </div>

                  {/* Bottom Information Card Reveal */}
                  <div className="absolute bottom-0 left-0 right-0 p-5 z-10 transform transition-transform duration-500">
                    <h3 className="font-serif text-lg md:text-xl font-bold text-white tracking-wide group-hover:text-white transition-colors">
                      {photo.title}
                    </h3>
                    
                    <div className="flex items-center justify-between mt-2 pt-2 border-t border-white/10 opacity-75 group-hover:opacity-100 transition-opacity">
                      <div className="flex items-center gap-1.5 text-[10px] font-mono text-neutral-400">
                        <MapPin size={11} className="text-neutral-500" />
                        <span>{photo.location}</span>
                      </div>
                      <div className="flex items-center gap-1 text-[10px] font-mono text-neutral-400">
                        <Camera size={11} className="text-neutral-500" />
                        <span>{photo.exif.focalLength}</span>
                      </div>
                    </div>
                  </div>

                  {/* Hover Corner View Indicator */}
                  <div className="absolute top-4 right-4 z-20 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                    <div className="w-7 h-7 bg-white text-black flex items-center justify-center shadow-lg">
                      <Eye size={14} />
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </motion.div>
      </div>

      {/* Fullscreen Lightbox Modal */}
      <Lightbox
        isOpen={isLightboxOpen}
        currentPhoto={activePhoto}
        photos={filteredPhotos}
        onClose={() => setIsLightboxOpen(false)}
        onNext={handleNextPhoto}
        onPrev={handlePrevPhoto}
      />
    </section>
  );
};
