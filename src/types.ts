export interface Lesson {
  id: string;
  title: string;
  videoUrl?: string;
  content?: string;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  duration: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  price: string;
  thumbnail?: string;
  lessons?: Lesson[];
  gallery?: LandingMedia[];
  additionalVideos?: LandingMedia[];
}

export interface Testimonial {
  id: string;
  name: string;
  review: string;
  rating: number;
  location: string;
}

export interface Enquiry {
  id: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  date: string;
  status?: 'new' | 'contacted' | 'resolved';
  adminNote?: string;
}

export interface Advertisement {
  id: string;
  type: 'banner' | 'video';
  url: string;
  redirectLink: string;
  placement: 'top' | 'middle' | 'bottom' | 'between-sections'; // Position control
  isVisible: boolean;
  order: number;
}

export interface JobOpening {
  id: string;
  title: string;
  department: string;
  type: string;
  description: string;
  status: 'open' | 'closed';
  postedAt: string;
}

export type AnimationStyle = 'slider' | 'fade' | 'auto-scroll' | 'manual';
export type LayoutStyle = 'centered' | 'side-by-side' | 'split-reversed' | 'fullscreen-bg';

export interface LandingPageButton {
  id: string;
  label: string;
  link: string;
  variant: 'primary' | 'secondary' | 'outline';
}

export interface LandingMedia {
  id: string;
  type: 'image' | 'video' | 'youtube';
  url: string;
}

export interface LandingPageSection {
  id: string;
  type: 'hero' | 'features' | 'testimonials' | 'courses' | 'cta' | 'stats' | 'custom' | 'ad';
  isVisible: boolean;
  order: number;
  title?: string;
  subtitle?: string;
  description?: string;
  layout?: LayoutStyle;
  buttons?: LandingPageButton[];
  media?: LandingMedia[];
  animationStyle?: AnimationStyle;
}
