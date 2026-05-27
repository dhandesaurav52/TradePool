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

export type CourseLevel = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED' | 'PROFESSIONAL';

export interface Lesson {
  id: string;
  title: string;
  description: string;
  type: 'VIDEO' | 'TEXT' | 'IMAGE';
  videoUrl?: string;
  content?: string;
  duration?: string;
  order: number;
  additionalImages?: string[];
}

export interface Course {
  id: string;
  title: string;
  shortDescription: string;
  fullDescription: string;
  thumbnail: string;
  price: string;
  level: CourseLevel;
  totalLessons: number;
  duration: string;
  instructor: string;
  lessons: Lesson[];
  isVisible: boolean;
  isFree?: boolean;
  lessonCount?: number;
  updatedDate?: string;
  order?: number;
}

export interface Enrollment {
  id: string;
  userId: string;
  courseId: string;
  enrolledAt: string;
}

export type AnimationStyle = 'slider' | 'fade' | 'auto-scroll' | 'manual';
export type LayoutStyle = 'centered' | 'side-by-side' | 'split-reversed' | 'fullscreen-bg';
export type FontFamily = 'sans' | 'display' | 'mono' | 'body';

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
  title?: string;
}

export interface LandingPageSection {
  id: string;
  type: 'hero' | 'features' | 'testimonials' | 'cta' | 'stats' | 'custom' | 'ad';
  isVisible: boolean;
  order: number;
  title?: string;
  subtitle?: string;
  description?: string;
  layout?: LayoutStyle;
  accentColor?: string;
  fontFamily?: FontFamily;
  buttons?: LandingPageButton[];
  media?: LandingMedia[];
  animationStyle?: AnimationStyle;
}

export interface SignalData {
  pair: string;
  action: 'BUY' | 'SELL';
  entry: string;
  sl: string;
  tp: string;
  risk: string;
  note?: string;
  status?: 'PENDING' | 'WIN' | 'LOSS';
  confidence?: string;
  riskReward?: string;
}

export interface BroadcastMessage {
  id: string;
  type: 'signal' | 'alert' | 'image' | 'tip';
  title: string;
  message: string;
  createdAt: any; // Firestore Timestamp
  createdBy: string;
  imageUrl?: string;
  pinned?: boolean;
  isPremium?: boolean;
  hashtags?: string;
  signalData?: SignalData;
  timeframe?: 'daily' | 'weekly' | 'monthly';
}

export interface BrokerReferral {
  id: string;
  brokerName: string;
  logoUrl?: string; // Optional custom logo or preset
  referralLink: string;
  description: string;
  rating?: number; // 1 to 5 star rating
  badge?: string; // e.g. "Low Spread", "Ecn Account", "Best Partner"
  order: number;
  isVisible: boolean;
  createdAt?: any;
}


