export const WHATSAPP_LINK = "https://chat.whatsapp.com/JuFIg2HmA5wIQpO7JSiLVh?mode=gi_t";
export const TELEGRAM_LINK = "https://t.me/+wFE4_muFGY0wNjA1";
export const LOGO_URL = "https://lh3.googleusercontent.com/d/1ba1oadOo52UdiMEVT4SZez0npJafddhW"; 
export const QR_CODE_URL = "https://lh3.googleusercontent.com/d/16thl57ioIZGz7duLz6PKnIC1nJWTZ3C7";

export const ADMIN_PASSWORD = "admin123";

export const STORAGE_KEYS = {
  COURSES: "courses",
  TESTIMONIALS: "testimonials",
  ENQUIRIES: "enquiries",
  LIVE_SESSION: "liveSession",
  LANDING_SECTIONS: "landingSections",
  ADS: "ads",
  ABOUT_SECTIONS: "aboutSections",
  JOB_OPENINGS: "jobOpenings"
};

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

export const SEED_COURSES = [
  {
    id: "1",
    title: "Forex Basics for Beginners",
    level: "Beginner",
    duration: "4 weeks",
    price: "Free",
    description: "Learn currency pairs, pips, lots, and your first trading strategy.",
    lessons: [
      { id: "l1", title: "Introduction to Forex", videoUrl: "https://www.youtube.com/embed/f_Y6i0c0_0E", content: "Forex is the global marketplace for exchanging national currencies. In this lesson, we cover the core concept of currency pairs." },
      { id: "l2", title: "Understanding Pips & Lots", videoUrl: "https://www.youtube.com/embed/8eW9J8_fE7E", content: "Learn how to calculate profit and loss using pips. Discover the difference between Micro, Mini, and Standard lots." }
    ]
  },
  {
    id: "2",
    title: "Technical Analysis Masterclass",
    level: "Intermediate",
    duration: "6 weeks",
    price: "₹999",
    description: "Candlesticks, chart patterns, indicators — everything you need to read a chart like a pro.",
    lessons: [
      { id: "l3", title: "Candlestick Patterns 101", videoUrl: "", content: "Candlesticks represent price action over a specific timeframe. We focus on Dojis, Hammers, and Engulfing patterns." }
    ]
  },
  {
    id: "3",
    title: "Advanced Price Action Trading",
    level: "Advanced",
    duration: "8 weeks",
    price: "₹1999",
    description: "Master price action, smart money concepts, and trade with institutional-level precision.",
    lessons: [
      { id: "l4", title: "Institutional Liquidity", videoUrl: "", content: "Understanding where the 'Big Money' enters the market. Identify trapped traders and buy/sell side liquidity." }
    ]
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
      { id: "b1", label: "Explore Courses", link: "/courses", variant: "primary" },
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
      id: "courses-sec",
      type: "courses",
      isVisible: true,
      order: 2,
      title: "Our Specialized Courses",
      subtitle: "Tailored for Every Level"
  },
  {
    id: "features",
    type: "features",
    isVisible: true,
    order: 3,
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
