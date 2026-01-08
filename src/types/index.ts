// ========================================
// Salt Lake Soaring - Type Definitions
// ========================================

export interface TeamMember {
  id: string;
  name: string;
  title: string;
  photo: string;
  bio: string;
  credentials: string[];
  highlights: {
    label: string;
    value: string;
  }[];
  featured?: boolean;
}

export interface Balloon {
  id: string;
  name: string;
  nickname?: string;
  description: string;
  photo: string;
  specs: {
    manufacturer: string;
    model: string;
    year: number;
    volume: string;
    registration: string;
    capacity: number;
  };
  features: string[];
}

export interface Service {
  id: string;
  name: string;
  slug: string;
  tagline: string;
  description: string;
  price: number;
  priceNote?: string;
  duration: string;
  includes: string[];
  highlights: string[];
  image: string;
  featured: boolean;
  bookingUrl: string;
}

export interface FAQItem {
  id: string;
  question: string;
  answer: string;
}

export interface FAQCategory {
  id: string;
  name: string;
  slug: string;
  icon: string;
  description: string;
  questions: FAQItem[];
}

export interface Testimonial {
  id: string;
  name: string;
  location: string;
  rating: number;
  text: string;
  date: string;
  flightType?: string;
}

export interface GalleryImage {
  id: string;
  src: string;
  alt: string;
  category: 'flight' | 'balloon' | 'landscape' | 'team' | 'celebration';
  featured?: boolean;
  width: number;
  height: number;
}

export interface Location {
  name: string;
  description?: string;
}

export interface NavItem {
  label: string;
  href: string;
  children?: NavItem[];
}

export interface TrustStat {
  value: string;
  label: string;
  icon?: string;
}

export interface ContactFormData {
  name: string;
  email: string;
  phone?: string;
  service?: string;
  preferredContact: 'email' | 'phone';
  message: string;
  preferredDate?: string;
}
