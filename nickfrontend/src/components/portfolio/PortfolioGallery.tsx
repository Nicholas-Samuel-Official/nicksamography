import React, { Suspense, lazy, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft } from 'lucide-react';
import { usePortfolioSync } from '../../context/PortfolioSyncContext';
import type { CategoryType, PhotoItem } from '../../types/portfolio';
import { Lightbox } from './Lightbox';
import { useCursor } from '../../context/CursorContext';

const LazyPortraitMiniature = lazy(() =>
  import('../miniatures/MiniatureScenes').then((m) => ({ default: m.PortraitMiniature }))
);
const LazyAutomotiveMiniature = lazy(() =>
  import('../miniatures/MiniatureScenes').then((m) => ({ default: m.AutomotiveMiniature }))
);
const LazyWildlifeMiniature = lazy(() =>
  import('../miniatures/MiniatureScenes').then((m) => ({ default: m.WildlifeMiniature }))
);
const LazyLandscapeMiniature = lazy(() =>
  import('../miniatures/MiniatureScenes').then((m) => ({ default: m.LandscapeMiniature }))
);
const LazyStreetMiniature = lazy(() =>
  import('../miniatures/MiniatureScenes').then((m) => ({ default: m.StreetMiniature }))
);
const LazyArchitectureMiniature = lazy(() =>
  import('../miniatures/MiniatureScenes').then((m) => ({ default: m.ArchitectureMiniature }))
);

interface PortfolioGalleryProps {
  selectedCategory?: CategoryType;
  onCategoryChange?: (cat: CategoryType) => void;
}

const CATEGORIES: CategoryType[] = [
  'ALL',
  'LANDSCAPES',
  'PORTRAITS',
  'STREET',
  'WILDLIFE',
  'ARCHITECTURE',
  'AUTOMOTIVE',
];

const renderCategoryMiniature = (category: CategoryType) => {
  switch (category) {
    case 'PORTRAITS':
      return <LazyPortraitMiniature />;
    case 'AUTOMOTIVE':
      return <LazyAutomotiveMiniature />;
    case 'WILDLIFE':
      return <LazyWildlifeMiniature />;
    case 'LANDSCAPES':
      return <LazyLandscapeMiniature />;
    case 'STREET':
      return <LazyStreetMiniature />;
    case 'ARCHITECTURE':
      return <LazyArchitectureMiniature />;
    default:
      return <LazyLandscapeMiniature />;
  }
};

