import type { PhotoItem, CategorySummary, ServiceItem, PhilosophyPrinciple, InstagramPost } from '../types/portfolio';

// Direct high-quality photography matching the reference aesthetic
export const FEATURED_CATEGORIES: CategorySummary[] = [
  {
    id: 'LANDSCAPES',
    name: 'LANDSCAPES',
    count: 12,
    featuredImage: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?q=80&w=1600&auto=format&fit=crop',
    aspect: 'aspect-[4/5] md:aspect-[3/4]',
    subtitle: 'Dramatic peaks, mountain silence, and atmospheric mist',
  },
  {
    id: 'PORTRAITS',
    name: 'PORTRAITS',
    count: 18,
    featuredImage: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=1600&auto=format&fit=crop',
    aspect: 'aspect-[4/5] md:aspect-[3/4]',
    subtitle: 'Editorial character, soul, and sculpted natural light',
  },
  {
    id: 'STREET',
    name: 'STREET',
    count: 22,
    featuredImage: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?q=80&w=1600&auto=format&fit=crop',
    aspect: 'aspect-[4/5] md:aspect-[3/4]',
    subtitle: 'Golden hour canyons, fleeting silhouettes, and urban geometry',
  },
  {
    id: 'WILDLIFE',
    name: 'WILDLIFE',
    count: 15,
    featuredImage: 'https://images.unsplash.com/photo-1484406566174-9da000fda645?q=80&w=1600&auto=format&fit=crop',
    aspect: 'aspect-[4/5] md:aspect-[3/4]',
    subtitle: 'Untamed instincts, forest guardians, and raw nature',
  },
  {
    id: 'ARCHITECTURE',
    name: 'ARCHITECTURE',
    count: 10,
    featuredImage: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?q=80&w=1600&auto=format&fit=crop',
    aspect: 'aspect-[4/5] md:aspect-[3/4]',
    subtitle: 'Minimalist forms, brutalist lines, and glass reflections',
  },
];

