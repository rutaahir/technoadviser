export interface TechnoGuideCaptionCue {
  at: number;
  text: string;
}

export interface TechnoGuideTechGroup {
  group: string;
  items: { name: string; icon: string }[];
}

export interface TechnoGuideConfig {
  enabled: boolean;
  characterName: string;
  muteStorageKey: string;
  videoSrc: string;
  durationSeconds: number;
  pointAtSeconds: number;
  captions: TechnoGuideCaptionCue[];
  timings: {
    loadDelayMs: number;
    hardFallbackMs: number;
    enterSec: number;
    exitSec: number;
  };
  contact: {
    companyName: string;
    phoneDisplay: string;
    phoneRaw: string;
    whatsappNumber: string;
    whatsappPrefill: string;
    email: string;
    workingHours: string;
    address: string;
    mapsEmbedUrl: string;
    directionsUrl: string;
    quoteHref: string;
  };
  technologies: TechnoGuideTechGroup[];
  socials: { label: string; href: string }[];
}

export const TECHNO_GUIDE_CONFIG: TechnoGuideConfig = {
  enabled: true,
  characterName: "Techno",
  muteStorageKey: "ta_techno_guide_muted",
  videoSrc: "/mascot/technoadviser-welcome.mp4",
  durationSeconds: 10,
  pointAtSeconds: 5.2,
  captions: [
    { at: 0.0, text: "Welcome to TechnoAdviser!" },
    { at: 2.4, text: "I'm Techno, your digital guide." },
    { at: 5.0, text: "Tap the button here to see our contact details!" },
  ],
  timings: {
    loadDelayMs: 1500,
    hardFallbackMs: 4000,
    enterSec: 0.7,
    exitSec: 0.6,
  },
  contact: {
    companyName: "TechnoAdviser Technologies Pvt. Ltd.",
    phoneDisplay: "+91 84 9091 1781",
    phoneRaw: "+918490911781",
    whatsappNumber: "918490911781",
    whatsappPrefill: "Hi TechnoAdviser! I'd like to discuss a project and get a free quote.",
    email: "Enquiry@technoadviser.com",
    workingHours: "Mon – Sat · 10:00 AM – 7:00 PM IST",
    address: "Ahmedabad, Gujarat, India",
    mapsEmbedUrl:
      "https://www.google.com/maps?q=Ahmedabad,Gujarat,India&output=embed",
    directionsUrl: "https://maps.google.com/?q=Ahmedabad,Gujarat,India",
    quoteHref: "/contact-us",
  },
  technologies: [
    {
      group: "Web",
      items: [
        { name: "React", icon: "code" },
        { name: "Next.js", icon: "globe" },
        { name: "TypeScript", icon: "code" },
        { name: "Django", icon: "layers" },
        { name: "Laravel", icon: "layers" },
      ],
    },
    {
      group: "Mobile",
      items: [
        { name: "Flutter", icon: "smartphone" },
        { name: "React Native", icon: "smartphone" },
        { name: "Android", icon: "smartphone" },
        { name: "iOS", icon: "smartphone" },
      ],
    },
    {
      group: "CMS & E-Commerce",
      items: [
        { name: "Shopify", icon: "shopping-bag" },
        { name: "WordPress", icon: "globe" },
        { name: "WooCommerce", icon: "shopping-cart" },
        { name: "Magento", icon: "shopping-bag" },
      ],
    },
    {
      group: "Cloud & Data",
      items: [
        { name: "AWS", icon: "cloud" },
        { name: "Docker", icon: "cloud" },
        { name: "MySQL", icon: "layers" },
        { name: "PostgreSQL", icon: "layers" },
      ],
    },
    {
      group: "Design & Marketing",
      items: [
        { name: "Figma", icon: "sparkles" },
        { name: "SEO", icon: "bar-chart" },
        { name: "Google Ads", icon: "bar-chart" },
      ],
    },
  ],
  socials: [
    { label: "LinkedIn", href: "https://www.linkedin.com/company/technoadviser" },
    { label: "Twitter / X", href: "https://twitter.com/TechnoAdviser" },
  ],
};