export const PortfolioGallery: React.FC<PortfolioGalleryProps> = ({
  selectedCategory = 'ALL',
  onCategoryChange,
}) => {
  const { folders, photos } = usePortfolioSync();
  const [activeCategory, setActiveCategory] = useState<CategoryType>(selectedCategory);
  const [activePhoto, setActivePhoto] = useState<PhotoItem | null>(null);
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const { setCursor, resetCursor } = useCursor();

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
      return photos;
    }
    return photos.filter((photo) => photo.category === activeCategory);
  }, [activeCategory, photos]);

  // Second photograph in each category is a pure full-bleed photograph without overlays
  const secondTileIds = useMemo(() => {
    const seenByCategory = new Map<string, number>();
    const ids = new Set<string>();
    photos.forEach((photo) => {
      const count = seenByCategory.get(photo.category) ?? 0;
      if (count === 1) {
        ids.add(photo.id);
      }
      seenByCategory.set(photo.category, count + 1);
    });
    return ids;
  }, [photos]);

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
    <section
      id="portfolio"
      className="relative w-full bg-[#141414] py-16 md:py-24 px-4 sm:px-6 md:px-10 select-none border-b border-[#303030]"
    >
      <div className="max-w-7xl mx-auto">
        {/* Compact Exhibition Header + Category-Specific Miniature Scene */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 pb-8 border-b border-[#303030] gap-6">
          <div>
            <span className="text-[11px] tracking-[0.16em] text-[#999999] uppercase block mb-2">
              03 — Exhibition Archive
            </span>
            <h2 className="font-serif text-3xl sm:text-5xl font-medium tracking-tight text-[#F5F5F5]">
              {activeCategory === 'ALL'
                ? 'Portfolio'
                : activeCategory.charAt(0) + activeCategory.slice(1).toLowerCase()}
            </h2>
          </div>

          <div className="flex items-end gap-6">
            <Suspense fallback={<div className="w-56 h-20" />}>
              {renderCategoryMiniature(activeCategory)}
            </Suspense>
          </div>
        </div>

        {/* Category Filter Bar */}
        <div className="flex items-center justify-between gap-4 mb-10 flex-wrap">
          {activeCategory !== 'ALL' && (
            <button
              onClick={() => handleCategorySelect('ALL')}
              onMouseEnter={() => setCursor('link')}
              onMouseLeave={resetCursor}
              className="inline-flex items-center gap-2 px-4 py-2 border border-[#303030] hover:border-[#F5F5F5] text-xs tracking-[0.12em] uppercase text-[#F5F5F5] hover:bg-[#EAE8E3] hover:text-[#0B0B0B] transition-colors"
            >
              <ArrowLeft size={13} />
              <span>Albums</span>
            </button>
          )}

          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
            {CATEGORIES.map((cat) => {
              const isActive = activeCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => handleCategorySelect(cat)}
                  onMouseEnter={() => setCursor('link')}
                  onMouseLeave={resetCursor}
                  className={`px-3.5 py-1.5 text-xs tracking-[0.1em] uppercase border transition-colors whitespace-nowrap ${
                    isActive
                      ? 'border-[#EAE8E3] bg-[#EAE8E3] text-[#0B0B0B] font-medium'
                      : 'border-[#303030] bg-[#0B0B0B] text-[#999999] hover:text-[#F5F5F5] hover:border-[#F5F5F5]'
                  }`}
                >
                  {cat === 'ALL' ? 'Albums' : cat}
                </button>
              );
            })}
          </div>
        </div>

        {/* Outer Album Tiles: Dense Packed Bento (Zero Blank Gaps) OR Natural-Aspect Gallery Masonry */}
        <AnimatePresence mode="wait">
          {activeCategory === 'ALL' ? (
            <motion.div
              key="outer-albums"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="grid grid-cols-2 lg:grid-cols-12 grid-flow-dense auto-rows-[160px] sm:auto-rows-[210px] lg:auto-rows-[230px] gap-2 sm:gap-3"
            >
              {folders.map((folder, idx) => {
                // Exact row/column spans so every row packs tightly with zero empty space
                const spanClasses = [
                  'col-span-2 lg:col-span-7 lg:row-span-2',
                  'col-span-1 lg:col-span-5 lg:row-span-2',
                  'col-span-1 lg:col-span-4 lg:row-span-2',
                  'col-span-2 lg:col-span-4 lg:row-span-1',
                  'col-span-1 lg:col-span-4 lg:row-span-2',
                  'col-span-1 lg:col-span-4 lg:row-span-1',
                ];
                const spanClass = spanClasses[idx % spanClasses.length];
                const count = photos.filter((p) => p.category === folder.id).length;

                return (
                  <motion.div
                    key={folder.id}
                    initial={{ opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.1 }}
                    transition={{ duration: 0.45, delay: idx * 0.04 }}
                    onClick={() => handleCategorySelect(folder.id)}
                    onMouseEnter={() => setCursor('explore', 'OPEN')}
                    onMouseLeave={resetCursor}
                    className={`group relative cursor-pointer overflow-hidden bg-[#0B0B0B] border border-[#303030] hover:border-[#F5F5F5] transition-colors h-full w-full ${spanClass}`}
                  >
                    <img
                      src={folder.coverImage}
                      alt={folder.name}
                      className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
                      loading="lazy"
                    />
                    <div className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/75 via-black/20 to-transparent pointer-events-none" />
                    <div className="absolute bottom-3 left-3 right-3 sm:bottom-5 sm:left-5 sm:right-5 flex items-end justify-between z-10">
                      <div>
                        <span className="text-[10px] tracking-[0.14em] text-[#CCCCCC] block mb-0.5">
                          0{idx + 1}
                        </span>
                        <h3 className="font-serif text-base sm:text-xl md:text-2xl font-medium text-[#F5F5F5]">
                          {folder.name.charAt(0) + folder.name.slice(1).toLowerCase()}
                        </h3>
                      </div>
                      <span className="text-[10px] sm:text-[11px] tracking-[0.08em] text-[#CCCCCC]">
                        {count} Frames
                      </span>
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          ) : (
            <motion.div
              key={`gallery-${activeCategory}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="columns-1 sm:columns-2 lg:columns-3 gap-3 space-y-3"
            >
              {filteredPhotos.map((photo, index) => {
                const isPhotoOnlyTile = secondTileIds.has(photo.id);
                const plateNumber = String(index + 1).padStart(2, '0');

                return (
                  <motion.div
                    key={photo.id}
                    initial={{ opacity: 0, y: 12 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.1 }}
                    transition={{ duration: 0.45, delay: Math.min(index * 0.04, 0.25) }}
                    onClick={() => openLightbox(photo)}
                    onMouseEnter={() => setCursor('view', 'VIEW')}
                    onMouseLeave={resetCursor}
                    className="group relative break-inside-avoid mb-3 cursor-pointer"
                  >
                    <div className="overflow-hidden bg-[#0B0B0B] border border-[#303030]/60 group-hover:border-[#F5F5F5] transition-colors">
                      <img
                        src={photo.imageUrl}
                        alt={photo.title}
                        className="w-full h-auto block object-cover transition-transform duration-700 ease-out group-hover:scale-[1.02]"
                        loading="lazy"
                      />
                    </div>

                    {/* Exhibition Caption Below Frame (omitted on 2nd photo in every category) */}
                    {!isPhotoOnlyTile && (
                      <div className="mt-2.5 flex items-baseline justify-between gap-4">
                        <div className="flex items-baseline gap-2.5">
                          <span className="text-[11px] text-[#999999]">{plateNumber}</span>
                          <h3 className="font-serif text-base text-[#F5F5F5]">
                            {photo.title}
                          </h3>
                        </div>
                        <span className="text-[11px] text-[#999999] shrink-0">
                          {photo.year}
                        </span>
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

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