export const PORTFOLIO_PHOTOS: PhotoItem[] = [
  // LANDSCAPES
  {
    id: 'land-01',
    title: 'Himalayan Silence',
    category: 'LANDSCAPES',
    year: '2025',
    location: 'Karakoram Range, Northern Peaks',
    imageUrl: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=1800&auto=format&fit=crop',
    aspectRatio: 'landscape',
    featured: true,
    featuredOrder: 1,
    description: 'First light breaking over jagged granite summits draped in frozen sea of clouds.',
    exif: {
      camera: 'Sony A1',
      lens: 'FE 70-200mm f/2.8 GM OSS II',
      focalLength: '135mm',
      aperture: 'f/8.0',
      shutterSpeed: '1/320s',
      iso: '100',
    }
  },
  {
    id: 'land-02',
    title: 'Echoes of the Fjord',
    category: 'LANDSCAPES',
    year: '2025',
    location: 'Lofoten Islands, Norway',
    imageUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=1800&auto=format&fit=crop',
    aspectRatio: 'portrait',
    exif: {
      camera: 'Sony A1',
      lens: 'FE 24-70mm f/2.8 GM II',
      focalLength: '35mm',
      aperture: 'f/5.6',
      shutterSpeed: '1/250s',
      iso: '160',
    }
  },
  {
    id: 'land-03',
    title: 'The Obsidian Ridge',
    category: 'LANDSCAPES',
    year: '2024',
    location: 'Highland Glaciers, Iceland',
    imageUrl: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?q=80&w=1800&auto=format&fit=crop',
    aspectRatio: 'landscape',
    exif: {
      camera: 'Leica SL2',
      lens: 'Vario-Elmarit-SL 24-90mm',
      focalLength: '45mm',
      aperture: 'f/7.1',
      shutterSpeed: '1/500s',
      iso: '100',
    }
  },
  {
    id: 'land-04',
    title: 'Mist of the Dolomites',
    category: 'LANDSCAPES',
    year: '2024',
    location: 'Tre Cime di Lavaredo, Italy',
    imageUrl: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?q=80&w=1800&auto=format&fit=crop',
    aspectRatio: 'tall',
    exif: {
      camera: 'Sony A7R V',
      lens: 'FE 100-400mm f/4.5-5.6 GM OSS',
      focalLength: '300mm',
      aperture: 'f/5.6',
      shutterSpeed: '1/640s',
      iso: '200',
    }
  },

  // PORTRAITS
  {
    id: 'port-01',
    title: 'Gaze into the Void',
    category: 'PORTRAITS',
    year: '2025',
    location: 'Berlin Studio IV',
    imageUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=1800&auto=format&fit=crop',
    aspectRatio: 'portrait',
    featured: true,
    featuredOrder: 2,
    description: 'Chiaroscuro study focusing on raw human expression without distraction.',
    exif: {
      camera: 'Sony A1',
      lens: 'FE 85mm f/1.4 GM',
      focalLength: '85mm',
      aperture: 'f/1.8',
      shutterSpeed: '1/160s',
      iso: '100',
    }
  },
  {
    id: 'port-02',
    title: 'Monochrome Serenade',
    category: 'PORTRAITS',
    year: '2025',
    location: 'Paris, France',
    imageUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=1800&auto=format&fit=crop',
    aspectRatio: 'portrait',
    exif: {
      camera: 'Leica M11 Monochrom',
      lens: 'Noctilux-M 50mm f/0.95 ASPH',
      focalLength: '50mm',
      aperture: 'f/1.2',
      shutterSpeed: '1/1000s',
      iso: '64',
    }
  },
  {
    id: 'port-03',
    title: 'Solitude in Crimson',
    category: 'PORTRAITS',
    year: '2024',
    location: 'Tokyo Midnight Sessions',
    imageUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?q=80&w=1800&auto=format&fit=crop',
    aspectRatio: 'portrait',
    exif: {
      camera: 'Sony A7S III',
      lens: 'FE 50mm f/1.2 GM',
      focalLength: '50mm',
      aperture: 'f/1.2',
      shutterSpeed: '1/200s',
      iso: '800',
    }
  },

  // STREET
  {
    id: 'street-01',
    title: 'Golden Canyon Solitude',
    category: 'STREET',
    year: '2025',
    location: 'Manhattan 5th Avenue, NYC',
    imageUrl: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?q=80&w=1800&auto=format&fit=crop',
    aspectRatio: 'portrait',
    featured: true,
    featuredOrder: 3,
    description: 'Manhattanhenge backlight filtering between towering stone monoliths.',
    exif: {
      camera: 'Sony A1',
      lens: 'FE 35mm f/1.4 GM',
      focalLength: '35mm',
      aperture: 'f/2.8',
      shutterSpeed: '1/1250s',
      iso: '100',
    }
  },
  {
    id: 'street-02',
    title: 'Rain Reflections in Shinjuku',
    category: 'STREET',
    year: '2025',
    location: 'Shinjuku, Tokyo',
    imageUrl: 'https://images.unsplash.com/photo-1503899036084-c55cdd92da26?q=80&w=1800&auto=format&fit=crop',
    aspectRatio: 'landscape',
    exif: {
      camera: 'Fujifilm X-T5',
      lens: 'XF 23mm f/1.4 R LM WR',
      focalLength: '23mm',
      aperture: 'f/2.0',
      shutterSpeed: '1/160s',
      iso: '640',
    }
  },
  {
    id: 'street-03',
    title: 'The Underground Pulse',
    category: 'STREET',
    year: '2024',
    location: 'London Tube Station',
    imageUrl: 'https://images.unsplash.com/photo-1509198397868-475647b2a1e5?q=80&w=1800&auto=format&fit=crop',
    aspectRatio: 'portrait',
    exif: {
      camera: 'Leica Q2',
      lens: 'Summilux 28mm f/1.7 ASPH',
      focalLength: '28mm',
      aperture: 'f/2.0',
      shutterSpeed: '1/60s',
      iso: '400',
    }
  },

  // WILDLIFE
  {
    id: 'wild-01',
    title: 'The Monarch of Glencoe',
    category: 'WILDLIFE',
    year: '2025',
    location: 'Scottish Highlands',
    imageUrl: 'https://images.unsplash.com/photo-1484406566174-9da000fda645?q=80&w=1800&auto=format&fit=crop',
    aspectRatio: 'portrait',
    featured: true,
    featuredOrder: 4,
    description: 'A sovereign red stag meeting the lens amid dawn valley fog.',
    exif: {
      camera: 'Sony A1',
      lens: 'FE 300mm f/2.8 GM OSS',
      focalLength: '300mm',
      aperture: 'f/2.8',
      shutterSpeed: '1/2000s',
      iso: '320',
    }
  },
  {
    id: 'wild-02',
    title: 'Silent Flight',
    category: 'WILDLIFE',
    year: '2025',
    location: 'Nordic Taiga Forest',
    imageUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=1800&auto=format&fit=crop',
    aspectRatio: 'landscape',
    exif: {
      camera: 'Sony A1',
      lens: 'FE 600mm f/4 GM OSS',
      focalLength: '600mm',
      aperture: 'f/4.0',
      shutterSpeed: '1/3200s',
      iso: '500',
    }
  },
  {
    id: 'wild-03',
    title: 'Arctic Vigil',
    category: 'WILDLIFE',
    year: '2024',
    location: 'Svalbard Archipelago',
    imageUrl: 'https://images.unsplash.com/photo-1534188753412-3e26d0d618d6?q=80&w=1800&auto=format&fit=crop',
    aspectRatio: 'portrait',
    exif: {
      camera: 'Nikon Z9',
      lens: 'NIKKOR Z 400mm f/2.8 TC VR S',
      focalLength: '400mm',
      aperture: 'f/2.8',
      shutterSpeed: '1/2500s',
      iso: '200',
    }
  },

  // ARCHITECTURE
  {
    id: 'arch-01',
    title: 'Monolith in Carbon',
    category: 'ARCHITECTURE',
    year: '2025',
    location: 'Copenhagen Financial District',
    imageUrl: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?q=80&w=1800&auto=format&fit=crop',
    aspectRatio: 'portrait',
    featured: true,
    featuredOrder: 5,
    description: 'Angular cantilevered glass reflecting pure geometric minimalism.',
    exif: {
      camera: 'Hasselblad X2D 100C',
      lens: 'XCD 21mm f/4',
      focalLength: '21mm',
      aperture: 'f/8.0',
      shutterSpeed: '1/500s',
      iso: '64',
    }
  },
  {
    id: 'arch-02',
    title: 'Curves of Concrete',
    category: 'ARCHITECTURE',
    year: '2025',
    location: 'Valencia City of Arts',
    imageUrl: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?q=80&w=1800&auto=format&fit=crop',
    aspectRatio: 'landscape',
    exif: {
      camera: 'Sony A7R V',
      lens: 'FE 16-35mm f/2.8 GM II',
      focalLength: '18mm',
      aperture: 'f/9.0',
      shutterSpeed: '1/400s',
      iso: '100',
    }
  },
  {
    id: 'arch-03',
    title: 'Symphony of Glass',
    category: 'ARCHITECTURE',
    year: '2024',
    location: 'Seoul Gangnam Tower',
    imageUrl: 'https://images.unsplash.com/photo-1541888946425-d0fbb18086f6?q=80&w=1800&auto=format&fit=crop',
    aspectRatio: 'tall',
    exif: {
      camera: 'Leica SL2',
      lens: 'Super-Vario-Elmar-SL 16-35mm',
      focalLength: '24mm',
      aperture: 'f/8.0',
      shutterSpeed: '1/640s',
      iso: '100',
    }
  },

  // AUTOMOTIVE
  {
    id: 'auto-01',
    title: 'Apex Predator in Matte Black',
    category: 'AUTOMOTIVE',
    year: '2025',
    location: 'Furka Pass, Swiss Alps',
    imageUrl: 'https://images.unsplash.com/photo-1617788138017-80ad40651399?q=80&w=1800&auto=format&fit=crop',
    aspectRatio: 'landscape',
    featured: true,
    description: 'Sculpted carbon fiber cutting through high-altitude alpine turns.',
    exif: {
      camera: 'Sony A1',
      lens: 'FE 300mm f/2.8 GM OSS',
      focalLength: '300mm',
      aperture: 'f/2.8',
      shutterSpeed: '1/1600s',
      iso: '100',
    }
  },
  {
    id: 'auto-02',
    title: 'Silver Arrow Velocity',
    category: 'AUTOMOTIVE',
    year: '2025',
    location: 'Nürburgring Nordschleife',
    imageUrl: 'https://images.unsplash.com/photo-1544829099-b9a0c07fad1a?q=80&w=1800&auto=format&fit=crop',
    aspectRatio: 'landscape',
    exif: {
      camera: 'Sony A1',
      lens: 'FE 70-200mm f/2.8 GM OSS II',
      focalLength: '105mm',
      aperture: 'f/4.0',
      shutterSpeed: '1/80s',
      iso: '50',
    }
  },
  {
    id: 'auto-03',
    title: 'Aerodynamic Silhouette',
    category: 'AUTOMOTIVE',
    year: '2024',
    location: 'Studio Hangar, Milan',
    imageUrl: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?q=80&w=1800&auto=format&fit=crop',
    aspectRatio: 'portrait',
    exif: {
      camera: 'Hasselblad X2D 100C',
      lens: 'XCD 90mm f/2.5 V',
      focalLength: '90mm',
      aperture: 'f/4.0',
      shutterSpeed: '1/125s',
      iso: '64',
    }
  },
  {
    id: 'auto-04',
    title: 'Nocturnal Beast',
    category: 'AUTOMOTIVE',
    year: '2025',
    location: 'Tokyo Wangan Expressway',
    imageUrl: 'https://images.unsplash.com/photo-1552519507-da3b142c6e3d?q=80&w=1800&auto=format&fit=crop',
    aspectRatio: 'landscape',
    exif: {
      camera: 'Sony A7S III',
      lens: 'FE 50mm f/1.2 GM',
      focalLength: '50mm',
      aperture: 'f/1.4',
      shutterSpeed: '1/100s',
      iso: '1600',
    }
  }
];

