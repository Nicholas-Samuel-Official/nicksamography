import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  ChevronLeft,
  ChevronRight,
  Camera,
  MapPin,
  Calendar,
  Aperture,
  Download,
  Share2,
  Maximize2,
  Minimize2,
  Check,
  Copy,
  ZoomIn,
} from 'lucide-react';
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

const ZOOM_LEVELS = [100, 150, 200] as const;

export const Lightbox: React.FC<LightboxProps> = ({
  currentPhoto,
  photos,
  isOpen,
  onClose,
  onNext,
  onPrev,
}) => {
  const { setCursor, resetCursor } = useCursor();
  const [zoomPercent, setZoomPercent] = useState<(typeof ZOOM_LEVELS)[number]>(100);
  const [shareOpen, setShareOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const touchStartX = useRef<number | null>(null);

  useEffect(() => {
    setZoomPercent(100);
    setShareOpen(false);
    setCopied(false);
  }, [currentPhoto?.id]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;
      if (e.key === 'Escape') {
        if (shareOpen) {
          setShareOpen(false);
        } else {
          onClose();
        }
      }
      if (e.key === 'ArrowRight') onNext();
      if (e.key === 'ArrowLeft') onPrev();
    };

    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    }

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.body.style.overflow = 'unset';
    };
  }, [isOpen, shareOpen, onClose, onNext, onPrev]);

  if (!isOpen || !currentPhoto) return null;

  const currentIndex = photos.findIndex((p) => p.id === currentPhoto.id);
  const total = photos.length;
  const formattedIndex = String(currentIndex + 1).padStart(2, '0');
  const formattedTotal = String(total).padStart(2, '0');

  const cycleZoom = () => {
    const idx = ZOOM_LEVELS.indexOf(zoomPercent);
    setZoomPercent(ZOOM_LEVELS[(idx + 1) % ZOOM_LEVELS.length]);
  };

  const handleDownload = async () => {
    setIsDownloading(true);
    const safeFileName = `${currentPhoto.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'nicksamography-photo'}.jpg`;

    try {
      const response = await fetch(currentPhoto.imageUrl, { mode: 'cors' });
      const blob = await response.blob();
      const blobUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = safeFileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(blobUrl);
    } catch {
      const fallbackLink = document.createElement('a');
      fallbackLink.href = currentPhoto.imageUrl;
      fallbackLink.target = '_blank';
      fallbackLink.rel = 'noopener noreferrer';
      fallbackLink.download = safeFileName;
      fallbackLink.click();
    } finally {
      setIsDownloading(false);
    }
  };

  const toggleFullscreen = async () => {
    try {
      if (!document.fullscreenElement) {
        await document.documentElement.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Ignore fullscreen errors if blocked by browser
    }
  };

  const shareUrl = currentPhoto.imageUrl;
  const shareText = `${currentPhoto.title} — Photography by Nick Samography`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback
    }
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: currentPhoto.title,
          text: shareText,
          url: shareUrl,
        });
      } catch {
        // User cancelled
      }
    }
  };

  const socialLinks = [
    {
      name: 'WhatsApp',
      href: `https://wa.me/?text=${encodeURIComponent(`${shareText} ${shareUrl}`)}`,
    },
    {
      name: 'X / Twitter',
      href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(shareUrl)}`,
    },
    {
      name: 'Facebook',
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`,
    },
    {
      name: 'LinkedIn',
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(shareUrl)}`,
    },
    {
      name: 'Pinterest',
      href: `https://pinterest.com/pin/create/button/?url=${encodeURIComponent(window.location.href)}&media=${encodeURIComponent(shareUrl)}&description=${encodeURIComponent(shareText)}`,
    },
  ];

  return createPortal(
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.35 }}
        onTouchStart={(e) => {
          touchStartX.current = e.touches[0]?.clientX ?? null;
        }}
        onTouchEnd={(e) => {
          if (touchStartX.current === null) return;
          const deltaX = (e.changedTouches[0]?.clientX ?? 0) - touchStartX.current;
          touchStartX.current = null;
          if (deltaX > 50) onPrev();
          if (deltaX < -50) onNext();
        }}
        className="fixed inset-0 z-[5000] bg-black/95 flex flex-col justify-between p-4 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1rem,env(safe-area-inset-bottom))] md:p-8 select-none"
      >
        {/* Top Control Bar */}
        <div className="flex items-center justify-between gap-4 z-30 pb-4 border-b border-white/10">
          <div className="flex items-center gap-3 sm:gap-4">
            <span className="text-xs font-mono tracking-[0.3em] text-neutral-400">
              {formattedIndex} / {formattedTotal}
            </span>
            <span className="text-[11px] font-mono tracking-[0.25em] text-neutral-200 uppercase px-2.5 py-0.5 border border-white/15 bg-white/[0.04]">
              {currentPhoto.category}
            </span>
          </div>

          {/* Action Toolbar: Zoom, Download, Share, Fullscreen, Close */}
          <div className="relative flex items-center gap-2">
            <button
              onClick={cycleZoom}
              onMouseEnter={() => setCursor('link')}
              onMouseLeave={resetCursor}
              title="Toggle Zoom"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full border border-white/20 hover:border-white bg-neutral-900/90 hover:bg-neutral-800 text-xs font-mono text-white transition-colors"
            >
              <ZoomIn size={14} />
              <span>{zoomPercent}%</span>
            </button>

            <button
              onClick={() => void handleDownload()}
              disabled={isDownloading}
              onMouseEnter={() => setCursor('link')}
              onMouseLeave={resetCursor}
              aria-label="Download Photo"
              title="Download Photo"
              className="p-2.5 rounded-full border border-white/20 hover:border-white bg-neutral-900/90 hover:bg-white text-white hover:text-black transition-colors disabled:opacity-50"
            >
              <Download size={16} />
            </button>

            <div className="relative">
              <button
                onClick={() => setShareOpen((prev) => !prev)}
                onMouseEnter={() => setCursor('link')}
                onMouseLeave={resetCursor}
                aria-label="Share Photo"
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-full border text-xs font-mono tracking-wider uppercase transition-colors ${
                  shareOpen
                    ? 'border-white bg-white text-black font-semibold'
                    : 'border-white/20 hover:border-white bg-neutral-900/90 hover:bg-neutral-800 text-white'
                }`}
              >
                <Share2 size={14} />
                <span>Share</span>
              </button>

              {/* Social Media Share Popover */}
              <AnimatePresence>
                {shareOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 6, scale: 0.96 }}
                    transition={{ duration: 0.18 }}
                    className="absolute right-0 mt-2 w-52 bg-[#111111] border border-white/25 shadow-2xl p-2 z-50"
                  >
                    <div className="px-2.5 py-1.5 text-[9px] font-mono tracking-[0.25em] text-neutral-400 uppercase border-b border-white/10 mb-1">
                      SHARE FRAME
                    </div>
                    {socialLinks.map((item) => (
                      <a
                        key={item.name}
                        href={item.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => setShareOpen(false)}
                        className="block px-3 py-2 text-xs font-mono text-neutral-200 hover:bg-white hover:text-black transition-colors"
                      >
                        {item.name}
                      </a>
                    ))}

                    {typeof navigator !== 'undefined' && typeof navigator.share === 'function' && (
                      <button
                        onClick={() => void handleNativeShare()}
                        className="w-full text-left px-3 py-2 text-xs font-mono text-neutral-200 hover:bg-white hover:text-black transition-colors border-t border-white/10 mt-1"
                      >
                        More Apps...
                      </button>
                    )}

                    <button
                      onClick={() => void handleCopyLink()}
                      className="w-full flex items-center justify-between px-3 py-2 text-xs font-mono text-white hover:bg-white hover:text-black transition-colors border-t border-white/10 mt-1"
                    >
                      <span>{copied ? 'Copied Link' : 'Copy Link'}</span>
                      {copied ? <Check size={13} /> : <Copy size={13} />}
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <button
              onClick={() => void toggleFullscreen()}
              onMouseEnter={() => setCursor('link')}
              onMouseLeave={resetCursor}
              aria-label="Toggle Fullscreen"
              title="Toggle Fullscreen"
              className="hidden sm:inline-flex p-2.5 rounded-full border border-white/20 hover:border-white bg-neutral-900/90 hover:bg-neutral-800 text-white transition-colors"
            >
              {isFullscreen ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
            </button>

            <button
              onClick={onClose}
              onMouseEnter={() => setCursor('link')}
              onMouseLeave={resetCursor}
              aria-label="Close Lightbox"
              title="Close (Esc)"
              className="p-2.5 rounded-full border border-white/30 hover:border-white bg-neutral-900/90 hover:bg-white text-white hover:text-black transition-colors"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* Main Center Image Viewport with Previous & Next Navigation */}
        <div className="relative flex-1 flex items-center justify-center my-4 overflow-hidden">
          <button
            onClick={onPrev}
            onMouseEnter={() => setCursor('link')}
            onMouseLeave={resetCursor}
            aria-label="Previous Photo"
            className="absolute left-2 md:left-6 z-20 p-3 md:p-4 border border-white/15 hover:border-white bg-black/70 hover:bg-white text-white hover:text-black transition-all group"
          >
            <ChevronLeft
              size={22}
              className="transform group-hover:-translate-x-0.5 transition-transform"
            />
          </button>

          <motion.div
            key={currentPhoto.id}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: zoomPercent / 100 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="relative max-w-5xl max-h-[70vh] flex items-center justify-center shadow-2xl"
          >
            <img
              src={currentPhoto.imageUrl}
              alt={currentPhoto.title}
              className="max-h-[70vh] max-w-full object-contain border border-white/10"
            />
          </motion.div>

          <button
            onClick={onNext}
            onMouseEnter={() => setCursor('link')}
            onMouseLeave={resetCursor}
            aria-label="Next Photo"
            className="absolute right-2 md:right-6 z-20 p-3 md:p-4 border border-white/15 hover:border-white bg-black/70 hover:bg-white text-white hover:text-black transition-all group"
          >
            <ChevronRight
              size={22}
              className="transform group-hover:translate-x-0.5 transition-transform"
            />
          </button>
        </div>

        {/* Bottom Metadata & EXIF Information Strip */}
        <div className="z-20 pt-4 border-t border-white/10 grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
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
    </AnimatePresence>,
    document.body
  );
};
