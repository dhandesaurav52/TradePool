export const WHATSAPP_LINK = "https://wa.me/7219789870";
export const TELEGRAM_LINK = "https://t.me/+wFE4_muFGY0wNjA1";
export const LOGO_URL = "https://lh3.googleusercontent.com/d/1ba1oadOo52UdiMEVT4SZez0npJafddhW"; 
export const UPI_PAYMENT_ID = "7219789870@ybl";
export const QR_CODE_URL = "https://drive.google.com/uc?export=view&id=1SGAUwER1Bnv3nLzR-PU-kQbsQxZndVUG";

export const STORAGE_KEYS = {
  TESTIMONIALS: "testimonials",
  ENQUIRIES: "enquiries",
  LIVE_SESSION: "liveSession",
  LANDING_SECTIONS: "landingSections",
  ADS: "ads",
  ABOUT_SECTIONS: "aboutSections",
  JOB_OPENINGS: "jobOpenings",
  COURSES: "courses",
  ENROLLMENTS: "enrollments",
  BROADCAST_MESSAGES: "broadcast_messages",
  BROKER_REFERRALS: "broker_referrals"
};

export const SEED_COURSES = [
  {
    id: "c1",
    title: "Forex Foundations: From Zero to One",
    shortDescription: "Master the basics of Forex trading, including terminology, platform setup, and basic market analysis.",
    fullDescription: "This comprehensive course is designed for absolute beginners. We cover everything from the history of forex to placing your first trade. You will learn about pips, leverage, account types, and how to use MetaTrader 5.",
    thumbnail: "https://images.unsplash.com/photo-1611974717482-982c7a6944b2?q=80&w=2670&auto=format&fit=crop",
    price: "4,999",
    level: "BEGINNER",
    totalLessons: 12,
    duration: "10h 30m",
    instructor: "Master Trader Alpha",
    published: true,
    lessons: []
  },
  {
    id: "c2",
    title: "Institutional Price Action Mastery",
    shortDescription: "Learn to read the charts like the big banks. Master supply and demand, liquidity, and order flows.",
    fullDescription: "Step away from retail indicators and learn how the market truly moves. This course dives deep into institutional footprints, market structure, and high-probability entry models used by professional desk traders.",
    thumbnail: "https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?q=80&w=2670&auto=format&fit=crop",
    price: "12,499",
    level: "INTERMEDIATE",
    totalLessons: 24,
    duration: "25h 00m",
    instructor: "Elite Desk Alpha",
    published: true,
    lessons: []
  },
  {
    id: "c3",
    title: "Professional Risk Management & Psychology",
    shortDescription: "The difference between blowing an account and building a career. Master the mental game.",
    fullDescription: "Trading is 90% psychology. This professional-grade course focuses on risk-of-ruin models, position sizing architectures, and the psychological frameworks required to execute a plan with clinical discipline.",
    thumbnail: "https://images.unsplash.com/photo-1552664730-d307ca884978?q=80&w=2670&auto=format&fit=crop",
    price: "19,999",
    level: "PROFESSIONAL",
    totalLessons: 18,
    duration: "15h 45m",
    instructor: "Psychology Lead Alpha",
    published: true,
    lessons: []
  }
];

export const SEED_JOB_OPENINGS = [
  { id: "jo1", title: "Trading Mentor", department: "Education", type: "Freelance / Remote", description: "Looking for an experienced technical trader to mentor students.", status: 'open', postedAt: new Date().toISOString() },
  { id: "jo2", title: "Market Research Analyst", department: "Alpha Team", type: "Full-Time / Remote", description: "Analyze global markets and produce daily reports.", status: 'open', postedAt: new Date().toISOString() },
  { id: "jo3", title: "Growth Marketing Lead", department: "Growth", type: "Full-Time / Hybrid", description: "Scale our community and reach new traders.", status: 'open', postedAt: new Date().toISOString() },
  { id: "jo4", title: "Customer Success Hero", department: "Support", type: "Full-Time / Remote", description: "Help students navigate the platform and their journey.", status: 'open', postedAt: new Date().toISOString() }
];

