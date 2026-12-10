import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Camera,
  Check,
  Film,
  FolderOpen,
  Image as ImageIcon,
  Mail,
  Phone,
  Plus,
  RefreshCw,
  Star,
  Trash2,
  Upload,
} from 'lucide-react';

const envApiUrl = (import.meta.env.VITE_API_URL as string | undefined)?.replace(/\/+$/, '');
const API_BASE =
  envApiUrl ||
  (typeof window !== 'undefined'
    ? `http://${window.location.hostname || 'localhost'}:4000`
    : 'http://localhost:4000');

const envFrontendUrl = (import.meta.env.VITE_FRONTEND_URL as string | undefined)?.replace(/\/+$/, '');
const FRONTEND_URL =
  envFrontendUrl ||
  (typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' ||
    window.location.hostname === '127.0.0.1' ||
    window.location.hostname.startsWith('192.168.'))
    ? `http://${window.location.hostname}:5173`
    : 'https://nicksamography.vercel.app');

const normalizeApiUrl = (url: string) =>
  typeof url === 'string'
    ? url.replace(/^https?:\/\/(localhost|127\.0\.0\.1):\d+/, API_BASE)
    : url;

type CategoryId =
  | 'LANDSCAPES'
  | 'PORTRAITS'
  | 'STREET'
  | 'WILDLIFE'
  | 'ARCHITECTURE'
  | 'AUTOMOTIVE';

interface FolderItem {
  id: CategoryId;
  name: string;
  coverImage: string;
}

interface PhotoExif {
  camera: string;
  lens: string;
  focalLength: string;
  aperture: string;
  shutterSpeed: string;
  iso: string;
}

interface PhotoItem {
  id: string;
  title: string;
  category: CategoryId;
  year: string;
  location: string;
  imageUrl: string;
  aspectRatio: 'landscape' | 'portrait' | 'tall';
  featured?: boolean;
  featuredOrder?: number;
  exif: PhotoExif;
}

interface InquiryItem {
  id: string;
  source: string;
  clientName: string;
  contactInfo: string;
  service: string;
  preferredDate?: string;
  location?: string;
  budget?: string;
  projectDescription: string;
  status: 'NEW' | 'CONTACTED' | 'ARCHIVED';
  createdAt: string;
}

interface FilmReelItem {
  id: string;
  src: string;
  alt: string;
}

