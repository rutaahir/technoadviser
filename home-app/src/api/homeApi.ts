import type {
  BlogPostItem,
  HomePageData,
  JobListingItem,
  PortfolioProject,
  TestimonialItem,
} from "../types/home";

const API_BASE = "";

export async function fetchHomeData(): Promise<HomePageData> {
  const res = await fetch(`${API_BASE}/api/settings/home`, {
    headers: { Accept: "application/json" },
  });
  if (!res.ok) {
    throw new Error(`Failed to fetch home data (${res.status})`);
  }
  return res.json();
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
    throw new Error(data?.message || "Failed to send enquiry");
  }
  return { ok: true, message: data?.message || "Thank you! Our team will contact you shortly." };
}