export const SEED_ABOUT_SECTIONS = [
  {
    id: "about-hero",
    type: "hero",
    isVisible: true,
    order: 0,
    title: "About Tradepool Academy",
    description: "Building the next generation of professional, disciplined, and logical traders.",
    layout: "centered"
  },
  {
    id: "mission-phil",
    type: "features",
    isVisible: true,
    order: 1,
    title: "Our Mission & Philosophy",
    description: "To democratize trading education by providing high-quality, transparent, and actionable knowledge without the hype.",
    media: [
      { id: "m1", type: "image", url: "https://images.unsplash.com/photo-1552664730-d307ca884978?q=80&w=2670&auto=format&fit=crop" }
    ]
  },
  {
    id: "about-stats",
    type: "stats",
    isVisible: true,
    order: 2,
    description: "2000+ Students | 10+ Expert Mentors | 45% Win-Rate (1:2 RR)"
  },
  {
    id: "team",
    type: "features",
    isVisible: true,
    order: 3,
    title: "The Minds Behind Tradepool",
    subtitle: "Professional traders turned mentors.",
    description: "Meet our elite team of mentors."
  }
];

export const SEED_TESTIMONIALS = [
  {
    id: "1",
    name: "Rahul Sharma",
    rating: 5,
    location: "Mumbai",
    review: "Tradepool Academy changed the way I see charts. The mentors are excellent and explain everything clearly."
  },
  {
    id: "2",
    name: "Priya Nair",
    rating: 5,
    location: "Pune",
    review: "Joined as a complete beginner. Now I can confidently read charts and manage my trades. Thank you!"
  },
  {
    id: "3",
    name: "Amit Desai",
    rating: 4,
    location: "Nagpur",
    review: "Great community. The live sessions are the best part — real trade examples every week."
  }
];

export const SEED_ADS = [
  {
    id: "ad1",
    type: "banner",
    url: "https://images.unsplash.com/photo-1611974717482-982c7a6944b2?q=80&w=2670&auto=format&fit=crop",
    redirectLink: "https://t.me/+wFE4_muFGY0wNjA1",
    placement: "top",
    isVisible: false,
    order: 0
  }
];

export const SEED_LANDING_SECTIONS = [
  {
    id: "hero",
    type: "hero",
    isVisible: true,
    order: 0,
    title: "Master the Art of Trading with Precision",
    subtitle: "India's Premier Forex & Stock Trading Academy",
    description: "Join 2,000+ students mastering the markets through institutional-grade strategies. From basics to advanced price action, we guide your path to profitability.",
    buttons: [
      { id: "b2", label: "Join Today", link: "https://t.me/+wFE4_muFGY0wNjA1", variant: "outline" }
    ],
    media: [
      { id: "m1", type: "image", url: "https://images.unsplash.com/photo-1611974717482-982c7a6944b2?q=80&w=2670&auto=format&fit=crop" },
      { id: "m2", type: "image", url: "https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?q=80&w=2670&auto=format&fit=crop" }
    ],
    animationStyle: "fade"
  },
  {
    id: "stats",
    type: "stats",
    isVisible: true,
    order: 1,
    description: "2000+ Students | 10+ Expert Mentors | 45% Win-Rate (1:2 RR)"
  },
  {
    id: "features",
    type: "features",
    isVisible: true,
    order: 2, // Re-ordered
    title: "Why Choose Tradepool Academy?",
    subtitle: "The Edge You Need",
    description: "Detailed mentorship and live trading support."
  },
  {
    id: "testimonials-sec",
    type: "testimonials",
    isVisible: true,
    order: 4,
    title: "Success Stories",
    subtitle: "What Our Students Say"
  },
  {
    id: "cta-sec",
    type: "cta",
    isVisible: true,
    order: 5,
    title: "Start Your Trading Journey Today",
    description: "Join our community of elite traders and master the markets.",
    buttons: [
      { id: "b3", label: "Join Telegram Channel", link: "https://t.me/+wFE4_muFGY0wNjA1", variant: "primary" }
    ]
  }
];

export const SEED_BROKER_REFERRALS = [
  {
    id: "broker-exness",
    brokerName: "Exness",
    logoUrl: "https://images.unsplash.com/photo-1611974714658-75d4f11a83e9?q=80&w=200&auto=format&fit=crop",
    referralLink: "https://exness.com",
    description: "Extremely low spreads, instant automated withdrawals, and trusted by millions of global traders.",
    rating: 5,
    badge: "Low Spreads",
    order: 0,
    isVisible: true
  },
  {
    id: "broker-xm",
    brokerName: "XM Broker",
    logoUrl: "https://images.unsplash.com/photo-1590283603385-17ffb3a7f29f?q=80&w=200&auto=format&fit=crop",
    referralLink: "https://xm.com",
    description: "Excellent execution speeds, $100 trading rewards for new users, and 24/7 technical support.",
    rating: 5,
    badge: "Highly Recommended",
    order: 1,
    isVisible: true
  }
];

