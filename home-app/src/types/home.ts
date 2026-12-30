export interface NavChild {
  label: string;
  href: string;
}

export interface NavLinkItem {
  label: string;
  href: string;
  active?: boolean;
  children?: NavChild[];
}

export interface CornerVisual {
  id: string;
  from:
  | "top-left"
  | "top"
  | "top-right"
  | "left"
  | "right"
  | "bottom-left"
  | "bottom"
  | "bottom-right";
  eyebrow: string;
  title: string;
  subtitle: string;
  image: string;
  theme: "blue" | "orange" | "indigo" | "amber";
}

export interface OrbitalIcon {
  id: string;
  label: string;
  icon: string;
  image?: string;
  color: string;
  angle: number;
  href?: string;
}

export interface SolutionItem {
  id: string;
  title: string;
  description: string;
  href: string;
  icon: string;
  image?: string;
  accent: string;
  sticker: string;
}

export interface CustomerLogo {
  name: string;
  logo: string;
}

export interface TechnoGuideCaption {
  start: number;
  end: number;
  text: string;
}

export interface TechnoGuideQuickLink {
  label: string;
  href: string;
  desc: string;
}

export interface TechnoGuideFaq {
  q: string;
  a: string;
}

export interface TestimonialItem {
  id: number;
  name: string;
  company?: string | null;
  text: string;
  image_url: string;
  rating: number;
  sort_order?: number;
  created_at?: string;
}

export interface TestimonialVideoItem {
  id: string;
  clientName: string;
  role: string;
  poster: string;
  videoUrl?: string;
  duration: string;
  quote: string;
}

export interface TestimonialsSectionConfig {
  badge: string;
  headlineBefore: string;
  headlineAccent: string;
  headlineAfter: string;
  subtext: string;
  stats: { icon: string; value: string; label: string }[];
  videos: TestimonialVideoItem[];
}

export interface AboutTimelineItem {
  year: string;
  title: string;
  desc: string;
  icon: string;
}

export interface AboutPillarItem {
  title: string;
  accentWord: string;
  desc: string;
  image: string;
  href: string;
}

export interface AboutValueItem {
  title: string;
  desc: string;
  image: string;
}

export interface AboutSectionConfig {
  badge: string;
  headlineBefore: string;
  headlineAccent: string;
  subtext: string;
  buildingImage: string;
  storyTitleBefore: string;
  storyTitleAccent: string;
  storyParagraphs: string[];
  ctaLabel: string;
  ctaHref: string;
  timeline: AboutTimelineItem[];
  mission: AboutPillarItem;
  vision: AboutPillarItem;
  valuesTitleBefore: string;
  valuesTitleAccent: string;
  values: AboutValueItem[];
}

export interface CompanyQuickFact {
  icon: string;
  value: string;
  label: string;
}

export interface CompanyAchievement {
  icon: string;
  value: string;
  label: string;
}

export interface CompanyLeader {
  name: string;
  role: string;
  bio: string;
  image: string;
}

export interface CompanySectionConfig {
  breadcrumb: string;
  title: string;
  subtitleBefore: string;
  subtitleAccent: string;
  subtitleAfter: string;
  metaLine: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
  buildingImage: string;
  quickIntroTitleBefore: string;
  quickIntroTitleAccent: string;
  quickIntroTitleAfter: string;
  quickFacts: CompanyQuickFact[];
  achievementsLabel: string;
  trophyImage: string;
  achievements: CompanyAchievement[];
  leadersTitleBefore: string;
  leadersTitleAccent: string;
  leaders: CompanyLeader[];
}

export interface HomePageData {
  brand: {
    name: string;
    wordmark: string;
    logo: string;
    roundLogo: string;
    phone: string;
    phoneHref: string;
    email: string;
    address: string;
  };
  navbar: {
    links: NavLinkItem[];
    ctaLabel: string;
    ctaHref: string;
  };
  hero: {
    badge: string;
    whatWeDoLabel?: string;
    headlineLines: string[];
    highlightLineIndex: number;
    inlineCodePill: string;
    checklist: string[];
    description: string;
    primaryCta: { label: string; href: string };
    secondaryCta: { label: string; href: string };
    miniStats: { value: string; label: string }[];
    orbitalIcons: OrbitalIcon[];
    cornerVisuals: CornerVisual[];
  };
  serviceMarquee: { label: string; icon: string; tone: string }[];
  stats: { value: number; suffix: string; label: string }[];
  statsQuote: string;
  solutions: {
    scriptEyebrow: string;
    headlineBefore: string;
    headlineAfter: string;
    headlineAccent: string;
    inlineImage: string;
    subtext: string;
    items: SolutionItem[];
  };
  portfolioSection: {
    scriptEyebrow: string;
    headlineBefore: string;
    headlineAccent: string;
    subtext: string;
    filters: string[];
  };
  customers: {
    badge: string;
    badgeAccent: string;
    subtext: string;
    row1: CustomerLogo[];
    row2: CustomerLogo[];
  };
  testimonialsSection?: TestimonialsSectionConfig;
  aboutSection?: AboutSectionConfig;
  companySection?: CompanySectionConfig;
  ctaBand: {
    badge: string;
    headline: string;
    primaryCta: { label: string; href: string };
    phoneLabel: string;
    phoneHref: string;
    backgroundImage: string;
  };
  technoGuide: {
    enabled: boolean;
    videoUrl: string;
    pointAtSeconds: number;
    title: string;
    subtitle: string;
    captions: TechnoGuideCaption[];
    quickLinks: TechnoGuideQuickLink[];
    faqs: TechnoGuideFaq[];
  };
  footer: {
    tagline: string;
    columns: {
      title: string;
      links: { label: string; href: string }[];
    }[];
    copyright: string;
  };
}

export interface PortfolioProject {
  id: number;
  title: string;
  project_type?: "website" | "mobile_app" | string;
  slug?: string;
  category?: string | null;
  description_title?: string | null;
  description?: string | null;
  message_title?: string | null;
  message?: string | null;
  tags?: string | null;
  tech_stack?: string | null;
  thumbnail_url?: string | null;
  gallery_images?: string | string[] | null;
  project_url?: string | null;
  client_name?: string | null;
  country?: string | null;
  country_flag?: string | null;
  project_date?: string | null;
  features?: string | null;
  status?: string;
}

export interface JobListingItem {
  id: number;
  title: string;
  department?: string | null;
  location?: string | null;
  employment_type?: string | null;
  experience?: string | null;
  description?: string | null;
  status?: string;
}

export interface BlogPostItem {
  id: number;
  title: string;
  slug: string;
  excerpt?: string | null;
  content?: string | null;
  cover_image_url?: string | null;
  featured_image_url?: string | null;
  banner_image_url?: string | null;
  gallery_images?: string[] | null;
  category_name?: string | null;
  published_at?: string | null;
  created_at?: string | null;
}
