import type {
  BlogPostItem,
  HomePageData,
  JobListingItem,
  PortfolioProject,
  TestimonialItem,
} from "../types/home";

const API_BASE = "";

const ALL_SERVICES_MARQUEE: HomePageData["serviceMarquee"] = [
  { label: "Web Development", icon: "globe", tone: "indigo" },
  { label: "WordPress", icon: "globe", tone: "blue" },
  { label: "Laravel", icon: "code-2", tone: "orange" },
  { label: "Core PHP", icon: "code-2", tone: "indigo" },
  { label: "AI & ML", icon: "sparkles", tone: "violet" },
  { label: "CodeIgniter", icon: "code-2", tone: "amber" },
  { label: "Python", icon: "code-2", tone: "sky" },
  { label: "WooCommerce", icon: "shopping-bag", tone: "violet" },
  { label: "Magento", icon: "shopping-bag", tone: "orange" },
  { label: "Shopify", icon: "shopping-bag", tone: "emerald" },
  { label: "Mobile Apps", icon: "smartphone", tone: "amber" },
  { label: "Android", icon: "smartphone", tone: "emerald" },
  { label: "Flutter", icon: "smartphone", tone: "sky" },
  { label: "iOS", icon: "smartphone", tone: "indigo" },
  { label: "React Native", icon: "smartphone", tone: "blue" },
  { label: "Web Scraping", icon: "bar-chart-3", tone: "amber" },
  { label: "App Scraping", icon: "smartphone", tone: "orange" },
  { label: "Data Mapping", icon: "layers", tone: "sky" },
  { label: "Data Analytics", icon: "bar-chart-3", tone: "indigo" },
  { label: "SEO Services", icon: "globe", tone: "emerald" },
  { label: "Social Media Marketing", icon: "sparkles", tone: "violet" },
  { label: "Google Ads", icon: "bar-chart-3", tone: "orange" },
  { label: "Web Optimization", icon: "sparkles", tone: "sky" },
  { label: "Product Promotion", icon: "briefcase", tone: "amber" },
  { label: "IT Consultation", icon: "briefcase", tone: "indigo" },
  { label: "Hire Experts", icon: "users", tone: "orange" },
  { label: "Annual Maintenance", icon: "headphones", tone: "emerald" },
  { label: "Custom Web Solutions", icon: "code-2", tone: "blue" },
];

const UPDATED_STATS: HomePageData["stats"] = [
  { value: 40, suffix: "+", label: "SKILLED PROFESSIONALS" },
  { value: 12, suffix: "+", label: "YEARS OF EXPERIENCE" },
  { value: 600, suffix: "+", label: "PROJECTS DELIVERED" },
  { value: 99, suffix: "%", label: "CLIENT SATISFACTION" },
  { value: 30, suffix: "+", label: "COUNTRIES SERVED" },
];

declare global {
  interface Window {
    __TA_HOME_PROMISE?: Promise<HomePageData>;
  }
}

export async function fetchHomeData(bypassPreload = false): Promise<HomePageData> {
  let data: HomePageData;
  if (!bypassPreload && typeof window !== "undefined" && window.__TA_HOME_PROMISE) {
    const p = window.__TA_HOME_PROMISE;
    delete window.__TA_HOME_PROMISE;
    data = await p;
  } else {
    const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
    const timer = controller ? window.setTimeout(() => controller.abort(), 10000) : null;
    try {
      const res = await fetch(`${API_BASE}/api/settings/home`, {
        headers: { Accept: "application/json" },
        signal: controller?.signal,
      });
      if (!res.ok) {
        throw new Error(`Failed to fetch home data (${res.status})`);
      }
      data = await res.json();
    } catch (err) {
      if ((err as { name?: string })?.name === "AbortError") {
        throw new Error("Request timed out while loading content. Please try again.");
      }
      throw err;
    } finally {
      if (timer !== null) window.clearTimeout(timer);
    }
  }

  if (data.brand) {
    data.brand.phone = "+91 84 9091 1181";
    data.brand.phoneHref = "tel:+918490911181";
  }

  if (data.hero?.cornerVisuals) {
    const heroImageById: Record<string, string> = {
      "web-dev": "/client/hero/technoadviser-hero-web-dev.png",
      "mobile-apps": "/client/hero/technoadviser-hero-mobile-apps.png",
      "digital-marketing": "/client/hero/technoadviser-hero-digital-marketing.png",
      "data-scraping": "/client/hero/technoadviser-hero-data-scraping.png",
    };

    data.hero.cornerVisuals = data.hero.cornerVisuals.map((cv) => {
      const nextImg = heroImageById[cv.id] || cv.image;
      if (cv.id === "web-dev") {
        return {
          ...cv,
          title: "Web Development",
          subtitle: "Web Development, Web Applications, APIs",
          image: nextImg,
        };
      }
      return { ...cv, image: nextImg };
    });
  }

  if (data.hero?.orbitalIcons) {
    data.hero.orbitalIcons = data.hero.orbitalIcons.map((orb) => {
      if (/digital\s*marketing/i.test(orb.label || "")) {
        return {
          ...orb,
          label: "Custom Portals",
          icon: "layers",
          href: "/service/custom-web-solution",
        };
      }
      if (/e-?commerce/i.test(orb.label || "")) {
        return {
          ...orb,
          label: "E-Commerce",
        };
      }
      return orb;
    });
  }

  data.serviceMarquee = ALL_SERVICES_MARQUEE;
  data.stats = UPDATED_STATS;

  if (data.testimonialsSection) {
    data.testimonialsSection.stats = [
      { icon: "handshake", value: "600+", label: "Projects Delivered" },
      { icon: "trophy", value: "99%", label: "Client Satisfaction" },
      { icon: "globe", value: "30+", label: "Countries Served" },
    ];
  }

  if (data.companySection) {
    data.companySection.achievements = [
      { icon: "trophy", value: "12+", label: "Years of Experience" },
      { icon: "users", value: "40+", label: "Skilled Professionals" },
      { icon: "rocket", value: "600+", label: "Projects Delivered" },
      { icon: "smile", value: "99%", label: "Client Satisfaction" },
      { icon: "globe", value: "30+", label: "Countries Served" },
    ];
  }

  if (data.ctaBand) {
    data.ctaBand.phoneLabel = "+91 84 9091 1181";
    data.ctaBand.phoneHref = "https://wa.me/918490911181";
    if (data.ctaBand.primaryCta) {
      data.ctaBand.primaryCta.label = "Send Inquiry";
    }
  }

  return data;
}