type TabKey = 'albums' | 'photos' | 'top' | 'reel' | 'inquiries';

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function App() {
  const [activeTab, setActiveTab] = useState<TabKey>('albums');
  const [folders, setFolders] = useState<FolderItem[]>([]);
  const [photos, setPhotos] = useState<PhotoItem[]>([]);
  const [filmReel, setFilmReel] = useState<FilmReelItem[]>([]);
  const [inquiries, setInquiries] = useState<InquiryItem[]>([]);
  const [syncConnected, setSyncConnected] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  // Upload Photo State
  const [selectedFolder, setSelectedFolder] = useState<CategoryId>('LANDSCAPES');
  const [uploadFile, setUploadFile] = useState<File | null>(null);
  const [uploadPreview, setUploadPreview] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [photoForm, setPhotoForm] = useState({
    title: '',
    category: 'LANDSCAPES' as CategoryId,
    location: '',
    year: String(new Date().getFullYear()),
    aspectRatio: 'landscape' as 'landscape' | 'portrait' | 'tall',
    featured: false,
    camera: 'Sony A1',
    lens: 'FE 50mm f/1.2 GM',
    focalLength: '50mm',
    aperture: 'f/1.4',
    shutterSpeed: '1/500s',
    iso: '100',
  });

  // Inline EXIF edit state
  const [editingPhotoId, setEditingPhotoId] = useState<string | null>(null);
  const [editCamera, setEditCamera] = useState('');
  const [editLens, setEditLens] = useState('');

  const flashStatus = (msg: string) => {
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(''), 3500);
  };

  const fetchAll = useCallback(async () => {
    try {
      const [portRes, inqRes] = await Promise.all([
        fetch(`${API_BASE}/api/portfolio`),
        fetch(`${API_BASE}/api/inquiries`),
      ]);
      if (portRes.ok) {
        const portData = await portRes.json();
        setFolders(
          (portData.folders || []).map((f: FolderItem) => ({
            ...f,
            coverImage: normalizeApiUrl(f.coverImage),
          }))
        );
        setPhotos(
          (portData.photos || []).map((p: PhotoItem) => ({
            ...p,
            imageUrl: normalizeApiUrl(p.imageUrl),
          }))
        );
        if (Array.isArray(portData.filmReel)) {
          setFilmReel(
            portData.filmReel.map((r: FilmReelItem) => ({
              ...r,
              src: normalizeApiUrl(r.src),
            }))
          );
        }
      }
      if (inqRes.ok) {
        const inqData = await inqRes.json();
        setInquiries(inqData.inquiries || []);
      }
      setSyncConnected(true);
    } catch {
      setSyncConnected(false);
    }
  }, []);

  useEffect(() => {
    void fetchAll();
    const evtSource = new EventSource(`${API_BASE}/api/events`);
    evtSource.addEventListener('connected', () => setSyncConnected(true));
    evtSource.addEventListener('portfolio-updated', (e) => {
      const data = JSON.parse((e as MessageEvent).data);
      setFolders(
        (data.folders || []).map((f: FolderItem) => ({
          ...f,
          coverImage: normalizeApiUrl(f.coverImage),
        }))
      );
      setPhotos(
        (data.photos || []).map((p: PhotoItem) => ({
          ...p,
          imageUrl: normalizeApiUrl(p.imageUrl),
        }))
      );
      if (Array.isArray(data.filmReel)) {
        setFilmReel(
          data.filmReel.map((r: FilmReelItem) => ({
            ...r,
            src: normalizeApiUrl(r.src),
          }))
        );
      }
    });
    evtSource.addEventListener('inquiry-added', (e) => {
      const inq = JSON.parse((e as MessageEvent).data) as InquiryItem;
      setInquiries((prev) => [inq, ...prev]);
      flashStatus(`New inquiry received from ${inq.clientName}`);
    });
    evtSource.addEventListener('inquiry-updated', (e) => {
      const updated = JSON.parse((e as MessageEvent).data) as InquiryItem;
      setInquiries((prev) => prev.map((i) => (i.id === updated.id ? updated : i)));
    });
    evtSource.onerror = () => setSyncConnected(false);
    return () => evtSource.close();
  }, [fetchAll]);

  const handleFolderThumbnailUpload = async (folderId: CategoryId, file: File) => {
    try {
      const dataBase64 = await fileToBase64(file);
      const upRes = await fetch(`${API_BASE}/api/upload`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fileName: file.name, dataBase64 }),
      });
      if (!upRes.ok) throw new Error('Upload failed');
      const { imageUrl } = await upRes.json();

      await fetch(`${API_BASE}/api/folders/${folderId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ coverImage: imageUrl }),
      });
      flashStatus(`${folderId} thumbnail updated & synced`);
    } catch {
      flashStatus('Failed to update folder thumbnail');
    }
  };

  const handleSetFolderCoverFromPhoto = async (folderId: CategoryId, imageUrl: string) => {
    await fetch(`${API_BASE}/api/folders/${folderId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ coverImage: imageUrl }),
    });
    flashStatus(`${folderId} thumbnail synced`);
  };

  const handlePhotoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadFile(file);
    setUploadPreview(URL.createObjectURL(file));
    if (!photoForm.title) {
      setPhotoForm((prev) => ({
        ...prev,
        title: file.name.replace(/\.[^.]+$/, '').replace(/[-_]/g, ' '),
      }));
    }
  };

  const handleUploadPhoto = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadFile) return;
    setIsUploading(true);
    try {
      const dataBase64 = await fileToBase64(uploadFile);
      const upRes = await fetch(`${API_BASE}/api/upload`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fileName: uploadFile.name, dataBase64 }),
      });
      if (!upRes.ok) throw new Error('Image upload failed');
      const { imageUrl } = await upRes.json();

      const createRes = await fetch(`${API_BASE}/api/photos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: photoForm.title || 'Untitled Frame',
          category: photoForm.category,
          location: photoForm.location || 'Studio Archive',
          year: photoForm.year,
          aspectRatio: photoForm.aspectRatio,
          featured: photoForm.featured,
          imageUrl,
          exif: {
            camera: photoForm.camera,
            lens: photoForm.lens,
            focalLength: photoForm.focalLength,
            aperture: photoForm.aperture,
            shutterSpeed: photoForm.shutterSpeed,
            iso: photoForm.iso,
          },
        }),
      });
      if (!createRes.ok) throw new Error('Save failed');

      setUploadFile(null);
      setUploadPreview('');
      setPhotoForm((prev) => ({ ...prev, title: '', location: '' }));
      flashStatus('Photo uploaded & synced to live portfolio');
    } catch {
      flashStatus('Upload failed — verify sync server is running');
    } finally {
      setIsUploading(false);
    }
  };

  const handleToggleTopPhoto = async (photo: PhotoItem) => {
    await fetch(`${API_BASE}/api/photos/${photo.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ featured: !photo.featured }),
    });
    flashStatus(
      !photo.featured
        ? `"${photo.title}" added to Top Photos`
        : `"${photo.title}" removed from Top Photos`
    );
  };

  const handleSaveExif = async (photoId: string) => {
    await fetch(`${API_BASE}/api/photos/${photoId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        exif: { camera: editCamera, lens: editLens },
      }),
    });
    setEditingPhotoId(null);
    flashStatus('Camera & Lens metadata synced');
  };

  const handleDeletePhoto = async (photoId: string) => {
    await fetch(`${API_BASE}/api/photos/${photoId}`, { method: 'DELETE' });
    flashStatus('Photo removed & synced');
  };

  const handleSaveFilmReel = async (nextReel: FilmReelItem[], message: string) => {
    setFilmReel(nextReel);
    await fetch(`${API_BASE}/api/film-reel`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ filmReel: nextReel }),
    });
    flashStatus(message);
  };

  const handleToggleReelPhoto = (src: string, alt: string) => {
    const exists = filmReel.some((item) => item.src === src);
    if (exists) {
      if (filmReel.length <= 1) {
        flashStatus('Keep at least 1 photo in the 35mm reel');
        return;
      }
      void handleSaveFilmReel(
        filmReel.filter((item) => item.src !== src),
        `"${alt}" removed from 35mm film reel`
      );
    } else {
      void handleSaveFilmReel(
        [...filmReel, { id: `reel-${Date.now()}`, src, alt }],
        `"${alt}" added to 35mm film reel`
      );
    }
  };

  const handleUploadFilmReelFrame = async (file: File) => {
    try {
      const dataBase64 = await fileToBase64(file);
      const upRes = await fetch(`${API_BASE}/api/upload`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fileName: file.name, dataBase64 }),
      });
      if (!upRes.ok) throw new Error('Upload failed');
      const { imageUrl } = await upRes.json();
      const label = file.name.replace(/\.[^.]+$/, '').replace(/[-_]/g, ' ');
      await handleSaveFilmReel(
        [...filmReel, { id: `reel-${Date.now()}`, src: imageUrl, alt: label }],
        `"${label}" uploaded to 35mm film reel`
      );
    } catch {
      flashStatus('Failed to upload 35mm reel frame');
    }
  };

  const handleUpdateInquiryStatus = async (
    inqId: string,
    status: InquiryItem['status']
  ) => {
    await fetch(`${API_BASE}/api/inquiries/${inqId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
  };

  const topPhotos = useMemo(
    () =>
      photos
        .filter((p) => p.featured)
        .sort((a, b) => (a.featuredOrder ?? 99) - (b.featuredOrder ?? 99)),
    [photos]
  );

  const folderPhotos = useMemo(
    () => photos.filter((p) => p.category === selectedFolder),
    [photos, selectedFolder]
  );

  const newInquiriesCount = useMemo(
    () => inquiries.filter((i) => i.status === 'NEW').length,
    [inquiries]
  );

  return (
    <div className="min-h-screen bg-[#0b0b0b] text-neutral-100 flex flex-col">
      <div className="film-grain" />

      {/* Top Monochrome Admin Header */}
      <header className="sticky top-0 z-40 bg-[#0b0b0b]/95 border-b border-white/15 px-6 md:px-10 py-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <span className="font-serif text-xl font-bold tracking-[0.2em] text-white uppercase">
              NICK SAMOGRAPHY
            </span>
            <span className="text-[10px] font-mono tracking-[0.3em] text-neutral-400 border border-white/20 px-2 py-0.5 uppercase">
              ADMIN STUDIO
            </span>
          </div>

          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex items-center gap-2 text-[10px] font-mono tracking-widest uppercase">
              <span
                className={`w-1.5 h-1.5 rounded-full ${
                  syncConnected ? 'bg-white' : 'bg-neutral-600'
                }`}
              />
              <span className="text-neutral-300">
                {syncConnected ? 'LIVE SYNC ACTIVE' : 'SYNC OFFLINE'}
              </span>
            </div>

            <button
              onClick={() => void fetchAll()}
              className="p-2 border border-white/15 hover:border-white text-neutral-300 hover:text-white transition-colors"
              title="Refresh Sync"
            >
              <RefreshCw size={14} />
            </button>

            <a
              href={FRONTEND_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="px-4 py-2 border border-white/30 hover:bg-white hover:text-black text-[11px] font-mono tracking-[0.2em] uppercase transition-colors"
            >
              VIEW LIVE SITE →
            </a>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="max-w-7xl mx-auto mt-4 pt-4 border-t border-white/10 flex flex-wrap items-center gap-2">
          {[
            { id: 'albums', label: 'FOLDER THUMBNAILS', icon: FolderOpen },
            { id: 'photos', label: 'UPLOAD & PHOTOS', icon: Upload },
            { id: 'top', label: `TOP PHOTOS (${topPhotos.length})`, icon: Star },
            { id: 'reel', label: `35MM FILM PHOTOS (${filmReel.length})`, icon: Film },
            {
              id: 'inquiries',
              label: `INQUIRIES (${inquiries.length})`,
              badge: newInquiriesCount,
              icon: Mail,
            },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as TabKey)}
                className={`inline-flex items-center gap-2 px-4 py-2 text-[11px] font-mono tracking-[0.2em] uppercase border transition-colors whitespace-nowrap ${
                  isActive
                    ? 'border-white bg-white text-black font-semibold'
                    : 'border-white/15 bg-black/40 text-neutral-400 hover:text-white hover:border-white/40'
                }`}
              >
                <Icon size={13} />
                <span>{tab.label}</span>
                {tab.badge ? (
                  <span
                    className={`px-1.5 py-0.5 text-[9px] ${
                      isActive ? 'bg-black text-white' : 'bg-white text-black font-bold'
                    }`}
                  >
                    {tab.badge} NEW
                  </span>
                ) : null}
              </button>
            );
          })}
        </nav>
      </header>

      {/* Status Toast */}
      {statusMessage && (
        <div className="fixed bottom-6 right-6 z-50 px-5 py-3 bg-white text-black text-xs font-mono tracking-wider uppercase border border-white shadow-2xl">
          {statusMessage}
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-6 md:px-10 py-10">
        {!syncConnected && (
          <div className="mb-8 p-5 border border-white/25 bg-[#121212] text-xs font-mono text-neutral-300">
            Sync API offline. Start it from <code className="text-white">nickadmin</code> with{' '}
            <code className="text-white">npm run server</code> so uploads, folder thumbnails, top photos, and inquiries sync with the portfolio.
          </div>
        )}

        {/* TAB 1: FOLDER THUMBNAILS */}
        {activeTab === 'albums' && (
          <section>
            <div className="mb-8 pb-6 border-b border-white/10">
              <span className="text-[10px] font-mono tracking-[0.35em] text-neutral-400 uppercase block mb-1">
                // ALBUM COVERS
              </span>
              <h1 className="font-serif text-3xl sm:text-4xl font-bold uppercase tracking-tight text-white">
                FOLDER THUMBNAILS
              </h1>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {folders.map((folder) => {
                const count = photos.filter((p) => p.category === folder.id).length;
                return (
                  <div
                    key={folder.id}
                    className="border border-white/15 bg-[#111111] overflow-hidden flex flex-col"
                  >
                    <div className="relative aspect-[4/3] bg-black overflow-hidden">
                      <img
                        src={folder.coverImage}
                        alt={folder.name}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/85 to-transparent flex items-end justify-between">
                        <div>
                          <h2 className="font-serif text-xl font-bold tracking-wider text-white uppercase">
                            {folder.name}
                          </h2>
                          <span className="text-[10px] font-mono text-neutral-300">
                            {count} PHOTOS
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="p-4 flex items-center justify-between gap-3 border-t border-white/10">
                      <label className="cursor-pointer inline-flex items-center gap-2 px-3.5 py-2 border border-white/25 hover:border-white hover:bg-white hover:text-black text-[10px] font-mono tracking-[0.2em] uppercase transition-colors">
                        <Upload size={12} />
                        <span>UPLOAD THUMBNAIL</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) void handleFolderThumbnailUpload(folder.id, f);
                          }}
                        />
                      </label>

                      <button
                        onClick={() => {
                          setSelectedFolder(folder.id);
                          setPhotoForm((prev) => ({ ...prev, category: folder.id }));
                          setActiveTab('photos');
                        }}
                        className="text-[10px] font-mono tracking-[0.2em] text-neutral-400 hover:text-white uppercase"
                      >
                        OPEN FOLDER →
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* TAB 2: UPLOAD & PHOTOS (WITH CAMERA & LENS USED) */}
        {activeTab === 'photos' && (
          <section className="space-y-12">
            {/* Upload Panel */}
            <div className="border border-white/15 bg-[#111111] p-6 sm:p-8">
              <div className="mb-6 pb-4 border-b border-white/10 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-mono tracking-[0.35em] text-neutral-400 uppercase block mb-1">
                    // ADD TO PORTFOLIO
                  </span>
                  <h2 className="font-serif text-2xl sm:text-3xl font-bold uppercase text-white">
                    UPLOAD PHOTOGRAPH
                  </h2>
                </div>
              </div>

              <form onSubmit={handleUploadPhoto} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                {/* File Drop / Preview */}
                <div className="lg:col-span-4">
                  <label className="flex flex-col items-center justify-center aspect-[4/3] border border-dashed border-white/30 hover:border-white bg-black/50 cursor-pointer overflow-hidden transition-colors">
                    {uploadPreview ? (
                      <img
                        src={uploadPreview}
                        alt="Preview"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="text-center p-6">
                        <ImageIcon size={28} className="mx-auto mb-3 text-neutral-400" />
                        <span className="text-xs font-mono tracking-[0.2em] text-white uppercase block">
                          SELECT PHOTO FILE
                        </span>
                        <span className="text-[10px] text-neutral-500 mt-1 block">
                          JPG, PNG, WEBP
                        </span>
                      </div>
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      required
                      onChange={handlePhotoFileChange}
                      className="hidden"
                    />
                  </label>
                </div>

                {/* Metadata + Camera & Lens Used */}
                <div className="lg:col-span-8 space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] font-mono tracking-[0.25em] text-neutral-400 uppercase mb-1.5">
                        PHOTO TITLE *
                      </label>
                      <input
                        type="text"
                        required
                        value={photoForm.title}
                        onChange={(e) => setPhotoForm({ ...photoForm, title: e.target.value })}
                        placeholder="e.g. Alpine Dusk"
                        className="w-full bg-black/60 border border-white/15 focus:border-white px-3.5 py-2.5 text-sm text-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-mono tracking-[0.25em] text-neutral-400 uppercase mb-1.5">
                        FOLDER / ALBUM *
                      </label>
                      <select
                        value={photoForm.category}
                        onChange={(e) =>
                          setPhotoForm({
                            ...photoForm,
                            category: e.target.value as CategoryId,
                          })
                        }
                        className="w-full bg-black/60 border border-white/15 focus:border-white px-3.5 py-2.5 text-sm text-white focus:outline-none"
                      >
                        {folders.map((f) => (
                          <option key={f.id} value={f.id}>
                            {f.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-[10px] font-mono tracking-[0.25em] text-neutral-400 uppercase mb-1.5">
                        LOCATION
                      </label>
                      <input
                        type="text"
                        value={photoForm.location}
                        onChange={(e) =>
                          setPhotoForm({ ...photoForm, location: e.target.value })
                        }
                        placeholder="e.g. Zermatt, Switzerland"
                        className="w-full bg-black/60 border border-white/15 focus:border-white px-3.5 py-2.5 text-sm text-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-mono tracking-[0.25em] text-neutral-400 uppercase mb-1.5">
                        YEAR
                      </label>
                      <input
                        type="text"
                        value={photoForm.year}
                        onChange={(e) => setPhotoForm({ ...photoForm, year: e.target.value })}
                        className="w-full bg-black/60 border border-white/15 focus:border-white px-3.5 py-2.5 text-sm text-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-mono tracking-[0.25em] text-neutral-400 uppercase mb-1.5">
                        ASPECT RATIO
                      </label>
                      <select
                        value={photoForm.aspectRatio}
                        onChange={(e) =>
                          setPhotoForm({
                            ...photoForm,
                            aspectRatio: e.target.value as 'landscape' | 'portrait' | 'tall',
                          })
                        }
                        className="w-full bg-black/60 border border-white/15 focus:border-white px-3.5 py-2.5 text-sm text-white focus:outline-none"
                      >
                        <option value="landscape">Landscape (4:3)</option>
                        <option value="portrait">Portrait (3:4)</option>
                        <option value="tall">Tall (2:3)</option>
                      </select>
                    </div>
                  </div>

                  {/* Camera Used & Lens Used */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-white/10">
                    <div>
                      <label className="block text-[10px] font-mono tracking-[0.25em] text-white uppercase mb-1.5">
                        CAMERA USED *
                      </label>
                      <input
                        type="text"
                        required
                        value={photoForm.camera}
                        onChange={(e) => setPhotoForm({ ...photoForm, camera: e.target.value })}
                        placeholder="e.g. Sony A1"
                        className="w-full bg-black/60 border border-white/25 focus:border-white px-3.5 py-2.5 text-sm text-white focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-mono tracking-[0.25em] text-white uppercase mb-1.5">
                        LENS USED *
                      </label>
                      <input
                        type="text"
                        required
                        value={photoForm.lens}
                        onChange={(e) => setPhotoForm({ ...photoForm, lens: e.target.value })}
                        placeholder="e.g. FE 70-200mm f/2.8 GM OSS II"
                        className="w-full bg-black/60 border border-white/25 focus:border-white px-3.5 py-2.5 text-sm text-white focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <input
                      type="text"
                      value={photoForm.focalLength}
                      onChange={(e) =>
                        setPhotoForm({ ...photoForm, focalLength: e.target.value })
                      }
                      placeholder="Focal (50mm)"
                      className="bg-black/60 border border-white/15 px-3 py-2 text-xs text-white focus:outline-none"
                    />
                    <input
                      type="text"
                      value={photoForm.aperture}
                      onChange={(e) => setPhotoForm({ ...photoForm, aperture: e.target.value })}
                      placeholder="Aperture (f/1.4)"
                      className="bg-black/60 border border-white/15 px-3 py-2 text-xs text-white focus:outline-none"
                    />
                    <input
                      type="text"
                      value={photoForm.shutterSpeed}
                      onChange={(e) =>
                        setPhotoForm({ ...photoForm, shutterSpeed: e.target.value })
                      }
                      placeholder="Shutter (1/500s)"
                      className="bg-black/60 border border-white/15 px-3 py-2 text-xs text-white focus:outline-none"
                    />
                    <input
                      type="text"
                      value={photoForm.iso}
                      onChange={(e) => setPhotoForm({ ...photoForm, iso: e.target.value })}
                      placeholder="ISO (100)"
                      className="bg-black/60 border border-white/15 px-3 py-2 text-xs text-white focus:outline-none"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                    <label className="inline-flex items-center gap-2.5 cursor-pointer text-xs font-mono text-neutral-300 uppercase">
                      <input
                        type="checkbox"
                        checked={photoForm.featured}
                        onChange={(e) =>
                          setPhotoForm({ ...photoForm, featured: e.target.checked })
                        }
                        className="accent-white w-4 h-4"
                      />
                      <span>ADD TO TOP PHOTOS REEL</span>
                    </label>

                    <button
                      type="submit"
                      disabled={isUploading || !uploadFile}
                      className="inline-flex items-center gap-2 px-7 py-3 bg-white text-black hover:bg-neutral-200 disabled:opacity-40 text-xs font-mono font-bold tracking-[0.2em] uppercase transition-colors"
                    >
                      <Plus size={14} />
                      <span>{isUploading ? 'SYNCING...' : 'UPLOAD & SYNC PHOTO'}</span>
                    </button>
                  </div>
                </div>
              </form>
            </div>

            {/* Folder Photos Browser */}
            <div>
              <div className="flex items-center justify-between gap-4 mb-6 flex-wrap">
                <h3 className="font-serif text-2xl font-bold uppercase text-white">
                  {selectedFolder} PHOTOS ({folderPhotos.length})
                </h3>
                <div className="flex items-center gap-2 overflow-x-auto">
                  {folders.map((f) => (
                    <button
                      key={f.id}
                      onClick={() => setSelectedFolder(f.id)}
                      className={`px-3 py-1.5 text-[10px] font-mono tracking-[0.2em] uppercase border ${
                        selectedFolder === f.id
                          ? 'border-white bg-white text-black font-semibold'
                          : 'border-white/15 text-neutral-400 hover:text-white'
                      }`}
                    >
                      {f.name}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {folderPhotos.map((photo) => {
                  const isEditing = editingPhotoId === photo.id;
                  return (
                    <div
                      key={photo.id}
                      className="border border-white/15 bg-[#111111] overflow-hidden flex flex-col"
                    >
                      <div className="relative aspect-[4/3] bg-black">
                        <img
                          src={photo.imageUrl}
                          alt={photo.title}
                          className="w-full h-full object-cover"
                        />
                        <button
                          onClick={() => void handleToggleTopPhoto(photo)}
                          title="Toggle Top Photo"
                          className={`absolute top-3 right-3 p-2 border transition-colors ${
                            photo.featured
                              ? 'bg-white text-black border-white'
                              : 'bg-black/70 text-white border-white/25 hover:border-white'
                          }`}
                        >
                          <Star size={14} fill={photo.featured ? 'currentColor' : 'none'} />
                        </button>
                      </div>

                      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                        <div>
                          <h4 className="font-serif text-base font-bold text-white">
                            {photo.title}
                          </h4>
                          <p className="text-[11px] font-mono text-neutral-400 mt-0.5">
                            {photo.location} • {photo.year}
                          </p>
                        </div>

                        {isEditing ? (
                          <div className="space-y-2 pt-2 border-t border-white/10">
                            <input
                              type="text"
                              value={editCamera}
                              onChange={(e) => setEditCamera(e.target.value)}
                              placeholder="Camera Used"
                              className="w-full bg-black border border-white/25 px-2.5 py-1.5 text-xs text-white"
                            />
                            <input
                              type="text"
                              value={editLens}
                              onChange={(e) => setEditLens(e.target.value)}
                              placeholder="Lens Used"
                              className="w-full bg-black border border-white/25 px-2.5 py-1.5 text-xs text-white"
                            />
                            <div className="flex gap-2">
                              <button
                                onClick={() => void handleSaveExif(photo.id)}
                                className="px-3 py-1 bg-white text-black text-[10px] font-mono uppercase font-bold"
                              >
                                SAVE
                              </button>
                              <button
                                onClick={() => setEditingPhotoId(null)}
                                className="px-3 py-1 border border-white/20 text-[10px] font-mono uppercase text-neutral-300"
                              >
                                CANCEL
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="pt-2 border-t border-white/10 text-[11px] font-mono text-neutral-300 space-y-1">
                            <div className="flex items-center gap-1.5">
                              <Camera size={11} className="text-neutral-500" />
                              <span>{photo.exif.camera}</span>
                            </div>
                            <div className="text-neutral-400 truncate">{photo.exif.lens}</div>
                          </div>
                        )}

                        <div className="flex items-center justify-between pt-2 border-t border-white/10">
                          <div className="flex items-center gap-3">
                            <button
                              onClick={() => {
                                setEditingPhotoId(photo.id);
                                setEditCamera(photo.exif.camera);
                                setEditLens(photo.exif.lens);
                              }}
                              className="text-[10px] font-mono tracking-wider text-neutral-300 hover:text-white uppercase"
                            >
                              EDIT GEAR
                            </button>
                            <button
                              onClick={() =>
                                void handleSetFolderCoverFromPhoto(photo.category, photo.imageUrl)
                              }
                              className="text-[10px] font-mono tracking-wider text-neutral-400 hover:text-white uppercase"
                            >
                              SET COVER
                            </button>
                          </div>

                          <button
                            onClick={() => void handleDeletePhoto(photo.id)}
                            className="text-neutral-500 hover:text-white transition-colors"
                            title="Delete Photo"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* TAB 3: CUSTOMIZE TOP PHOTOS */}
        {activeTab === 'top' && (
          <section>
            <div className="mb-8 pb-6 border-b border-white/10">
              <span className="text-[10px] font-mono tracking-[0.35em] text-neutral-400 uppercase block mb-1">
                // FEATURED WORK 35MM REEL
              </span>
              <h1 className="font-serif text-3xl sm:text-4xl font-bold uppercase text-white">
                CUSTOMIZE TOP PHOTOS
              </h1>
              <p className="text-xs text-neutral-400 mt-2">
                Select which photographs appear in the 35mm moving film reel on your portfolio. Changes sync immediately.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {photos.map((photo) => (
                <div
                  key={photo.id}
                  onClick={() => void handleToggleTopPhoto(photo)}
                  className={`cursor-pointer border transition-colors overflow-hidden ${
                    photo.featured
                      ? 'border-white bg-[#171717]'
                      : 'border-white/15 bg-[#0e0e0e] opacity-70 hover:opacity-100'
                  }`}
                >
                  <div className="relative aspect-[3/2]">
                    <img
                      src={photo.imageUrl}
                      alt={photo.title}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-3 right-3 px-2.5 py-1 bg-black/80 border border-white/25 text-[10px] font-mono uppercase flex items-center gap-1.5">
                      <Star size={11} fill={photo.featured ? 'white' : 'none'} />
                      <span>{photo.featured ? 'TOP PHOTO' : 'ADD TO TOP'}</span>
                    </div>
                  </div>
                  <div className="p-4 flex items-center justify-between">
                    <div>
                      <h3 className="font-serif text-sm font-bold text-white">{photo.title}</h3>
                      <span className="text-[10px] font-mono text-neutral-400">
                        {photo.category} • {photo.exif.camera}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* TAB 4: 35MM HERO FILM REEL CUSTOMIZER */}
        {activeTab === 'reel' && (
          <section className="space-y-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-white/10">
              <div>
                <span className="text-[10px] font-mono tracking-[0.35em] text-neutral-400 uppercase block mb-1">
                  // HERO BACKGROUND STRIPS
                </span>
                <h1 className="font-serif text-3xl sm:text-4xl font-bold uppercase text-white">
                  35MM FILM REEL PHOTOS
                </h1>
                <p className="text-xs text-neutral-400 mt-2">
                  Choose which photos run in the 35mm film strips on your Hero page, or upload new frames directly.
                </p>
              </div>

              <label className="cursor-pointer inline-flex items-center gap-2 px-5 py-2.5 bg-white text-black hover:bg-neutral-200 text-[11px] font-mono font-bold tracking-[0.2em] uppercase transition-colors shrink-0">
                <Upload size={13} />
                <span>UPLOAD 35MM FRAME</span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) void handleUploadFilmReelFrame(f);
                  }}
                />
              </label>
            </div>

            {/* Active 35mm Reel Strip */}
            <div>
              <h2 className="font-serif text-lg font-bold uppercase text-white mb-4">
                ACTIVE 35MM FRAMES ({filmReel.length})
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
                {filmReel.map((item, idx) => (
                  <div
                    key={item.id}
                    className="group relative border border-white/25 bg-[#111111] overflow-hidden"
                  >
                    <div className="aspect-[3/2] bg-black">
                      <img
                        src={item.src.startsWith('/') ? `${FRONTEND_URL}${item.src}` : item.src}
                        alt={item.alt}
                        className="w-full h-full object-cover filter grayscale"
                      />
                    </div>
                    <div className="p-2.5 flex items-center justify-between gap-2 border-t border-white/10">
                      <span className="text-[10px] font-mono text-neutral-300 truncate">
                        {String(idx + 1).padStart(2, '0')}A • {item.alt}
                      </span>
                      <button
                        onClick={() => handleToggleReelPhoto(item.src, item.alt)}
                        title="Remove from 35mm Reel"
                        className="text-neutral-400 hover:text-white shrink-0"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Pick from Portfolio Photos */}
            <div>
              <h2 className="font-serif text-lg font-bold uppercase text-white mb-4">
                ADD / REMOVE FROM PORTFOLIO ARCHIVE
              </h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
                {photos.map((photo) => {
                  const inReel = filmReel.some((r) => r.src === photo.imageUrl);
                  return (
                    <div
                      key={photo.id}
                      onClick={() => handleToggleReelPhoto(photo.imageUrl, photo.title)}
                      className={`cursor-pointer border transition-colors overflow-hidden ${
                        inReel
                          ? 'border-white bg-[#171717]'
                          : 'border-white/15 bg-[#0e0e0e] opacity-75 hover:opacity-100'
                      }`}
                    >
                      <div className="relative aspect-[3/2]">
                        <img
                          src={photo.imageUrl}
                          alt={photo.title}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute top-2 right-2 px-2 py-0.5 bg-black/85 border border-white/25 text-[9px] font-mono uppercase">
                          {inReel ? 'IN 35MM ✓' : '+ ADD'}
                        </div>
                      </div>
                      <div className="p-3">
                        <div className="font-serif text-xs font-bold text-white truncate">
                          {photo.title}
                        </div>
                        <div className="text-[10px] font-mono text-neutral-400">
                          {photo.category}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* TAB 5: INQUIRIES INBOX & DIRECT CONTACT */}
        {activeTab === 'inquiries' && (
          <section>
            <div className="mb-8 pb-6 border-b border-white/10">
              <span className="text-[10px] font-mono tracking-[0.35em] text-neutral-400 uppercase block mb-1">
                // LIVE CLIENT REQUESTS
              </span>
              <h1 className="font-serif text-3xl sm:text-4xl font-bold uppercase text-white">
                BOOKING &amp; CONTACT INQUIRIES
              </h1>
            </div>

            {inquiries.length === 0 ? (
              <div className="border border-white/15 bg-[#111111] p-12 text-center">
                <Mail size={28} className="mx-auto mb-3 text-neutral-500" />
                <p className="font-serif text-xl text-white uppercase mb-1">NO INQUIRIES YET</p>
                <p className="text-xs text-neutral-400">
                  Requests submitted on your portfolio Booking or Contact forms will appear here automatically.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {inquiries.map((inq) => {
                  const isEmail = inq.contactInfo.includes('@');
                  const contactHref = isEmail
                    ? `mailto:${inq.contactInfo}?subject=${encodeURIComponent(
                        `Re: Your Nicksamography Inquiry (${inq.service})`
                      )}&body=${encodeURIComponent(
                        `Hi ${inq.clientName},\n\nThank you for reaching out regarding ${inq.service}. `
                      )}`
                    : `tel:${inq.contactInfo.replace(/\s+/g, '')}`;

                  return (
                    <div
                      key={inq.id}
                      className="border border-white/15 bg-[#111111] p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
                    >
                      <div className="space-y-2 flex-1">
                        <div className="flex flex-wrap items-center gap-3">
                          <span
                            className={`text-[9px] font-mono tracking-[0.2em] px-2 py-0.5 border uppercase ${
                              inq.status === 'NEW'
                                ? 'bg-white text-black border-white font-bold'
                                : 'border-white/25 text-neutral-400'
                            }`}
                          >
                            {inq.status}
                          </span>
                          <span className="text-[10px] font-mono text-neutral-400 uppercase">
                            {inq.source} • {new Date(inq.createdAt).toLocaleString()}
                          </span>
                        </div>

                        <h3 className="font-serif text-xl font-bold text-white">
                          {inq.clientName} — <span className="text-neutral-300">{inq.service}</span>
                        </h3>

                        <div className="flex flex-wrap gap-4 text-xs font-mono text-neutral-300">
                          <span>CONTACT: {inq.contactInfo}</span>
                          {inq.preferredDate && <span>DATE: {inq.preferredDate}</span>}
                          {inq.location && <span>LOCATION: {inq.location}</span>}
                          {inq.budget && <span>BUDGET: {inq.budget}</span>}
                        </div>

                        <p className="text-sm text-neutral-300 font-light pt-1">
                          {inq.projectDescription}
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-3 shrink-0">
                        <a
                          href={contactHref}
                          onClick={() => void handleUpdateInquiryStatus(inq.id, 'CONTACTED')}
                          className="inline-flex items-center gap-2 px-5 py-2.5 bg-white text-black hover:bg-neutral-200 text-[11px] font-mono font-bold tracking-[0.2em] uppercase transition-colors"
                        >
                          {isEmail ? <Mail size={13} /> : <Phone size={13} />}
                          <span>CONTACT PERSON</span>
                        </a>

                        {inq.status === 'NEW' && (
                          <button
                            onClick={() => void handleUpdateInquiryStatus(inq.id, 'CONTACTED')}
                            className="inline-flex items-center gap-1.5 px-4 py-2.5 border border-white/25 hover:border-white text-[11px] font-mono tracking-[0.2em] uppercase text-neutral-300 hover:text-white transition-colors"
                          >
                            <Check size={13} />
                            <span>MARK CONTACTED</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}

export default App;