export const PHILOSOPHY_PRINCIPLES: PhilosophyPrinciple[] = [
  {
    number: '01',
    title: 'MOMENTS',
    quote: 'The unrepeatable split-second that carries authentic soul.',
    description: 'Great photographs are not manufactured; they are discovered through patience, stillness, and intuition. We freeze time without staging reality.',
    imageUrl: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?q=80&w=1200&auto=format&fit=crop',
  },
  {
    number: '02',
    title: 'LIGHT',
    quote: 'Shadows define structure just as brightness reveals contour.',
    description: 'Working with natural chiaroscuro and atmospheric haze to carve dramatic visual depth, turning ordinary scenes into cinematic frames.',
    imageUrl: 'https://images.unsplash.com/photo-1519681393784-d120267933ba?q=80&w=1200&auto=format&fit=crop',
  },
  {
    number: '03',
    title: 'STORY',
    quote: 'A single frame that speaks a thousand unspoken words.',
    description: 'Every assignment is treated with editorial gravitas. We do not just capture subjects—we convey their narrative, struggle, and majesty.',
    imageUrl: 'https://images.unsplash.com/photo-1477959858617-67f30bc75b82?q=80&w=1200&auto=format&fit=crop',
  },
];

export const SERVICES_LIST: ServiceItem[] = [
  {
    id: 'srv-1',
    number: '01',
    title: 'PORTRAIT PHOTOGRAPHY',
    description: 'High-end editorial, celebrity, and executive portraiture crafted with sculptured lighting and authentic human connection.',
    deliverables: ['Creative Direction', 'Studio & On-Location', 'High-End Retouching', 'Commercial Licensing'],
    imageUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=1200&auto=format&fit=crop',
    tags: ['EDITORIAL', 'STUDIO', 'MAGAZINE'],
  },
  {
    id: 'srv-2',
    number: '02',
    title: 'AUTOMOTIVE & COMMERCIAL',
    description: 'Dynamic rolling shots, studio lighting campaigns, and racetrack coverage for luxury and hypercar manufacturers.',
    deliverables: ['Tracking Vehicle Rigging', 'Location Scouting', 'CGI Composite Integration', 'High-Speed Tracking'],
    imageUrl: 'https://images.unsplash.com/photo-1617788138017-80ad40651399?q=80&w=1200&auto=format&fit=crop',
    tags: ['HYPERCARS', 'COMMERCIAL', 'TRACK'],
  },
  {
    id: 'srv-3',
    number: '03',
    title: 'EVENTS & PRIVATE GATHERINGS',
    description: 'Discreet documentary coverage for exclusive galas, luxury brand launches, and private international milestones.',
    deliverables: ['Full Day Documentary Coverage', 'Same-Day Preview Deliverables', 'VIP Archive Delivery', 'Print Book Publication'],
    imageUrl: 'https://images.unsplash.com/photo-1511795409834-ef04bbd61622?q=80&w=1200&auto=format&fit=crop',
    tags: ['LUXURY', 'DOCUMENTARY', 'GLOBAL'],
  },
  {
    id: 'srv-4',
    number: '04',
    title: 'TRAVEL & EXPEDITIONS',
    description: 'Remote wilderness assignments, architectural features, and tourism board campaigns across challenging terrains.',
    deliverables: ['Extreme Weather Gear Setup', 'Drone Aerial Cartography', 'Editorial Storytelling', 'Asset Pack Delivery'],
    imageUrl: 'https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?q=80&w=1200&auto=format&fit=crop',
    tags: ['EXPEDITION', 'NATURE', 'REMOTE'],
  },
  {
    id: 'srv-5',
    number: '05',
    title: 'CREATIVE COMMISSIONS',
    description: 'Bespoke fine-art prints, gallery installations, and conceptual visual campaigns built with zero creative compromise.',
    deliverables: ['Custom Concept Development', 'Large-Format Museum Prints', 'Limited Edition Certificates', 'Exhibition Design'],
    imageUrl: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?q=80&w=1200&auto=format&fit=crop',
    tags: ['FINE ART', 'GALLERY', 'BESPOKE'],
  },
];