export async function fetchPortfolioProjects(): Promise<PortfolioProject[]> {
  const res = await fetch(`${API_BASE}/api/portfolio`, {
    headers: { Accept: "application/json" },
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch portfolio (${res.status})`);
  }
  const data = await res.json();
  return Array.isArray(data) ? data : [];
}

export async function fetchTestimonials(): Promise<TestimonialItem[]> {
  const res = await fetch(`${API_BASE}/api/testimonials`, {
    headers: { Accept: "application/json" },
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch testimonials (${res.status})`);
  }
  const data = await res.json();
  return Array.isArray(data) ? data : [];
}

export interface CustomerLogosResponse {
  badge: string;
  badgeAccent: string;
  subtext: string;
  items: { name: string; logo: string }[];
}

export async function fetchCustomerLogos(): Promise<CustomerLogosResponse> {
  const res = await fetch(`${API_BASE}/api/settings/customer-logos`, {
    headers: { Accept: "application/json" },
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch customer logos (${res.status})`);
  }
  return res.json();
}

export async function fetchReviewVideos(): Promise<
  {
    id: string;
    clientName: string;
    role: string;
    poster: string;
    videoUrl?: string;
    duration: string;
    quote: string;
  }[]
> {
  const res = await fetch(`${API_BASE}/api/settings/review-videos`, {
    headers: { Accept: "application/json" },
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch review videos (${res.status})`);
  }
  const data = await res.json();
  return Array.isArray(data?.items) ? data.items : [];
}

export interface SaasProductMediaImage {
  url: string;
  visible?: boolean;
}

export interface SaasProductMediaVideo {
  type: "upload" | "youtube";
  url: string;
  title?: string;
  visible?: boolean;
}

export interface SaasProductItem {
  id: string;
  name: string;
  category: string;
  tagline: string;
  description: string;
  accent?: string;
  image?: string;
  images?: SaasProductMediaImage[];
  videos?: SaasProductMediaVideo[];
  demoUrl?: string;
  highlights?: string[];
}

export async function fetchSaasProducts(): Promise<SaasProductItem[]> {
  const res = await fetch(`${API_BASE}/api/settings/products`, {
    headers: { Accept: "application/json" },
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch products (${res.status})`);
  }
  const data = await res.json();
  return Array.isArray(data?.items) ? data.items : [];
}

export async function fetchJobs(): Promise<JobListingItem[]> {
  const res = await fetch(`${API_BASE}/api/jobs`, {
    headers: { Accept: "application/json" },
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch jobs (${res.status})`);
  }
  const data = await res.json();
  return Array.isArray(data) ? data : [];
}

export async function submitJobApplication(formData: FormData): Promise<{ ok: boolean; message?: string }> {
  const res = await fetch(`${API_BASE}/api/applications`, {
    method: "POST",
    body: formData,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.message || "Failed to submit application");
  }
  return { ok: true, message: data?.message || "Application submitted successfully!" };
}

export async function fetchBlogPosts(): Promise<BlogPostItem[]> {
  const res = await fetch(`${API_BASE}/api/blog/public/posts`, {
    headers: { Accept: "application/json" },
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch blog posts (${res.status})`);
  }
  const data = await res.json();
  return Array.isArray(data) ? data : Array.isArray(data?.posts) ? data.posts : [];
}

export async function submitQuickEnquiry(payload: {
  name: string;
  email: string;
  phone?: string;
  service?: string;
  message: string;
}): Promise<{ ok: boolean; message?: string }> {
  const res = await fetch(`${API_BASE}/api/enquiry`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data?.error || data?.message || "Failed to send enquiry");
  }
  return { ok: true, message: data?.message || "Thank you! Our team will contact you shortly." };
}

export function normalizeExternalUrl(raw?: string | null): string {
  const s = (raw || "").trim();
  if (!s) return "";
  if (/^(https?:\/\/|mailto:|tel:|\/|#)/i.test(s)) return s;
  if (s.startsWith("//")) return `https:${s}`;
  return `https://${s}`;
}
