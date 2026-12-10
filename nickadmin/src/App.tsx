import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Camera,
  Check,
  ExternalLink,
  Film,
  FolderOpen,
  Image as ImageIcon,
  KeyRound,
  Lock,
  LogOut,
  Mail,
  Phone,
  Plus,
  RefreshCw,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { F1TrackMiniature } from './components/F1TrackMiniature';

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

const TOKEN_STORAGE_KEY = 'nickadmin_token';

const DEFAULT_CATEGORIES = [
  'LANDSCAPES',
  'PORTRAITS',
  'STREET',
  'WILDLIFE',
  'ARCHITECTURE',
  'AUTOMOTIVE',
];

interface FolderItem {
  id: string;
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
  category: string;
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

type AdminTab = 'folders' | 'photos' | 'featured' | 'filmreel' | 'inquiries';

const fileToBase64 = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsDataURL(file);
  });

const emptyExif = (): PhotoExif => ({
  camera: 'Sony A7 IV',
  lens: '35mm f/1.4 GM',
  focalLength: '35mm',
  aperture: 'f/2.8',
  shutterSpeed: '1/500s',
  iso: '400',
});

export function App() {
  const [token, setToken] = useState<string>(() =>
    typeof window !== 'undefined' ? window.localStorage.getItem(TOKEN_STORAGE_KEY) || '' : ''
  );
  const [authChecking, setAuthChecking] = useState(true);
  const [adminUsername, setAdminUsername] = useState('');
  const [authView, setAuthView] = useState<'login' | 'forgot'>('login');
  const [loginUsername, setLoginUsername] = useState('nick');
  const [loginPassword, setLoginPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authNotice, setAuthNotice] = useState('');
  const [authBusy, setAuthBusy] = useState(false);
  const [resetCode, setResetCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [resetCodeSent, setResetCodeSent] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('folders');
  const [folders, setFolders] = useState<FolderItem[]>([]);
  const [photos, setPhotos] = useState<PhotoItem[]>([]);
  const [filmReel, setFilmReel] = useState<FilmReelItem[]>([]);
  const [inquiries, setInquiries] = useState<InquiryItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [busyMessage, setBusyMessage] = useState('');
  const [toast, setToast] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Quick Add forms
  const [showFolderAddForm, setShowFolderAddForm] = useState(false);
  const [showPhotoAddForm, setShowPhotoAddForm] = useState(false);
  const [showFeaturedAddModal, setShowFeaturedAddModal] = useState(false);
  const [showFilmReelAddModal, setShowFilmReelAddModal] = useState(false);
  const [showInquiryAddForm, setShowInquiryAddForm] = useState(false);

  // New Folder state
  const [newFolderName, setNewFolderName] = useState('');
  const [newFolderFile, setNewFolderFile] = useState<File | null>(null);
  const [newFolderPreview, setNewFolderPreview] = useState('');

  // Portfolio Photo Upload state
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<string>('PORTRAITS');
  const [newLocation, setNewLocation] = useState('Chennai, India');
  const [newYear, setNewYear] = useState(String(new Date().getFullYear()));
  const [newAspect, setNewAspect] = useState<'landscape' | 'portrait' | 'tall'>('portrait');
  const [newFeatured, setNewFeatured] = useState(false);
  const [newExif, setNewExif] = useState<PhotoExif>(emptyExif);
  const [newFile, setNewFile] = useState<File | null>(null);
  const [newPreview, setNewPreview] = useState('');

  // Featured Quick Add state
  const [featTitle, setFeatTitle] = useState('');
  const [featCategory, setFeatCategory] = useState<string>('AUTOMOTIVE');
  const [featLocation, setFeatLocation] = useState('Chennai, India');
  const [featCamera, setFeatCamera] = useState('Sony A7 IV');
  const [featLens, setFeatLens] = useState('70-200mm f/2.8 GM');
  const [featFile, setFeatFile] = useState<File | null>(null);
  const [featPreview, setFeatPreview] = useState('');

  // 35mm Film Reel Quick Add state
  const [reelAlt, setReelAlt] = useState('');
  const [reelFile, setReelFile] = useState<File | null>(null);
  const [reelPreview, setReelPreview] = useState('');

  // Manual Inquiry state
  const [inqName, setInqName] = useState('');
  const [inqContact, setInqContact] = useState('');
  const [inqService, setInqService] = useState('Motorsport');
  const [inqDate, setInqDate] = useState('');
  const [inqNotes, setInqNotes] = useState('');

  // EXIF editing state
  const [editingPhotoId, setEditingPhotoId] = useState<string | null>(null);
  const [editExif, setEditExif] = useState<PhotoExif>(emptyExif);

  // Category filter in Photos tab
  const [photoCategoryFilter, setPhotoCategoryFilter] = useState<string>('ALL');

  const folderInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const availableCategories = useMemo(() => {
    const ids = folders.map((f) => f.id);
    return ids.length > 0 ? ids : DEFAULT_CATEGORIES;
  }, [folders]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    setErrorMsg('');
    window.setTimeout(() => setToast((prev) => (prev === msg ? '' : prev)), 3500);
  }, []);

  const signOut = useCallback((reason?: string) => {
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(TOKEN_STORAGE_KEY);
    }
    setToken('');
    setAdminUsername('');
    if (reason) setAuthError(reason);
  }, []);

  const authFetch = useCallback(
    async (path: string, init: RequestInit = {}) => {
      const headers = new Headers(init.headers || {});
      if (token) {
        headers.set('Authorization', `Bearer ${token}`);
      }
      if (init.body && !headers.has('Content-Type')) {
        headers.set('Content-Type', 'application/json');
      }
      const res = await fetch(`${API_BASE}${path}`, { ...init, headers });
      if (res.status === 401) {
        signOut('Session expired. Please sign in again.');
        throw new Error('Unauthorized');
      }
      return res;
    },
    [token, signOut]
  );

  // Verify existing token on mount
  useEffect(() => {
    let active = true;
    const verify = async () => {
      if (!token) {
        if (active) setAuthChecking(false);
        return;
      }
      try {
        const res = await fetch(`${API_BASE}/api/auth/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) throw new Error('Invalid session');
        const data = await res.json();
        if (active) {
          setAdminUsername(data.username || 'nick');
          setAuthChecking(false);
        }
      } catch {
        if (active) {
          signOut();
          setAuthChecking(false);
        }
      }
    };
    verify();
    return () => {
      active = false;
    };
  }, [token, signOut]);

  const loadAllData = useCallback(async () => {
    if (!token) return;
    setLoading(true);
    try {
      const [portRes, inqRes] = await Promise.all([
        fetch(`${API_BASE}/api/portfolio`),
        authFetch('/api/inquiries'),
      ]);
      if (portRes.ok) {
        const pData = await portRes.json();
        setFolders(Array.isArray(pData.folders) ? pData.folders : []);
        setPhotos(Array.isArray(pData.photos) ? pData.photos : []);
        setFilmReel(Array.isArray(pData.filmReel) ? pData.filmReel : []);
      }
      if (inqRes.ok) {
        const iData = await inqRes.json();
        setInquiries(Array.isArray(iData.inquiries) ? iData.inquiries : []);
      }
      setErrorMsg('');
    } catch (err) {
      if ((err as Error).message !== 'Unauthorized') {
        setErrorMsg(`Sync API unreachable at ${API_BASE}`);
      }
    } finally {
      setLoading(false);
    }
  }, [token, authFetch]);

  useEffect(() => {
    if (token && !authChecking) {
      loadAllData();
    }
  }, [token, authChecking, loadAllData]);

  // Live SSE sync
  useEffect(() => {
    if (!token || authChecking) return;
    const es = new EventSource(`${API_BASE}/api/events`);
    const refresh = () => loadAllData();
    es.addEventListener('portfolio-updated', refresh);
    es.addEventListener('inquiries-updated', refresh);
    es.addEventListener('sync', refresh);
    return () => es.close();
  }, [token, authChecking, loadAllData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthNotice('');
    setAuthBusy(true);
    try {
      const res = await fetch(`${API_BASE}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: loginUsername.trim(), password: loginPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Invalid credentials');
        return;
      }
      window.localStorage.setItem(TOKEN_STORAGE_KEY, data.token);
      setToken(data.token);
      setAdminUsername(data.username || 'nick');
      setLoginPassword('');
    } catch {
      setAuthError(`Cannot reach auth server at ${API_BASE}`);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSendResetCode = async () => {
    setAuthError('');
    setAuthNotice('');
    setAuthBusy(true);
    try {
      const res = await fetch(`${API_BASE}/api/auth/forgot-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Failed to request reset code');
        return;
      }
      setResetCodeSent(true);
      setAuthNotice(data.message || `Reset code sent to ${data.email || 'nicholassamuel2006@gmail.com'}.`);
    } catch {
      setAuthError(`Cannot reach auth server at ${API_BASE}`);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthNotice('');
    setAuthBusy(true);
    try {
      const res = await fetch(`${API_BASE}/api/auth/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code: resetCode.trim(), newPassword }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Failed to reset password');
        return;
      }
      setAuthNotice('Password updated. Sign in with your new password.');
      setResetCode('');
      setNewPassword('');
      setResetCodeSent(false);
      setAuthView('login');
    } catch {
      setAuthError(`Cannot reach auth server at ${API_BASE}`);
    } finally {
      setAuthBusy(false);
    }
  };

  const uploadImageFile = async (file: File): Promise<string> => {
    const dataBase64 = await fileToBase64(file);
    const res = await authFetch('/api/upload', {
      method: 'POST',
      body: JSON.stringify({ fileName: file.name, dataBase64 }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({}));
      throw new Error(err.error || 'Image upload failed');
    }
    const data = await res.json();
    return data.imageUrl as string;
  };

  // Create new Folder
  const handleAddFolder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFolderName.trim()) {
      setErrorMsg('Enter a folder name.');
      return;
    }
    setBusyMessage('Creating new folder...');
    try {
      let coverImage: string | undefined;
      if (newFolderFile) {
        coverImage = await uploadImageFile(newFolderFile);
      }
      const res = await authFetch('/api/folders', {
        method: 'POST',
        body: JSON.stringify({ name: newFolderName.trim(), coverImage }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create folder');
      setNewFolderName('');
      setNewFolderFile(null);
      setNewFolderPreview('');
      setShowFolderAddForm(false);
      await loadAllData();
      showToast(`Folder "${data.name}" created & synced`);
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setBusyMessage('');
    }
  };

  // Folder thumbnail + ADD handler
  const handleFolderCoverUpload = async (folderId: string, file: File) => {
    setBusyMessage(`Updating ${folderId} cover...`);
    try {
      const imageUrl = await uploadImageFile(file);
      const res = await authFetch(`/api/folders/${encodeURIComponent(folderId)}`, {
        method: 'PATCH',
        body: JSON.stringify({ coverImage: imageUrl }),
      });
      if (!res.ok) throw new Error('Failed to update folder cover');
      await loadAllData();
      showToast(`${folderId} thumbnail updated`);
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setBusyMessage('');
    }
  };

  // Add new photo to Portfolio
  const handleAddPortfolioPhoto = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFile) {
      setErrorMsg('Select an image file to upload.');
      return;
    }
    setBusyMessage('Uploading portfolio photograph...');
    try {
      const imageUrl = await uploadImageFile(newFile);
      const res = await authFetch('/api/photos', {
        method: 'POST',
        body: JSON.stringify({
          title: newTitle.trim() || newFile.name.replace(/\.[^.]+$/, ''),
          category: newCategory,
          location: newLocation.trim() || 'Chennai, India',
          year: newYear.trim() || String(new Date().getFullYear()),
          aspectRatio: newAspect,
          featured: newFeatured,
          imageUrl,
          exif: newExif,
        }),
      });
      if (!res.ok) throw new Error('Failed to save photograph');
      setNewTitle('');
      setNewFile(null);
      setNewPreview('');
      setNewFeatured(false);
      setShowPhotoAddForm(false);
      await loadAllData();
      showToast('Photograph added and synced');
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setBusyMessage('');
    }
  };

  // Add new photo directly to Featured / Top Photos
  const handleAddFeaturedPhoto = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!featFile) {
      setErrorMsg('Select an image file to add to Top Photos.');
      return;
    }
    setBusyMessage('Uploading to Top Photos...');
    try {
      const imageUrl = await uploadImageFile(featFile);
      const res = await authFetch('/api/photos', {
        method: 'POST',
        body: JSON.stringify({
          title: featTitle.trim() || featFile.name.replace(/\.[^.]+$/, ''),
          category: featCategory,
          location: featLocation.trim() || 'Chennai, India',
          year: String(new Date().getFullYear()),
          aspectRatio: 'portrait',
          featured: true,
          imageUrl,
          exif: {
            ...emptyExif(),
            camera: featCamera.trim() || 'Sony A7 IV',
            lens: featLens.trim() || '70-200mm f/2.8 GM',
          },
        }),
      });
      if (!res.ok) throw new Error('Failed to add featured photo');
      setFeatTitle('');
      setFeatFile(null);
      setFeatPreview('');
      setShowFeaturedAddModal(false);
      await loadAllData();
      showToast('Added to Top Photos and synced');
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setBusyMessage('');
    }
  };

  // Add new photo directly to 35mm Film Reel
  const handleAddFilmReelUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reelFile) {
      setErrorMsg('Select an image file to add to the 35mm film strip.');
      return;
    }
    setBusyMessage('Adding frame to 35mm film strip...');
    try {
      const imageUrl = await uploadImageFile(reelFile);
      const nextReel: FilmReelItem[] = [
        ...filmReel,
        {
          id: `reel-${Date.now()}`,
          src: imageUrl,
          alt: reelAlt.trim() || reelFile.name.replace(/\.[^.]+$/, ''),
        },
      ];
      const res = await authFetch('/api/film-reel', {
        method: 'PUT',
        body: JSON.stringify({ filmReel: nextReel }),
      });
      if (!res.ok) throw new Error('Failed to update 35mm film strip');
      setReelAlt('');
      setReelFile(null);
      setReelPreview('');
      setShowFilmReelAddModal(false);
      await loadAllData();
      showToast('Added frame to 35mm film strip');
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setBusyMessage('');
    }
  };

  // Add manual inquiry
  const handleAddInquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inqName.trim() || !inqContact.trim()) {
      setErrorMsg('Client name and contact are required.');
      return;
    }
    setBusyMessage('Saving inquiry...');
    try {
      const res = await fetch(`${API_BASE}/api/inquiries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          source: 'Admin Manual Entry',
          clientName: inqName.trim(),
          contactInfo: inqContact.trim(),
          service: inqService.trim() || 'Photography',
          preferredDate: inqDate.trim(),
          projectDescription: inqNotes.trim(),
        }),
      });
      if (!res.ok) throw new Error('Failed to save inquiry');
      setInqName('');
      setInqContact('');
      setInqDate('');
      setInqNotes('');
      setShowInquiryAddForm(false);
      await loadAllData();
      showToast('Inquiry added');
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setBusyMessage('');
    }
  };

  const toggleFeaturedPhoto = async (photo: PhotoItem) => {
    setBusyMessage('Updating Top Photos...');
    try {
      const res = await authFetch(`/api/photos/${photo.id}`, {
        method: 'PATCH',
        body: JSON.stringify({ featured: !photo.featured }),
      });
      if (!res.ok) throw new Error('Failed to update featured status');
      await loadAllData();
      showToast(photo.featured ? 'Removed from Top Photos' : 'Added to Top Photos');
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setBusyMessage('');
    }
  };

  const savePhotoExif = async (photoId: string) => {
    setBusyMessage('Saving camera & lens metadata...');
    try {
      const res = await authFetch(`/api/photos/${photoId}`, {
        method: 'PATCH',
        body: JSON.stringify({ exif: editExif }),
      });
      if (!res.ok) throw new Error('Failed to update EXIF');
      setEditingPhotoId(null);
      await loadAllData();
      showToast('Camera & lens details saved');
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setBusyMessage('');
    }
  };

  const deletePhoto = async (photoId: string) => {
    setBusyMessage('Deleting photograph...');
    try {
      const res = await authFetch(`/api/photos/${photoId}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete photograph');
      await loadAllData();
      showToast('Photograph deleted');
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setBusyMessage('');
    }
  };

  const saveFilmReelList = async (nextReel: FilmReelItem[], msg: string) => {
    setBusyMessage('Syncing 35mm film strip...');
    try {
      const res = await authFetch('/api/film-reel', {
        method: 'PUT',
        body: JSON.stringify({ filmReel: nextReel }),
      });
      if (!res.ok) throw new Error('Failed to save 35mm film strip');
      await loadAllData();
      showToast(msg);
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setBusyMessage('');
    }
  };

  const togglePhotoInFilmReel = async (photo: PhotoItem) => {
    const normalizedSrc = normalizeApiUrl(photo.imageUrl);
    const exists = filmReel.some(
      (item) => normalizeApiUrl(item.src) === normalizedSrc || item.id === photo.id
    );
    const nextReel = exists
      ? filmReel.filter(
          (item) => normalizeApiUrl(item.src) !== normalizedSrc && item.id !== photo.id
        )
      : [...filmReel, { id: photo.id, src: photo.imageUrl, alt: photo.title }];
    await saveFilmReelList(
      nextReel,
      exists ? 'Removed from 35mm film strip' : 'Added to 35mm film strip'
    );
  };

  const moveFilmReelItem = async (index: number, dir: -1 | 1) => {
    const target = index + dir;
    if (target < 0 || target >= filmReel.length) return;
    const copy = [...filmReel];
    const [moved] = copy.splice(index, 1);
    copy.splice(target, 0, moved);
    await saveFilmReelList(copy, '35mm film order updated');
  };

  const removeFilmReelItem = async (index: number) => {
    const copy = filmReel.filter((_, idx) => idx !== index);
    await saveFilmReelList(copy, 'Frame removed from 35mm strip');
  };

  const updateInquiryStatus = async (id: string, status: InquiryItem['status']) => {
    setBusyMessage('Updating inquiry status...');
    try {
      const res = await authFetch(`/api/inquiries/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error('Failed to update inquiry');
      await loadAllData();
      showToast(`Inquiry marked ${status}`);
    } catch (err) {
      setErrorMsg((err as Error).message);
    } finally {
      setBusyMessage('');
    }
  };

  const featuredPhotos = useMemo(() => photos.filter((p) => p.featured), [photos]);
  const filteredPhotos = useMemo(
    () =>
      photoCategoryFilter === 'ALL'
        ? photos
        : photos.filter((p) => p.category === photoCategoryFilter),
    [photos, photoCategoryFilter]
  );
  const newInquiriesCount = useMemo(
    () => inquiries.filter((i) => i.status === 'NEW').length,
    [inquiries]
  );

  // Loading auth gate
  if (authChecking) {
    return (
      <div className="min-h-[100dvh] bg-[#0B0B0B] text-[#F5F5F5] flex items-center justify-center relative px-4">
        <div className="film-grain" />
        <div className="text-center space-y-3">
          <div className="w-8 h-8 border border-[#EAE8E3]/40 border-t-[#EAE8E3] rounded-full animate-spin mx-auto" />
          <p className="text-[11px] uppercase tracking-[0.25em] text-[#999999]">
            Verifying Studio Access
          </p>
        </div>
      </div>
    );
  }

  // Monochrome Admin Login & Forgot Password Gate (Android & iOS optimized)
  if (!token) {
    return (
      <div className="min-h-[100dvh] bg-[#0B0B0B] text-[#F5F5F5] flex flex-col relative selection:bg-[#EAE8E3] selection:text-[#0B0B0B]">
        <div className="film-grain" />

        <header className="safe-top border-b border-[#303030] px-4 sm:px-6 py-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <Camera className="w-4 h-4 text-[#EAE8E3] shrink-0" />
            <span className="text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-[#EAE8E3] truncate">
              NICHOLAS SAMUEL — ADMIN
            </span>
          </div>
          <a
            href={FRONTEND_URL}
            target="_blank"
            rel="noreferrer"
            className="text-[10px] sm:text-[11px] uppercase tracking-[0.18em] text-[#999999] hover:text-[#EAE8E3] flex items-center gap-1.5 shrink-0 min-h-[44px]"
          >
            Portfolio <ExternalLink className="w-3 h-3" />
          </a>
        </header>

        {/* Top Studio Banner with Max Verstappen Quote & F1 Miniature */}
        <section className="border-b border-[#303030] bg-[#0B0B0B]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-5 pb-2 text-center">
            <p className="font-serif italic text-sm sm:text-lg text-[#EAE8E3] max-w-2xl mx-auto leading-relaxed">
              “I always give everything I have on track. Every tenth of a second counts, and you never lift until the checkered flag.”
            </p>
            <p className="mt-1.5 text-[9px] sm:text-[10px] uppercase tracking-[0.28em] text-[#999999]">
              MAX VERSTAPPEN · #33 / #1
            </p>
          </div>
          <F1TrackMiniature />
        </section>

        <main className="flex-1 flex items-center justify-center px-3 sm:px-6 py-8 safe-bottom">
          <div className="w-full max-w-md bg-[#141414] border border-[#303030] p-6 sm:p-9 space-y-5">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.22em] text-[#999999]">
                <Lock className="w-3.5 h-3.5" />
                <span>SINGLE-USER ARCHIVE ACCESS</span>
              </div>
              <h1 className="font-serif text-3xl sm:text-4xl text-[#EAE8E3] tracking-tight">
                {authView === 'login' ? 'Studio Sign In.' : 'Reset Password.'}
              </h1>
              <p className="text-xs text-[#999999] leading-relaxed">
                {authView === 'login'
                  ? 'Enter your administrator credentials to manage portfolios, 35mm film frames, and client inquiries.'
                  : 'Request a 6-digit reset code to nicholassamuel2006@gmail.com and set a new password.'}
              </p>
            </div>

            {authError && (
              <div className="border border-red-400/40 bg-red-950/30 px-3.5 py-2.5 text-xs text-red-200">
                {authError}
              </div>
            )}
            {authNotice && (
              <div className="border border-[#EAE8E3]/30 bg-[#0B0B0B] px-3.5 py-2.5 text-xs text-[#EAE8E3]">
                {authNotice}
              </div>
            )}

            {authView === 'login' ? (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.22em] text-[#999999] mb-1.5">
                    Username
                  </label>
                  <input
                    type="text"
                    required
                    autoComplete="username"
                    value={loginUsername}
                    onChange={(e) => setLoginUsername(e.target.value)}
                    className="w-full bg-[#0B0B0B] border border-[#303030] px-3.5 py-3 text-base sm:text-sm text-[#F5F5F5] focus:outline-none focus:border-[#EAE8E3] transition-colors"
                    placeholder="nick"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.22em] text-[#999999] mb-1.5">
                    Password
                  </label>
                  <input
                    type="password"
                    required
                    autoComplete="current-password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="w-full bg-[#0B0B0B] border border-[#303030] px-3.5 py-3 text-base sm:text-sm text-[#F5F5F5] focus:outline-none focus:border-[#EAE8E3] transition-colors"
                    placeholder="••••••••••••"
                  />
                </div>

                <button
                  type="submit"
                  disabled={authBusy}
                  className="w-full min-h-[46px] bg-[#EAE8E3] text-[#0B0B0B] py-3 text-[11px] font-medium uppercase tracking-[0.22em] hover:bg-white transition-colors disabled:opacity-50"
                >
                  {authBusy ? 'Signing In...' : 'Enter Studio'}
                </button>

                <div className="pt-2 flex items-center justify-between border-t border-[#303030]">
                  <button
                    type="button"
                    onClick={() => {
                      setAuthError('');
                      setAuthNotice('');
                      setAuthView('forgot');
                    }}
                    className="min-h-[40px] text-[11px] uppercase tracking-[0.18em] text-[#999999] hover:text-[#EAE8E3] transition-colors"
                  >
                    Forgot Password?
                  </button>
                  <span className="text-[10px] uppercase tracking-[0.18em] text-[#666666]">
                    Chennai · Archive
                  </span>
                </div>
              </form>
            ) : (
              <div className="space-y-4">
                <button
                  type="button"
                  onClick={handleSendResetCode}
                  disabled={authBusy}
                  className="w-full min-h-[44px] border border-[#EAE8E3] text-[#EAE8E3] py-2.5 text-[11px] uppercase tracking-[0.2em] hover:bg-[#EAE8E3] hover:text-[#0B0B0B] transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <Mail className="w-3.5 h-3.5" />
                  {authBusy
                    ? 'Sending Code...'
                    : resetCodeSent
                    ? 'Resend Reset Code to Mail'
                    : 'Send Reset Code to Mail'}
                </button>

                <form onSubmit={handleResetPassword} className="space-y-4 pt-2 border-t border-[#303030]">
                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.22em] text-[#999999] mb-1.5">
                      6-Digit Reset Code
                    </label>
                    <input
                      type="text"
                      inputMode="numeric"
                      required
                      value={resetCode}
                      onChange={(e) => setResetCode(e.target.value)}
                      className="w-full bg-[#0B0B0B] border border-[#303030] px-3.5 py-3 text-base sm:text-sm tracking-[0.25em] text-[#F5F5F5] focus:outline-none focus:border-[#EAE8E3]"
                      placeholder="000000"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.22em] text-[#999999] mb-1.5">
                      New Password
                    </label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full bg-[#0B0B0B] border border-[#303030] px-3.5 py-3 text-base sm:text-sm text-[#F5F5F5] focus:outline-none focus:border-[#EAE8E3]"
                      placeholder="Minimum 6 characters"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={authBusy}
                    className="w-full min-h-[46px] bg-[#EAE8E3] text-[#0B0B0B] py-3 text-[11px] font-medium uppercase tracking-[0.22em] hover:bg-white transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    <KeyRound className="w-3.5 h-3.5" />
                    {authBusy ? 'Updating...' : 'Update Password'}
                  </button>
                </form>

                <button
                  type="button"
                  onClick={() => {
                    setAuthError('');
                    setAuthNotice('');
                    setAuthView('login');
                  }}
                  className="min-h-[40px] text-[11px] uppercase tracking-[0.18em] text-[#999999] hover:text-[#EAE8E3] transition-colors"
                >
                  ← Back to Sign In
                </button>
              </div>
            )}
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] bg-[#0B0B0B] text-[#F5F5F5] relative selection:bg-[#EAE8E3] selection:text-[#0B0B0B]">
      <div className="film-grain" />

      {/* Top Editorial Navigation Bar (Android & iOS mobile optimized) */}
      <header className="sticky top-0 z-40 safe-top bg-[#0B0B0B]/95 backdrop-blur border-b border-[#303030]">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 py-3 sm:py-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 border border-[#303030] bg-[#141414] flex items-center justify-center shrink-0">
              <Camera className="w-4 h-4 text-[#EAE8E3]" />
            </div>
            <div className="min-w-0">
              <p className="text-[9px] sm:text-[10px] uppercase tracking-[0.2em] text-[#999999] truncate">
                NICHOLAS SAMUEL · STUDIO
              </p>
              <h1 className="font-serif text-lg sm:text-2xl text-[#EAE8E3] leading-tight truncate">
                Archive &amp; Sync
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
            <span className="hidden lg:inline-flex items-center gap-1.5 border border-[#303030] bg-[#141414] px-3 py-2 text-[10px] uppercase tracking-[0.2em] text-[#999999]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#EAE8E3]" />
              {adminUsername || 'nick'}
            </span>

            <button
              type="button"
              onClick={loadAllData}
              disabled={loading}
              aria-label="Sync Now"
              className="min-h-[40px] border border-[#303030] bg-[#141414] hover:border-[#EAE8E3] px-2.5 sm:px-3 py-2 text-[10px] uppercase tracking-[0.18em] text-[#EAE8E3] flex items-center gap-1.5 transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Sync</span>
            </button>

            <a
              href={FRONTEND_URL}
              target="_blank"
              rel="noreferrer"
              className="min-h-[40px] bg-[#EAE8E3] text-[#0B0B0B] hover:bg-white px-2.5 sm:px-3.5 py-2 text-[10px] font-medium uppercase tracking-[0.18em] flex items-center gap-1.5 transition-colors"
            >
              <span className="hidden sm:inline">Live Site</span>
              <span className="sm:hidden">Site</span>
              <ExternalLink className="w-3 h-3" />
            </a>

            <button
              type="button"
              onClick={() => signOut()}
              aria-label="Sign Out"
              className="min-h-[40px] border border-[#303030] hover:border-[#EAE8E3] px-2.5 sm:px-3 py-2 text-[10px] uppercase tracking-[0.18em] text-[#999999] hover:text-[#EAE8E3] flex items-center gap-1.5 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Sign Out</span>
            </button>
          </div>
        </div>

        {/* Scrollable Mobile-Friendly Navigation Tabs */}
        <div className="max-w-7xl mx-auto px-3 sm:px-6 flex overflow-x-auto scrollbar-hide gap-1 border-t border-[#303030]/60">
          {(
            [
              { id: 'folders', label: '01 Folders', icon: FolderOpen, count: folders.length },
              { id: 'photos', label: '02 Portfolio', icon: ImageIcon, count: photos.length },
              { id: 'featured', label: '03 Top Photos', icon: Star, count: featuredPhotos.length },
              { id: 'filmreel', label: '04 35mm Film', icon: Film, count: filmReel.length },
              { id: 'inquiries', label: '05 Inquiries', icon: Mail, count: newInquiriesCount || inquiries.length },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`min-h-[44px] px-3 sm:px-4 py-2.5 text-[10px] sm:text-[11px] uppercase tracking-[0.16em] whitespace-nowrap flex items-center gap-1.5 sm:gap-2 border-b-2 transition-colors shrink-0 ${
                  active
                    ? 'border-[#EAE8E3] text-[#EAE8E3] bg-[#141414]'
                    : 'border-transparent text-[#999999] hover:text-[#EAE8E3]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
                <span className="text-[9px] text-[#999999] border border-[#303030] px-1.5 py-0.5">
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>
      </header>

      {/* Top Studio Banner: Max Verstappen Quote + F1 Track Miniature (Visible immediately, NOT at bottom on full scroll) */}
      <section className="border-b border-[#303030] bg-[#0B0B0B]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 pt-5 pb-2 text-center">
          <p className="font-serif italic text-sm sm:text-xl text-[#EAE8E3] max-w-3xl mx-auto leading-relaxed">
            “I always give everything I have on track. Every tenth of a second counts, and you never lift until the checkered flag.”
          </p>
          <p className="mt-1.5 text-[9px] sm:text-[10px] uppercase tracking-[0.28em] text-[#999999]">
            MAX VERSTAPPEN · #33 / #1
          </p>
        </div>
        <F1TrackMiniature />
      </section>

      {/* Status Banners */}
      {(busyMessage || toast || errorMsg) && (
        <div className="max-w-7xl w-full mx-auto px-3 sm:px-6 pt-4 space-y-2">
          {busyMessage && (
            <div className="border border-[#303030] bg-[#141414] px-4 py-2.5 text-xs text-[#EAE8E3] flex items-center gap-2">
              <RefreshCw className="w-3.5 h-3.5 animate-spin shrink-0" />
              <span>{busyMessage}</span>
            </div>
          )}
          {toast && (
            <div className="border border-[#EAE8E3]/40 bg-[#141414] px-4 py-2.5 text-xs text-[#EAE8E3] flex items-center gap-2">
              <Check className="w-3.5 h-3.5 shrink-0" />
              <span>{toast}</span>
            </div>
          )}
          {errorMsg && (
            <div className="border border-red-400/50 bg-red-950/30 px-4 py-2.5 text-xs text-red-200 flex items-center justify-between gap-2">
              <span>{errorMsg}</span>
              <button type="button" onClick={() => setErrorMsg('')} className="p-1">
                <X className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Main Content */}
      <main className="max-w-7xl w-full mx-auto px-3 sm:px-6 py-6 sm:py-8 pb-12 safe-bottom space-y-8">
        {/* 01 — FOLDER THUMBNAILS (+ Add Folder & + Add Cover) */}
        {activeTab === 'folders' && (
          <section className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[#303030] pb-4">
              <div>
                <p className="text-[10px] uppercase tracking-[0.25em] text-[#999999]">
                  01 — ALBUM COVERS
                </p>
                <h2 className="font-serif text-2xl sm:text-3xl text-[#EAE8E3] mt-1">
                  Folder Thumbnails
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowFolderAddForm((v) => !v)}
                className="w-full sm:w-auto min-h-[44px] bg-[#EAE8E3] text-[#0B0B0B] hover:bg-white px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.2em] flex items-center justify-center gap-2 transition-colors"
              >
                {showFolderAddForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                {showFolderAddForm ? 'Close' : 'Add Folder'}
              </button>
            </div>

            {showFolderAddForm && (
              <form
                onSubmit={handleAddFolder}
                className="bg-[#141414] border border-[#303030] p-4 sm:p-6 grid grid-cols-1 md:grid-cols-3 gap-5 items-center"
              >
                <label className="border border-dashed border-[#303030] hover:border-[#EAE8E3] bg-[#0B0B0B] aspect-[4/3] flex flex-col items-center justify-center cursor-pointer overflow-hidden">
                  {newFolderPreview ? (
                    <img src={newFolderPreview} alt="Folder cover" className="w-full h-full object-cover" />
                  ) : (
                    <div className="text-center p-4 space-y-2">
                      <Upload className="w-5 h-5 text-[#EAE8E3] mx-auto" />
                      <p className="text-[11px] uppercase tracking-[0.18em] text-[#999999]">
                        Optional Cover Photo
                      </p>
                    </div>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0] || null;
                      setNewFolderFile(f);
                      setNewFolderPreview(f ? URL.createObjectURL(f) : '');
                    }}
                  />
                </label>

                <div className="md:col-span-2 space-y-4">
                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.2em] text-[#999999] mb-1.5">
                      New Folder Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={newFolderName}
                      onChange={(e) => setNewFolderName(e.target.value)}
                      placeholder="e.g. Motorsport, Weddings, Editorial"
                      className="w-full bg-[#0B0B0B] border border-[#303030] px-3.5 py-2.5 text-base sm:text-sm text-[#F5F5F5] focus:outline-none focus:border-[#EAE8E3]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full sm:w-auto min-h-[44px] bg-[#EAE8E3] text-[#0B0B0B] hover:bg-white px-6 py-2.5 text-[11px] font-medium uppercase tracking-[0.2em] inline-flex items-center justify-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    Create Folder &amp; Sync
                  </button>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {folders.map((folder) => (
                <div
                  key={folder.id}
                  className="bg-[#141414] border border-[#303030] overflow-hidden flex flex-col"
                >
                  <div className="relative aspect-[4/3] bg-[#0B0B0B] overflow-hidden">
                    <img
                      src={normalizeApiUrl(folder.coverImage)}
                      alt={folder.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent" />
                    <span className="absolute bottom-3 left-3 font-serif text-xl text-[#EAE8E3]">
                      {folder.name}
                    </span>
                  </div>

                  <div className="p-3.5 sm:p-4 flex items-center justify-between gap-3 border-t border-[#303030]">
                    <span className="text-[10px] uppercase tracking-[0.2em] text-[#999999]">
                      {photos.filter((p) => p.category === folder.id).length} Frames
                    </span>

                    <input
                      ref={(el) => {
                        folderInputRefs.current[folder.id] = el;
                      }}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleFolderCoverUpload(folder.id, file);
                        e.target.value = '';
                      }}
                    />

                    <button
                      type="button"
                      onClick={() => folderInputRefs.current[folder.id]?.click()}
                      className="min-h-[40px] bg-[#EAE8E3] text-[#0B0B0B] hover:bg-white px-3.5 py-2 text-[10px] font-medium uppercase tracking-[0.2em] flex items-center gap-1.5 transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add Cover
                    </button>
                  </div>
                </div>
              ))}

              {/* + Add Folder Card directly in the grid */}
              <button
                type="button"
                onClick={() => setShowFolderAddForm(true)}
                className="min-h-[220px] border border-dashed border-[#303030] hover:border-[#EAE8E3] bg-[#141414]/50 hover:bg-[#141414] flex flex-col items-center justify-center gap-3 p-6 text-center transition-colors"
              >
                <div className="w-12 h-12 border border-[#EAE8E3]/40 flex items-center justify-center">
                  <Plus className="w-6 h-6 text-[#EAE8E3]" />
                </div>
                <div>
                  <p className="font-serif text-lg text-[#EAE8E3]">Add New Folder</p>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-[#999999] mt-1">
                    Create a new portfolio category
                  </p>
                </div>
              </button>
            </div>
          </section>
        )}

        {/* 02 — PORTFOLIO PHOTOS (+ Add Photo in header & grid) */}
        {activeTab === 'photos' && (
          <section className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[#303030] pb-4">
              <div>
                <p className="text-[10px] uppercase tracking-[0.25em] text-[#999999]">
                  02 — PORTFOLIO ARCHIVE
                </p>
                <h2 className="font-serif text-2xl sm:text-3xl text-[#EAE8E3] mt-1">
                  Upload &amp; Manage Photos
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setShowPhotoAddForm((v) => !v)}
                className="w-full sm:w-auto min-h-[44px] bg-[#EAE8E3] text-[#0B0B0B] hover:bg-white px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.2em] flex items-center justify-center gap-2 transition-colors"
              >
                {showPhotoAddForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                {showPhotoAddForm ? 'Close Form' : 'Add Photo'}
              </button>
            </div>

            {showPhotoAddForm && (
              <form
                onSubmit={handleAddPortfolioPhoto}
                className="bg-[#141414] border border-[#303030] p-4 sm:p-6 space-y-5"
              >
                <div className="flex items-center justify-between border-b border-[#303030] pb-3">
                  <span className="text-[11px] uppercase tracking-[0.22em] text-[#EAE8E3]">
                    New Portfolio Photograph
                  </span>
                  <span className="text-[10px] uppercase tracking-[0.18em] text-[#999999]">
                    Syncs live
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.2em] text-[#999999] mb-2">
                      Image File *
                    </label>
                    <label className="border border-dashed border-[#303030] hover:border-[#EAE8E3] bg-[#0B0B0B] aspect-[4/3] flex flex-col items-center justify-center cursor-pointer overflow-hidden transition-colors">
                      {newPreview ? (
                        <img
                          src={newPreview}
                          alt="Preview"
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="text-center p-4 space-y-2">
                          <Upload className="w-5 h-5 text-[#EAE8E3] mx-auto" />
                          <p className="text-[11px] uppercase tracking-[0.18em] text-[#999999]">
                            Choose Photograph
                          </p>
                        </div>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0] || null;
                          setNewFile(file);
                          setNewPreview(file ? URL.createObjectURL(file) : '');
                        }}
                      />
                    </label>
                  </div>

                  <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[10px] uppercase tracking-[0.2em] text-[#999999] mb-1.5">
                        Title
                      </label>
                      <input
                        type="text"
                        value={newTitle}
                        onChange={(e) => setNewTitle(e.target.value)}
                        placeholder="e.g. Apex at Dawn"
                        className="w-full bg-[#0B0B0B] border border-[#303030] px-3 py-2.5 text-base sm:text-sm text-[#F5F5F5] focus:outline-none focus:border-[#EAE8E3]"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase tracking-[0.2em] text-[#999999] mb-1.5">
                        Category / Folder
                      </label>
                      <select
                        value={newCategory}
                        onChange={(e) => setNewCategory(e.target.value)}
                        className="w-full bg-[#0B0B0B] border border-[#303030] px-3 py-2.5 text-base sm:text-sm text-[#F5F5F5] focus:outline-none focus:border-[#EAE8E3]"
                      >
                        {availableCategories.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase tracking-[0.2em] text-[#999999] mb-1.5">
                        Location
                      </label>
                      <input
                        type="text"
                        value={newLocation}
                        onChange={(e) => setNewLocation(e.target.value)}
                        className="w-full bg-[#0B0B0B] border border-[#303030] px-3 py-2.5 text-base sm:text-sm text-[#F5F5F5] focus:outline-none focus:border-[#EAE8E3]"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] uppercase tracking-[0.2em] text-[#999999] mb-1.5">
                          Year
                        </label>
                        <input
                          type="text"
                          value={newYear}
                          onChange={(e) => setNewYear(e.target.value)}
                          className="w-full bg-[#0B0B0B] border border-[#303030] px-3 py-2.5 text-base sm:text-sm text-[#F5F5F5] focus:outline-none focus:border-[#EAE8E3]"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] uppercase tracking-[0.2em] text-[#999999] mb-1.5">
                          Aspect
                        </label>
                        <select
                          value={newAspect}
                          onChange={(e) =>
                            setNewAspect(e.target.value as 'landscape' | 'portrait' | 'tall')
                          }
                          className="w-full bg-[#0B0B0B] border border-[#303030] px-3 py-2.5 text-base sm:text-sm text-[#F5F5F5] focus:outline-none focus:border-[#EAE8E3]"
                        >
                          <option value="portrait">Portrait</option>
                          <option value="landscape">Landscape</option>
                          <option value="tall">Tall</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase tracking-[0.2em] text-[#999999] mb-1.5">
                        Camera Body
                      </label>
                      <input
                        type="text"
                        value={newExif.camera}
                        onChange={(e) => setNewExif({ ...newExif, camera: e.target.value })}
                        className="w-full bg-[#0B0B0B] border border-[#303030] px-3 py-2.5 text-base sm:text-sm text-[#F5F5F5] focus:outline-none focus:border-[#EAE8E3]"
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] uppercase tracking-[0.2em] text-[#999999] mb-1.5">
                        Lens Used
                      </label>
                      <input
                        type="text"
                        value={newExif.lens}
                        onChange={(e) => setNewExif({ ...newExif, lens: e.target.value })}
                        className="w-full bg-[#0B0B0B] border border-[#303030] px-3 py-2.5 text-base sm:text-sm text-[#F5F5F5] focus:outline-none focus:border-[#EAE8E3]"
                      />
                    </div>

                    <div className="sm:col-span-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
                      <label className="inline-flex items-center gap-2.5 text-xs text-[#EAE8E3] cursor-pointer min-h-[40px]">
                        <input
                          type="checkbox"
                          checked={newFeatured}
                          onChange={(e) => setNewFeatured(e.target.checked)}
                          className="accent-[#EAE8E3] w-4 h-4"
                        />
                        <span>Also feature in Top Photos</span>
                      </label>

                      <button
                        type="submit"
                        className="w-full sm:w-auto min-h-[44px] bg-[#EAE8E3] text-[#0B0B0B] hover:bg-white px-6 py-2.5 text-[11px] font-medium uppercase tracking-[0.2em] flex items-center justify-center gap-2 transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                        Upload &amp; Sync
                      </button>
                    </div>
                  </div>
                </div>
              </form>
            )}

            {/* Category Filter Pills (horizontally scrollable on mobile) */}
            <div className="flex overflow-x-auto scrollbar-hide gap-2 pb-1">
              {(['ALL', ...availableCategories] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setPhotoCategoryFilter(cat)}
                  className={`min-h-[38px] px-3.5 py-1.5 text-[10px] uppercase tracking-[0.2em] border whitespace-nowrap transition-colors shrink-0 ${
                    photoCategoryFilter === cat
                      ? 'bg-[#EAE8E3] text-[#0B0B0B] border-[#EAE8E3]'
                      : 'bg-[#141414] text-[#999999] border-[#303030] hover:text-[#EAE8E3]'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {/* + Add Photo Tile right in the grid */}
              <button
                type="button"
                onClick={() => setShowPhotoAddForm(true)}
                className="min-h-[240px] border border-dashed border-[#303030] hover:border-[#EAE8E3] bg-[#141414]/50 hover:bg-[#141414] flex flex-col items-center justify-center gap-3 p-6 text-center transition-colors"
              >
                <div className="w-12 h-12 border border-[#EAE8E3]/40 flex items-center justify-center">
                  <Plus className="w-6 h-6 text-[#EAE8E3]" />
                </div>
                <div>
                  <p className="font-serif text-lg text-[#EAE8E3]">Add Photograph</p>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-[#999999] mt-1">
                    Upload to {photoCategoryFilter === 'ALL' ? 'Portfolio' : photoCategoryFilter}
                  </p>
                </div>
              </button>

              {filteredPhotos.map((photo) => {
                const isEditing = editingPhotoId === photo.id;
                return (
                  <div
                    key={photo.id}
                    className="bg-[#141414] border border-[#303030] flex flex-col overflow-hidden"
                  >
                    <div className="relative aspect-[4/3] bg-[#0B0B0B] overflow-hidden">
                      <img
                        src={normalizeApiUrl(photo.imageUrl)}
                        alt={photo.title}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute top-2.5 left-2.5 bg-[#0B0B0B]/85 border border-[#303030] px-2 py-1 text-[9px] uppercase tracking-[0.2em] text-[#EAE8E3]">
                        {photo.category}
                      </span>
                      {photo.featured && (
                        <span className="absolute top-2.5 right-2.5 bg-[#EAE8E3] text-[#0B0B0B] px-2 py-1 text-[9px] font-medium uppercase tracking-[0.2em]">
                          Top Photo
                        </span>
                      )}
                    </div>

                    <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                      <div>
                        <h3 className="font-serif text-lg text-[#EAE8E3]">{photo.title}</h3>
                        <p className="text-[11px] text-[#999999] mt-0.5">
                          {photo.location} · {photo.year}
                        </p>

                        {isEditing ? (
                          <div className="mt-3 space-y-2 border-t border-[#303030] pt-3">
                            <input
                              type="text"
                              value={editExif.camera}
                              onChange={(e) => setEditExif({ ...editExif, camera: e.target.value })}
                              placeholder="Camera"
                              className="w-full bg-[#0B0B0B] border border-[#303030] px-2.5 py-2 text-base sm:text-xs text-[#F5F5F5]"
                            />
                            <input
                              type="text"
                              value={editExif.lens}
                              onChange={(e) => setEditExif({ ...editExif, lens: e.target.value })}
                              placeholder="Lens"
                              className="w-full bg-[#0B0B0B] border border-[#303030] px-2.5 py-2 text-base sm:text-xs text-[#F5F5F5]"
                            />
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={() => savePhotoExif(photo.id)}
                                className="flex-1 min-h-[38px] bg-[#EAE8E3] text-[#0B0B0B] py-1.5 text-[10px] uppercase tracking-[0.2em]"
                              >
                                Save
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingPhotoId(null)}
                                className="min-h-[38px] px-3 border border-[#303030] text-[10px] uppercase tracking-[0.2em] text-[#999999]"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="mt-2.5 text-[11px] text-[#999999] space-y-0.5">
                            <p>Cam: {photo.exif?.camera || '—'}</p>
                            <p>Lens: {photo.exif?.lens || '—'}</p>
                          </div>
                        )}
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-3 border-t border-[#303030]">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingPhotoId(photo.id);
                            setEditExif(photo.exif || emptyExif());
                          }}
                          className="min-h-[38px] text-[10px] uppercase tracking-[0.18em] text-[#999999] hover:text-[#EAE8E3]"
                        >
                          Edit Gear
                        </button>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => toggleFeaturedPhoto(photo)}
                            title="Toggle Top Photo"
                            className={`min-h-[38px] min-w-[38px] flex items-center justify-center border transition-colors ${
                              photo.featured
                                ? 'border-[#EAE8E3] bg-[#EAE8E3] text-[#0B0B0B]'
                                : 'border-[#303030] text-[#999999] hover:text-[#EAE8E3]'
                            }`}
                          >
                            <Star className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deletePhoto(photo.id)}
                            title="Delete Photo"
                            className="min-h-[38px] min-w-[38px] flex items-center justify-center border border-[#303030] text-[#999999] hover:text-red-300 hover:border-red-400/50 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* 03 — TOP PHOTOS (FEATURED) */}
        {activeTab === 'featured' && (
          <section className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[#303030] pb-4">
              <div>
                <p className="text-[10px] uppercase tracking-[0.25em] text-[#999999]">
                  03 — CURATED HIGHLIGHTS
                </p>
                <h2 className="font-serif text-2xl sm:text-3xl text-[#EAE8E3] mt-1">
                  Top Photos ({featuredPhotos.length})
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setShowFeaturedAddModal((v) => !v)}
                className="w-full sm:w-auto min-h-[44px] bg-[#EAE8E3] text-[#0B0B0B] hover:bg-white px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.2em] flex items-center justify-center gap-2 transition-colors"
              >
                {showFeaturedAddModal ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                {showFeaturedAddModal ? 'Close' : 'Add Top Photo'}
              </button>
            </div>

            {showFeaturedAddModal && (
              <form
                onSubmit={handleAddFeaturedPhoto}
                className="bg-[#141414] border border-[#303030] p-4 sm:p-6 grid grid-cols-1 md:grid-cols-3 gap-5"
              >
                <label className="border border-dashed border-[#303030] hover:border-[#EAE8E3] bg-[#0B0B0B] aspect-[4/3] flex flex-col items-center justify-center cursor-pointer overflow-hidden">
                  {featPreview ? (
                    <img src={featPreview} alt="Featured preview" className="w-full h-full object-cover" />
                  ) : (
                    <div className="text-center p-4 space-y-2">
                      <Upload className="w-5 h-5 text-[#EAE8E3] mx-auto" />
                      <p className="text-[11px] uppercase tracking-[0.18em] text-[#999999]">
                        Select Top Photo
                      </p>
                    </div>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0] || null;
                      setFeatFile(f);
                      setFeatPreview(f ? URL.createObjectURL(f) : '');
                    }}
                  />
                </label>

                <div className="md:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.2em] text-[#999999] mb-1.5">
                      Title
                    </label>
                    <input
                      type="text"
                      value={featTitle}
                      onChange={(e) => setFeatTitle(e.target.value)}
                      placeholder="e.g. Trackside Rain"
                      className="w-full bg-[#0B0B0B] border border-[#303030] px-3 py-2.5 text-base sm:text-sm text-[#F5F5F5]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.2em] text-[#999999] mb-1.5">
                      Category / Folder
                    </label>
                    <select
                      value={featCategory}
                      onChange={(e) => setFeatCategory(e.target.value)}
                      className="w-full bg-[#0B0B0B] border border-[#303030] px-3 py-2.5 text-base sm:text-sm text-[#F5F5F5]"
                    >
                      {availableCategories.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.2em] text-[#999999] mb-1.5">
                      Camera
                    </label>
                    <input
                      type="text"
                      value={featCamera}
                      onChange={(e) => setFeatCamera(e.target.value)}
                      className="w-full bg-[#0B0B0B] border border-[#303030] px-3 py-2.5 text-base sm:text-sm text-[#F5F5F5]"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.2em] text-[#999999] mb-1.5">
                      Lens
                    </label>
                    <input
                      type="text"
                      value={featLens}
                      onChange={(e) => setFeatLens(e.target.value)}
                      className="w-full bg-[#0B0B0B] border border-[#303030] px-3 py-2.5 text-base sm:text-sm text-[#F5F5F5]"
                    />
                  </div>
                  <div className="sm:col-span-2 flex justify-end">
                    <button
                      type="submit"
                      className="w-full sm:w-auto min-h-[44px] bg-[#EAE8E3] text-[#0B0B0B] hover:bg-white px-6 py-2.5 text-[11px] font-medium uppercase tracking-[0.2em] flex items-center justify-center gap-2"
                    >
                      <Plus className="w-4 h-4" />
                      Add to Top Photos
                    </button>
                  </div>
                </div>
              </form>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {/* + Add Top Photo Card directly in grid */}
              <button
                type="button"
                onClick={() => setShowFeaturedAddModal(true)}
                className="min-h-[220px] border border-dashed border-[#303030] hover:border-[#EAE8E3] bg-[#141414]/50 hover:bg-[#141414] flex flex-col items-center justify-center gap-3 p-6 text-center transition-colors"
              >
                <div className="w-12 h-12 border border-[#EAE8E3]/40 flex items-center justify-center">
                  <Plus className="w-6 h-6 text-[#EAE8E3]" />
                </div>
                <div>
                  <p className="font-serif text-lg text-[#EAE8E3]">Add Top Photo</p>
                  <p className="text-[10px] uppercase tracking-[0.2em] text-[#999999] mt-1">
                    Upload directly to Featured
                  </p>
                </div>
              </button>

              {photos.map((photo) => (
                <div
                  key={photo.id}
                  className={`bg-[#141414] border overflow-hidden flex flex-col ${
                    photo.featured ? 'border-[#EAE8E3]' : 'border-[#303030]'
                  }`}
                >
                  <div className="aspect-[4/3] bg-[#0B0B0B] overflow-hidden">
                    <img
                      src={normalizeApiUrl(photo.imageUrl)}
                      alt={photo.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-4 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-serif text-base text-[#EAE8E3] truncate">{photo.title}</p>
                      <p className="text-[10px] uppercase tracking-[0.18em] text-[#999999]">
                        {photo.category}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => toggleFeaturedPhoto(photo)}
                      className={`min-h-[38px] px-3 py-1.5 text-[10px] uppercase tracking-[0.18em] border shrink-0 transition-colors ${
                        photo.featured
                          ? 'bg-[#EAE8E3] text-[#0B0B0B] border-[#EAE8E3]'
                          : 'border-[#303030] text-[#EAE8E3] hover:border-[#EAE8E3]'
                      }`}
                    >
                      {photo.featured ? 'Featured ✓' : '+ Feature'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 04 — 35MM FILM STRIP */}
        {activeTab === 'filmreel' && (
          <section className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[#303030] pb-4">
              <div>
                <p className="text-[10px] uppercase tracking-[0.25em] text-[#999999]">
                  04 — HERO CONTACT SHEET
                </p>
                <h2 className="font-serif text-2xl sm:text-3xl text-[#EAE8E3] mt-1">
                  35mm Film Strip ({filmReel.length} Frames)
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setShowFilmReelAddModal((v) => !v)}
                className="w-full sm:w-auto min-h-[44px] bg-[#EAE8E3] text-[#0B0B0B] hover:bg-white px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.2em] flex items-center justify-center gap-2 transition-colors"
              >
                {showFilmReelAddModal ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                {showFilmReelAddModal ? 'Close' : 'Add 35mm Frame'}
              </button>
            </div>

            {showFilmReelAddModal && (
              <form
                onSubmit={handleAddFilmReelUpload}
                className="bg-[#141414] border border-[#303030] p-4 sm:p-6 grid grid-cols-1 md:grid-cols-3 gap-5 items-center"
              >
                <label className="border border-dashed border-[#303030] hover:border-[#EAE8E3] bg-[#0B0B0B] aspect-[3/2] flex flex-col items-center justify-center cursor-pointer overflow-hidden">
                  {reelPreview ? (
                    <img src={reelPreview} alt="Film frame preview" className="w-full h-full object-cover grayscale" />
                  ) : (
                    <div className="text-center p-4 space-y-2">
                      <Upload className="w-5 h-5 text-[#EAE8E3] mx-auto" />
                      <p className="text-[11px] uppercase tracking-[0.18em] text-[#999999]">
                        Choose 35mm Frame
                      </p>
                    </div>
                  )}
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0] || null;
                      setReelFile(f);
                      setReelPreview(f ? URL.createObjectURL(f) : '');
                    }}
                  />
                </label>

                <div className="md:col-span-2 space-y-4">
                  <div>
                    <label className="block text-[10px] uppercase tracking-[0.2em] text-[#999999] mb-1.5">
                      Frame Caption / Alt
                    </label>
                    <input
                      type="text"
                      value={reelAlt}
                      onChange={(e) => setReelAlt(e.target.value)}
                      placeholder="e.g. Max Verstappen — Pit Lane"
                      className="w-full bg-[#0B0B0B] border border-[#303030] px-3 py-2.5 text-base sm:text-sm text-[#F5F5F5]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full sm:w-auto min-h-[44px] bg-[#EAE8E3] text-[#0B0B0B] hover:bg-white px-6 py-2.5 text-[11px] font-medium uppercase tracking-[0.2em] inline-flex items-center justify-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    Add to 35mm Strip
                  </button>
                </div>
              </form>
            )}

            {/* Active 35mm Strip */}
            <div className="space-y-3">
              <p className="text-[10px] uppercase tracking-[0.22em] text-[#999999]">
                Active Hero Film Strip Order
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {filmReel.map((item, idx) => (
                  <div
                    key={`${item.id}-${idx}`}
                    className="bg-[#141414] border border-[#303030] overflow-hidden"
                  >
                    <div className="relative aspect-[3/2] bg-[#0B0B0B]">
                      <img
                        src={normalizeApiUrl(item.src)}
                        alt={item.alt}
                        className="w-full h-full object-cover grayscale"
                      />
                      <span className="absolute top-2 left-2 bg-[#0B0B0B]/85 px-2 py-0.5 text-[9px] font-mono text-[#EAE8E3]">
                        {String(idx + 1).padStart(2, '0')}A
                      </span>
                    </div>
                    <div className="p-3 flex items-center justify-between gap-2">
                      <span className="text-xs text-[#EAE8E3] truncate">{item.alt}</span>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => moveFilmReelItem(idx, -1)}
                          className="p-2 border border-[#303030] text-[#999999] hover:text-[#EAE8E3]"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveFilmReelItem(idx, 1)}
                          className="p-2 border border-[#303030] text-[#999999] hover:text-[#EAE8E3]"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeFilmReelItem(idx)}
                          className="p-2 border border-[#303030] text-[#999999] hover:text-red-300"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}

                {/* + Add 35mm Frame Card directly in the strip grid */}
                <button
                  type="button"
                  onClick={() => setShowFilmReelAddModal(true)}
                  className="min-h-[160px] border border-dashed border-[#303030] hover:border-[#EAE8E3] bg-[#141414]/50 hover:bg-[#141414] flex flex-col items-center justify-center gap-2 p-4 text-center transition-colors"
                >
                  <Plus className="w-6 h-6 text-[#EAE8E3]" />
                  <span className="text-[11px] uppercase tracking-[0.18em] text-[#EAE8E3]">
                    Add 35mm Frame
                  </span>
                </button>
              </div>
            </div>

            {/* Pick from Existing Portfolio */}
            <div className="space-y-3 pt-4 border-t border-[#303030]">
              <p className="text-[10px] uppercase tracking-[0.22em] text-[#999999]">
                Toggle Existing Portfolio Photographs
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
                {photos.map((photo) => {
                  const inReel = filmReel.some(
                    (f) =>
                      normalizeApiUrl(f.src) === normalizeApiUrl(photo.imageUrl) ||
                      f.id === photo.id
                  );
                  return (
                    <button
                      key={photo.id}
                      type="button"
                      onClick={() => togglePhotoInFilmReel(photo)}
                      className={`text-left border overflow-hidden transition-colors ${
                        inReel ? 'border-[#EAE8E3] bg-[#141414]' : 'border-[#303030] bg-[#0B0B0B]'
                      }`}
                    >
                      <div className="aspect-[3/2] overflow-hidden">
                        <img
                          src={normalizeApiUrl(photo.imageUrl)}
                          alt={photo.title}
                          className="w-full h-full object-cover grayscale"
                        />
                      </div>
                      <div className="p-2.5 flex items-center justify-between gap-2">
                        <span className="text-[11px] text-[#EAE8E3] truncate">{photo.title}</span>
                        <span className="text-[9px] uppercase tracking-[0.15em] text-[#999999] shrink-0">
                          {inReel ? 'In Strip' : '+ Add'}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* 05 — CLIENT INQUIRIES (+ Add Manual Inquiry) */}
        {activeTab === 'inquiries' && (
          <section className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 border-b border-[#303030] pb-4">
              <div>
                <p className="text-[10px] uppercase tracking-[0.25em] text-[#999999]">
                  05 — BOOKING REQUESTS
                </p>
                <h2 className="font-serif text-2xl sm:text-3xl text-[#EAE8E3] mt-1">
                  Client Inquiries ({inquiries.length})
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowInquiryAddForm((v) => !v)}
                className="w-full sm:w-auto min-h-[44px] bg-[#EAE8E3] text-[#0B0B0B] hover:bg-white px-4 py-2.5 text-[11px] font-medium uppercase tracking-[0.2em] flex items-center justify-center gap-2 transition-colors"
              >
                {showInquiryAddForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                {showInquiryAddForm ? 'Close' : 'Add Inquiry'}
              </button>
            </div>

            {showInquiryAddForm && (
              <form
                onSubmit={handleAddInquiry}
                className="bg-[#141414] border border-[#303030] p-4 sm:p-6 grid grid-cols-1 sm:grid-cols-2 gap-4"
              >
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.2em] text-[#999999] mb-1.5">
                    Client Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={inqName}
                    onChange={(e) => setInqName(e.target.value)}
                    className="w-full bg-[#0B0B0B] border border-[#303030] px-3 py-2.5 text-base sm:text-sm text-[#F5F5F5]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.2em] text-[#999999] mb-1.5">
                    Email or Phone *
                  </label>
                  <input
                    type="text"
                    required
                    value={inqContact}
                    onChange={(e) => setInqContact(e.target.value)}
                    className="w-full bg-[#0B0B0B] border border-[#303030] px-3 py-2.5 text-base sm:text-sm text-[#F5F5F5]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.2em] text-[#999999] mb-1.5">
                    Service
                  </label>
                  <input
                    type="text"
                    value={inqService}
                    onChange={(e) => setInqService(e.target.value)}
                    className="w-full bg-[#0B0B0B] border border-[#303030] px-3 py-2.5 text-base sm:text-sm text-[#F5F5F5]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-[0.2em] text-[#999999] mb-1.5">
                    Preferred Date
                  </label>
                  <input
                    type="text"
                    value={inqDate}
                    onChange={(e) => setInqDate(e.target.value)}
                    placeholder="e.g. 2026-12-20"
                    className="w-full bg-[#0B0B0B] border border-[#303030] px-3 py-2.5 text-base sm:text-sm text-[#F5F5F5]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-[10px] uppercase tracking-[0.2em] text-[#999999] mb-1.5">
                    Project Notes
                  </label>
                  <textarea
                    rows={2}
                    value={inqNotes}
                    onChange={(e) => setInqNotes(e.target.value)}
                    className="w-full bg-[#0B0B0B] border border-[#303030] px-3 py-2.5 text-base sm:text-sm text-[#F5F5F5]"
                  />
                </div>
                <div className="sm:col-span-2 flex justify-end">
                  <button
                    type="submit"
                    className="w-full sm:w-auto min-h-[44px] bg-[#EAE8E3] text-[#0B0B0B] hover:bg-white px-6 py-2.5 text-[11px] font-medium uppercase tracking-[0.2em] flex items-center justify-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    Save Inquiry
                  </button>
                </div>
              </form>
            )}

            {inquiries.length === 0 ? (
              <div className="border border-[#303030] bg-[#141414] p-8 sm:p-12 text-center space-y-3">
                <p className="text-xs uppercase tracking-[0.2em] text-[#999999]">
                  No inquiries received yet.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {inquiries.map((inq) => {
                  const isEmail = inq.contactInfo.includes('@');
                  const isPhone = /^[\d+\s()-]{7,}$/.test(inq.contactInfo.trim());
                  return (
                    <div
                      key={inq.id}
                      className="bg-[#141414] border border-[#303030] p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                    >
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className="font-serif text-xl text-[#EAE8E3]">{inq.clientName}</h3>
                          <span className="border border-[#303030] px-2 py-0.5 text-[9px] uppercase tracking-[0.2em] text-[#999999]">
                            {inq.service}
                          </span>
                          <span
                            className={`px-2 py-0.5 text-[9px] uppercase tracking-[0.2em] ${
                              inq.status === 'NEW'
                                ? 'bg-[#EAE8E3] text-[#0B0B0B]'
                                : 'border border-[#303030] text-[#999999]'
                            }`}
                          >
                            {inq.status}
                          </span>
                        </div>
                        <p className="text-xs text-[#999999] break-words">
                          {inq.contactInfo}
                          {inq.preferredDate ? ` · Date: ${inq.preferredDate}` : ''}
                          {inq.location ? ` · ${inq.location}` : ''}
                        </p>
                        {inq.projectDescription && (
                          <p className="text-sm text-[#F5F5F5]/90 pt-1">{inq.projectDescription}</p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {isEmail && (
                          <a
                            href={`mailto:${inq.contactInfo}`}
                            className="min-h-[38px] border border-[#303030] hover:border-[#EAE8E3] px-3 py-2 text-[10px] uppercase tracking-[0.18em] text-[#EAE8E3] flex items-center gap-1.5"
                          >
                            <Mail className="w-3.5 h-3.5" /> Email
                          </a>
                        )}
                        {isPhone && (
                          <a
                            href={`tel:${inq.contactInfo}`}
                            className="min-h-[38px] border border-[#303030] hover:border-[#EAE8E3] px-3 py-2 text-[10px] uppercase tracking-[0.18em] text-[#EAE8E3] flex items-center gap-1.5"
                          >
                            <Phone className="w-3.5 h-3.5" /> Call
                          </a>
                        )}
                        {(['NEW', 'CONTACTED', 'ARCHIVED'] as const).map((st) => (
                          <button
                            key={st}
                            type="button"
                            onClick={() => updateInquiryStatus(inq.id, st)}
                            className={`min-h-[38px] px-3 py-2 text-[10px] uppercase tracking-[0.18em] border transition-colors ${
                              inq.status === st
                                ? 'bg-[#EAE8E3] text-[#0B0B0B] border-[#EAE8E3]'
                                : 'border-[#303030] text-[#999999] hover:text-[#EAE8E3]'
                            }`}
                          >
                            {st}
                          </button>
                        ))}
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
