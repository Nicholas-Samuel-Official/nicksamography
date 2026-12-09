export type CategoryType = 
  | 'ALL'
  | 'LANDSCAPES'
  | 'PORTRAITS'
  | 'STREET'
  | 'WILDLIFE'
  | 'ARCHITECTURE'
  | 'AUTOMOTIVE';

export interface PhotoItem {
  id: string;
  title: string;
  category: 'LANDSCAPES' | 'PORTRAITS' | 'STREET' | 'WILDLIFE' | 'ARCHITECTURE' | 'AUTOMOTIVE';
  year: string;
  location: string;
  imageUrl: string;
  aspectRatio: 'landscape' | 'portrait' | 'square' | 'tall';
  exif: {
    camera: string;
    lens: string;
    focalLength: string;
    aperture: string;
    shutterSpeed: string;
    iso: string;
  };
  description?: string;
  featured?: boolean;
  featuredOrder?: number;
}

export interface CategorySummary {
  id: 'LANDSCAPES' | 'PORTRAITS' | 'STREET' | 'WILDLIFE' | 'ARCHITECTURE' | 'AUTOMOTIVE';
  name: string;
  count: number;
  featuredImage: string;
  aspect: string;
  subtitle: string;
}

export interface ServiceItem {
  id: string;
  number: string;
  title: string;
  description: string;
  deliverables: string[];
  imageUrl: string;
  tags: string[];
}

export interface PhilosophyPrinciple {
  number: string;
  title: string;
  quote: string;
  description: string;
  imageUrl: string;
}

export interface InstagramPost {
  id: string;
  imageUrl: string;
  likes: number;
  caption: string;
  link: string;
}