export const INSTAGRAM_POSTS: InstagramPost[] = [
  {
    id: 'ig-1',
    imageUrl: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?q=80&w=800&auto=format&fit=crop',
    likes: 4210,
    caption: 'Standing before the frozen giants. 300mm perspective.',
    link: 'https://instagram.com/nicksamography',
  },
  {
    id: 'ig-2',
    imageUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=800&auto=format&fit=crop',
    likes: 3890,
    caption: 'Shadow and light in equilibrium. Studio series II.',
    link: 'https://instagram.com/nicksamography',
  },
  {
    id: 'ig-3',
    imageUrl: 'https://images.unsplash.com/photo-1617788138017-80ad40651399?q=80&w=800&auto=format&fit=crop',
    likes: 6120,
    caption: 'Alpine morning sprints. The sound echoing through the pass.',
    link: 'https://instagram.com/nicksamography',
  },
  {
    id: 'ig-4',
    imageUrl: 'https://images.unsplash.com/photo-1484406566174-9da000fda645?q=80&w=800&auto=format&fit=crop',
    likes: 5410,
    caption: 'Encounter at 05:30 AM in the Glencoe highlands.',
    link: 'https://instagram.com/nicksamography',
  },
  {
    id: 'ig-5',
    imageUrl: 'https://images.unsplash.com/photo-1477959858617-67f30bc75b82?q=80&w=800&auto=format&fit=crop',
    likes: 4980,
    caption: 'Concrete canyons kissed by the golden hour.',
    link: 'https://instagram.com/nicksamography',
  },
  {
    id: 'ig-6',
    imageUrl: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?q=80&w=800&auto=format&fit=crop',
    likes: 3150,
    caption: 'Brutalist geometries cutting into the sky.',
    link: 'https://instagram.com/nicksamography',
  },
];
