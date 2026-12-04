import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronLeft, ChevronRight, Camera, MapPin, Calendar, Aperture } from 'lucide-react';
import type { PhotoItem } from '../../types/portfolio';
import { useCursor } from '../../context/CursorContext';

interface LightboxProps {
  currentPhoto: PhotoItem | null;
  photos: PhotoItem[];
  isOpen: boolean;
  onClose: () => void;
  onNext: () => void;
  onPrev: () => void;
}

export const Lightbox: React.FC<LightboxProps> = ({
  currentPhoto,
  photos,
  isOpen,
  onClose,
  onNext,
  onPrev,
}) => {
  const { setCursor, resetCursor } = useCursor();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onNext();
      if (e.key === 'ArrowLeft') onPrev();
    };

    window.addEventListener('keydown', handleKeyDown);
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    }

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, onClose, onNext, onPrev]);

  if (!isOpen || !currentPhoto) return null;

  const currentIndex = photos.findIndex((p) => p.id === currentPhoto.id);
  const total = photos.length;
  const formattedIndex = String(currentIndex + 1).padStart(2, '0');
  const formattedTotal = String(total).padStart(2, '0');

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.4 }}
        className="fixed inset-0 z-[1000] bg-black/95 backdrop-blur-xl flex flex-col justify-between p-4 md:p-8 select-none"
      >
        {/* Top Control Bar */}
        <div className="flex items-center justify-between z-20 pb-4 border-b border-white/10">
          <div className="flex items-center gap-4">
            <span className="text-xs font-mono tracking-[0.3em] text-neutral-400">
              {formattedIndex} / {formattedTotal}
            </span>
            <span className="text-[11px] font-mono tracking-[0.25em] text-neutral-300 uppercase px-2.5 py-0.5 border border-white/15 bg-white/[0.04]">
              {currentPhoto.category}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              onMouseEnter={() => setCursor('link')}
              onMouseLeave={resetCursor}
              aria-label="Close Lightbox"
              className="p-2.5 border border-white/20 hover:border-white text-white bg-white/[0.05] hover:bg-white/[0.15] transition-all"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* Main Center Image Viewport with Previous & Next Navigation */}
        <div className="relative flex-1 flex items-center justify-center my-4 overflow-hidden">
          {/* Previous Arrow */}
          <button
            onClick={onPrev}
            onMouseEnter={() => setCursor('link')}
            onMouseLeave={resetCursor}
            aria-label="Previous Photo"
            className="absolute left-2 md:left-6 z-20 p-3 md:p-4 border border-white/10 hover:border-white/40 bg-black/60 hover:bg-black/90 text-white backdrop-blur-md transition-all group"
          >
            <ChevronLeft size={22} className="transform group-hover:-translate-x-0.5 transition-transform" />
          </button>

          {/* Image Container with Smooth Fade & Scale */}
          <motion.div
            key={currentPhoto.id}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="relative max-w-5xl max-h-[70vh] flex items-center justify-center shadow-2xl"
          >
            <img
              src={currentPhoto.imageUrl}
              alt={currentPhoto.title}
              className="max-h-[70vh] max-w-full object-contain rounded-none border border-white/10"
            />
          </motion.div>

          {/* Next Arrow */}
          <button
            onClick={onNext}
            onMouseEnter={() => setCursor('link')}
            onMouseLeave={resetCursor}
            aria-label="Next Photo"
            className="absolute right-2 md:right-6 z-20 p-3 md:p-4 border border-white/10 hover:border-white/40 bg-black/60 hover:bg-black/90 text-white backdrop-blur-md transition-all group"
          >
            <ChevronRight size={22} className="transform group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>

        {/* Bottom Metadata & EXIF Information Strip */}
        <div className="z-20 pt-4 border-t border-white/10 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          {/* Title & Description */}
          <div className="md:col-span-6">
            <h3 className="font-serif text-lg md:text-2xl text-white font-bold tracking-wide">
              {currentPhoto.title}
            </h3>
            {currentPhoto.description && (
              <p className="text-xs md:text-sm text-neutral-400 font-light mt-1 max-w-lg">
                {currentPhoto.description}
              </p>
            )}
            <div className="flex items-center gap-4 mt-2 text-[11px] font-mono text-neutral-400">
              <span className="flex items-center gap-1.5">
                <MapPin size={13} className="text-neutral-500" />
                {currentPhoto.location}
              </span>
              <span className="flex items-center gap-1.5">
                <Calendar size={13} className="text-neutral-500" />
                {currentPhoto.year}
              </span>
            </div>
          </div>

          {/* Camera Gear & EXIF specs */}
          <div className="md:col-span-6 flex flex-wrap md:justify-end items-center gap-2 md:gap-3 text-[10px] font-mono text-neutral-300">
            <div className="flex items-center gap-1.5 px-3 py-1.5 border border-white/10 bg-white/[0.03]">
              <Camera size={13} className="text-neutral-400" />
              <span>{currentPhoto.exif.camera}</span>
            </div>
            <div className="flex items-center gap-1.5 px-3 py-1.5 border border-white/10 bg-white/[0.03]">
              <Aperture size={13} className="text-neutral-400" />
              <span>{currentPhoto.exif.lens}</span>
            </div>
            <div className="flex items-center gap-2 px-3 py-1.5 border border-white/10 bg-white/[0.03] text-neutral-400">
              <span>{currentPhoto.exif.aperture}</span>
              <span>•</span>
              <span>{currentPhoto.exif.shutterSpeed}</span>
              <span>•</span>
              <span>ISO {currentPhoto.exif.iso}</span>
            </div>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
