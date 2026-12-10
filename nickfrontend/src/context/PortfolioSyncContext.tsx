import React, { createContext, useContext, useEffect, useState } from 'react';
import { FEATURED_CATEGORIES, PORTFOLIO_PHOTOS } from '../data/portfolioData';
import type { CategoryType, PhotoItem } from '../types/portfolio';

const envApiUrl = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/+$/, '');
const SYNC_API_BASE =
  envApiUrl ||
  (typeof window !== 'undefined'
    ? `http://${window.location.hostname || 'localhost'}:4000`
    : 'http://localhost:4000');

export interface SyncedFolder {
  id: Exclude<CategoryType, 'ALL'>;
  name: string;
  coverImage: string;
}

export interface SyncedFilmItem {
  id: string;
  src: string;
  alt: string;
}

interface PortfolioSyncContextValue {
  folders: SyncedFolder[];
  photos: PhotoItem[];
  filmReel: SyncedFilmItem[];
}

const DEFAULT_FILM_REEL: SyncedFilmItem[] = [
  { id: 'reel-1', src: '/images/reel/verstappen-1.jpg', alt: 'Max Verstappen Red Bull Racing' },
  { id: 'reel-2', src: '/images/reel/reel-madras-circuit.jpg', alt: 'Madras International Circuit Motorsport' },
  { id: 'reel-3', src: '/images/reel/reel-dj-praj.jpg', alt: 'DJ Praj Live Stage Portrait' },
  { id: 'reel-4', src: '/images/reel/reel-squirrel.jpg', alt: 'Wildlife Squirrel Study' },
  { id: 'reel-5', src: '/images/reel/verstappen-2.jpg', alt: 'Max Verstappen Dutch GP' },
  { id: 'reel-6', src: 'https://images.unsplash.com/photo-1544829099-b9a0c07fad1a?q=80&w=1400&auto=format&fit=crop', alt: 'Silver Arrow Motorsport' },
  { id: 'reel-7', src: '/images/reel/reel-wrecked-car.jpg', alt: 'Automotive Wreckage Study' },
  { id: 'reel-8', src: 'https://images.unsplash.com/photo-1484406566174-9da000fda645?q=80&w=1400&auto=format&fit=crop', alt: 'Highland Wildlife' },
  { id: 'reel-9', src: '/images/reel/reel-bird.jpg', alt: 'Wildlife Bird Portrait' },
  { id: 'reel-10', src: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?q=80&w=1400&auto=format&fit=crop', alt: 'Alpine Peaks' },
  { id: 'reel-11', src: '/images/reel/verstappen-3.jpg', alt: 'Max Verstappen Pit Lane' },
  { id: 'reel-12', src: '/images/reel/reel-crowd.jpg', alt: 'Crowd Street Frame' },
  { id: 'reel-13', src: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?q=80&w=1400&auto=format&fit=crop', alt: 'Shinjuku Street' },
  { id: 'reel-14', src: '/images/reel/verstappen-4.jpg', alt: 'Max Verstappen Red Bull 2019' },
  { id: 'reel-15', src: 'https://images.unsplash.com/photo-1617788138017-80ad40651399?q=80&w=1400&auto=format&fit=crop', alt: 'Alpine Automotive Pass' },
];

const DEFAULT_FOLDERS: SyncedFolder[] = [
  ...FEATURED_CATEGORIES.map((c) => ({
    id: c.id as Exclude<CategoryType, 'ALL'>,
    name: c.name,
    coverImage: c.featuredImage,
  })),
  {
    id: 'AUTOMOTIVE',
    name: 'AUTOMOTIVE',
    coverImage:
      'https://images.unsplash.com/photo-1617788138017-80ad40651399?q=80&w=1800&auto=format&fit=crop',
  },
];

const PortfolioSyncContext = createContext<PortfolioSyncContextValue>({
  folders: DEFAULT_FOLDERS,
  photos: PORTFOLIO_PHOTOS,
  filmReel: DEFAULT_FILM_REEL,
});

const normalizeSyncUrl = (url: string) => {
  if (typeof url !== 'string') return url;
  if (url.startsWith('/uploads/')) return `${SYNC_API_BASE}${url}`;
  return url.replace(/^https?:\/\/(localhost|127\.0\.0\.1):\d+/, SYNC_API_BASE);
};

const normalizeFolders = (list: SyncedFolder[]) =>
  list.map((f) => ({ ...f, coverImage: normalizeSyncUrl(f.coverImage) }));

const normalizePhotos = (list: PhotoItem[]) =>
  list.map((p) => ({ ...p, imageUrl: normalizeSyncUrl(p.imageUrl) }));

export const PortfolioSyncProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [folders, setFolders] = useState<SyncedFolder[]>(DEFAULT_FOLDERS);
  const [photos, setPhotos] = useState<PhotoItem[]>(PORTFOLIO_PHOTOS);
  const [filmReel, setFilmReel] = useState<SyncedFilmItem[]>(DEFAULT_FILM_REEL);

  useEffect(() => {
    let active = true;

    const loadSynced = async () => {
      try {
        const res = await fetch(`${SYNC_API_BASE}/api/portfolio`);
        if (!res.ok) return;
        const data = await res.json();
        if (!active) return;
        if (Array.isArray(data.folders) && data.folders.length > 0) {
          setFolders(normalizeFolders(data.folders));
        }
        if (Array.isArray(data.photos) && data.photos.length > 0) {
          setPhotos(normalizePhotos(data.photos));
        }
        if (Array.isArray(data.filmReel) && data.filmReel.length > 0) {
          setFilmReel(
            data.filmReel.map((r: SyncedFilmItem) => ({
              ...r,
              src: normalizeSyncUrl(r.src),
            }))
          );
        }
      } catch {
        // Fallback silently to bundled portfolioData.ts if sync server is offline
      }
    };

    void loadSynced();

    let evtSource: EventSource | null = null;
    try {
      evtSource = new EventSource(`${SYNC_API_BASE}/api/events`);
      evtSource.addEventListener('portfolio-updated', (e) => {
        const data = JSON.parse((e as MessageEvent).data);
        if (Array.isArray(data.folders)) setFolders(normalizeFolders(data.folders));
        if (Array.isArray(data.photos)) setPhotos(normalizePhotos(data.photos));
        if (Array.isArray(data.filmReel) && data.filmReel.length > 0) {
          setFilmReel(
            data.filmReel.map((r: SyncedFilmItem) => ({
              ...r,
              src: normalizeSyncUrl(r.src),
            }))
          );
        }
      });
    } catch {
      // Ignore SSE errors if server is offline
    }

    return () => {
      active = false;
      evtSource?.close();
    };
  }, []);

  return (
    <PortfolioSyncContext.Provider value={{ folders, photos, filmReel }}>
      {children}
    </PortfolioSyncContext.Provider>
  );
};

export const usePortfolioSync = () => useContext(PortfolioSyncContext);

export async function submitInquiryToSync(payload: {
  source: 'Booking' | 'Contact';
  clientName: string;
  contactInfo: string;
  service: string;
  preferredDate?: string;
  location?: string;
  budget?: string;
  projectDescription: string;
}): Promise<void> {
  try {
    await fetch(`${SYNC_API_BASE}/api/inquiries`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  } catch {
    // Allow form UX to complete gracefully if sync server is offline
  }
}
