import React, { Suspense, lazy, useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import {
  ArrowRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Rocket,
  Send,
} from "lucide-react";

import {
  fetchCustomerLogos,
  fetchHomeData,
  fetchPortfolioProjects,
  fetchReviewVideos,
  fetchTestimonials,
} from "./api/homeApi";
import type {
  HomePageData,
  PortfolioProject,
  TestimonialItem,
  TestimonialVideoItem,
} from "./types/home";
import { IconGlyph } from "./components/IconGlyph";
import { CustomerShowcase } from "./components/CustomerShowcase";
import { TestimonialsSection } from "./components/TestimonialsSection";
import { ClassicNavbar } from "./components/ClassicNavbar";
import { ClassicFooter } from "./components/ClassicFooter";
import { HomeProductsShowcase } from "./components/HomeProductsShowcase";
import { StatsMarqueeSection } from "./components/StatsMarqueeSection";
import { ImageWithFallback } from "./components/ImageWithFallback";
import type { DataScrapingSlug } from "./data/dataScrapingPages";
import type { WebTechSlug } from "./data/webTechPages";
import { MobileAppsSection } from "./components/MobileAppsSection";
import { SolutionLineArt } from "./components/SolutionLineArt";
import { TECHNO_GUIDE_CONFIG } from "./config/techno-guide.config";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function lazyWithRetry<T extends React.ComponentType<any> = React.ComponentType<any>>(
  importer: () => Promise<Record<string, unknown>>,
  exportName: string
) {
  return lazy(async () => {
    try {
      const mod = await importer();
      if (typeof window !== "undefined") {
        try {
          window.sessionStorage.removeItem("ta_chunk_retry");
        } catch {}
      }
      return { default: mod[exportName] as T };
    } catch (err) {
      if (typeof window !== "undefined") {
        try {
          if (!window.sessionStorage.getItem("ta_chunk_retry")) {
            window.sessionStorage.setItem("ta_chunk_retry", "1");
            window.location.reload();
            return new Promise<{ default: T }>(() => {});
          }
        } catch {}
      }
      throw err;
    }
  });
}

const CustomerLogosAdmin = lazyWithRetry(() => import("./components/CustomerLogosAdmin"), "CustomerLogosAdmin");
const AboutSection = lazyWithRetry(() => import("./components/AboutSection"), "AboutSection");
const CompanySection = lazyWithRetry(() => import("./components/CompanySection"), "CompanySection");
const OurClientsSection = lazyWithRetry(() => import("./components/OurClientsSection"), "OurClientsSection");
const WorkPortfolioSection = lazyWithRetry(() => import("./components/WorkPortfolioSection"), "WorkPortfolioSection");
const ClientReviewsSection = lazyWithRetry(() => import("./components/ClientReviewsSection"), "ClientReviewsSection");
const InquiryModal = lazyWithRetry(() => import("./components/InquiryModal"), "InquiryModal");
const ServicesSection = lazyWithRetry(() => import("./components/ServicesSection"), "ServicesSection");
const SolutionsSection = lazyWithRetry(() => import("./components/SolutionsSection"), "SolutionsSection");
const ProductsSection = lazyWithRetry(() => import("./components/ProductsSection"), "ProductsSection");
const ProductDetailSection = lazyWithRetry(() => import("./components/ProductDetailSection"), "ProductDetailSection");
const ContactSection = lazyWithRetry(() => import("./components/ContactSection"), "ContactSection");
const CareerSection = lazyWithRetry(() => import("./components/CareerSection"), "CareerSection");
const CareerApplySection = lazyWithRetry(() => import("./components/CareerApplySection"), "CareerApplySection");
const BlogSection = lazyWithRetry(() => import("./components/BlogSection"), "BlogSection");
const ErpSolutionSection = lazyWithRetry(() => import("./components/ErpSolutionSection"), "ErpSolutionSection");
const FlutterServiceSection = lazyWithRetry(() => import("./components/FlutterServiceSection"), "FlutterServiceSection");
const DataServiceDetailSection = lazyWithRetry(() => import("./components/DataServiceDetailSection"), "DataServiceDetailSection");
const WebTechServiceSection = lazyWithRetry(() => import("./components/WebTechServiceSection"), "WebTechServiceSection");
const ServiceSolutionDetailSection = lazyWithRetry(() => import("./components/ServiceSolutionDetailSection"), "ServiceSolutionDetailSection");
const WorkDetailSection = lazyWithRetry(() => import("./components/WorkDetailSection"), "WorkDetailSection");
const MobileAppDetailSection = lazyWithRetry(() => import("./components/MobileAppDetailSection"), "MobileAppDetailSection");
const BlogDetailSection = lazyWithRetry(() => import("./components/BlogDetailSection"), "BlogDetailSection");
const LegalInfoSection = lazyWithRetry(() => import("./components/LegalInfoSection"), "LegalInfoSection");
const TeamGallerySection = lazyWithRetry(() => import("./components/TeamGallerySection"), "TeamGallerySection");
const CompanyProfileSection = lazyWithRetry(() => import("./components/CompanyProfileSection"), "CompanyProfileSection");

function RouteLoadingFallback() {
  return (
    <div
      style={{
        minHeight: "65vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "#FFF9F4",
      }}
      aria-label="Loading page"
    >
      <div
        style={{
          width: 34,
          height: 34,
          borderRadius: "999px",
          border: "3px solid rgba(242,106,27,0.2)",
          borderTopColor: "#F26A1B",
          animation: "spin 0.7s linear infinite",
        }}
      />
    </div>
  );
}
const TechnoGuide = lazy(() => import("./components/TechnoGuide"));
import { initSmoothScroll } from "./motion/smoothScroll";
import { initDesktopCursor } from "./motion/cursor";
import { initTextFillAnimations } from "./motion/textFill";
import { initGlobalRevealsAndPhysics } from "./motion/reveal";
import { initHeroChoreography, startHeroAmbientOrbit } from "./motion/hero";
import {
  HeroIntroOverlay,
  initHeroMouseParallax,
  runHero3DIntro,
} from "./components/HeroIntroOverlay";
import { initSectionChoreography } from "./motion/sections";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const SOLUTION_TINTS: Record<string, string> = {
  blue: "linear-gradient(135deg, #ffffff 35%, #eef4ff 100%)",
  emerald: "linear-gradient(135deg, #ffffff 35%, #ecfdf5 100%)",
  violet: "linear-gradient(135deg, #ffffff 35%, #f5f3ff 100%)",
  amber: "linear-gradient(135deg, #ffffff 35%, #fffbeb 100%)",
  indigo: "linear-gradient(135deg, #ffffff 35%, #eef2ff 100%)",
  rose: "linear-gradient(135deg, #ffffff 35%, #fff1f2 100%)",
  teal: "linear-gradient(135deg, #ffffff 35%, #f0fdfa 100%)",
  cyan: "linear-gradient(135deg, #ffffff 35%, #ecfeff 100%)",
  sky: "linear-gradient(135deg, #ffffff 35%, #f0f9ff 100%)",
  purple: "linear-gradient(135deg, #ffffff 35%, #faf5ff 100%)",
};

const COLLAGE_EDGE_ORDER = [
  "top-left",
  "top",
  "top",
  "top-right",
  "left",
  "left",
  "right",
  "right",
  "bottom-left",
  "bottom",
  "bottom",
  "bottom-right",
] as const;



export function App() {
  const rootRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const cursorDotRef = useRef<HTMLDivElement>(null);
  const cursorRingRef = useRef<HTMLDivElement>(null);
  const cursorLabelRef = useRef<HTMLSpanElement>(null);

  const isAboutPage =
    typeof window !== "undefined" && /^\/about-us\/?$/i.test(window.location.pathname);
  const isCompanyPage =
    typeof window !== "undefined" && /^\/company\/?$/i.test(window.location.pathname);
  const isClientsPage =
    typeof window !== "undefined" && /^\/our-clients\/?$/i.test(window.location.pathname);
  const isWorkPage =
    typeof window !== "undefined" && /^\/work\/?$/i.test(window.location.pathname);
  const isClientReviewsPage =
    typeof window !== "undefined" && /^\/client-reviews\/?$/i.test(window.location.pathname);
  const isServicePage =
    typeof window !== "undefined" && /^\/services?\/?$/i.test(window.location.pathname);
  const isFlutterPreviewPage =
    typeof window !== "undefined" &&
    /^\/preview\/service\/flutter\/?$/i.test(window.location.pathname);
  const isSolutionsPage =
    typeof window !== "undefined" && /^\/solutions\/?$/i.test(window.location.pathname);
  const isProductsPage =
    typeof window !== "undefined" && /^\/products\/?$/i.test(window.location.pathname);
  const productDetailMatch =
    typeof window !== "undefined"
      ? window.location.pathname.match(/^\/products\/([^/]+)\/?$/i)
      : null;
  const solutionDetailMatch =
    typeof window !== "undefined"
      ? window.location.pathname.match(/^\/solutions\/([^/]+)\/?$/i)
      : null;
  const isContactPage =
    typeof window !== "undefined" && /^\/contact-us\/?$/i.test(window.location.pathname);
  const isCareerPage =
    typeof window !== "undefined" && /^\/career\/?$/i.test(window.location.pathname);
  const careerApplyMatch =
    typeof window !== "undefined"
      ? window.location.pathname.match(/^\/career\/apply\/([^/]+)\/?$/i)
      : null;
  const isBlogPage =
    typeof window !== "undefined" && /^\/blog\/?$/i.test(window.location.pathname);

  const pathname = typeof window !== "undefined" ? window.location.pathname : "/";
  const dataScrapingMatch = pathname.match(
    /^\/service\/(web-scraping|app-scraping|data-mapping|data-analytics)\/?$/i
  );
  const webTechMatch = pathname.match(
    /^\/service\/(react-js-development|node-js-development)\/?$/i
  );
  const serviceDetailMatch = pathname.match(
    /^\/service\/(digital-marketing|seo-service|seo-packages|social-media-marketing|smm-packages|google-ads|web-optimization|product-promotional|seo-digital-marketing|web-development|wordpress-development|laravel-development|core-php|aiml-development|ai-ml-development|codeigniter-development|python-development|woocommerce-devlopment|woocommerce-development|magneto-development|magento-development|shopify-development|mobile-application-development|mobile-applications-android|android-development|mobile-applications-flutter-devlopment|flutter-development|mobile-applications-ios|ios-development|mobile-applications-react-native-development|react-native-development|business-consulting|hr-consulting|annual-maintenance|custom-web-solution|dedicated-development-team|creative-logo-design|ui-ux-design)\/?$/i
  );
  const workDetailMatch = pathname.match(/^\/(?:work|portfolio-items)\/([^/]+)\/?$/i);
  const mobileAppDetailMatch = pathname.match(/^\/mobile-apps\/([^/]+)\/?$/i);
  const blogDetailMatch = pathname.match(/^\/blog\/([^/]+)\/?$/i);
  const legalMatch = pathname.match(/^\/(privacy-policy|terms|cookies)\/?$/i);
  const isTeamGalleryPage = /^\/team-gallery\/?$/i.test(pathname);
  const isCompanyProfilePage = /^\/download-company-profile\/?$/i.test(pathname);
  const isHomePage = pathname === "/" || /^\/home\/?$/i.test(pathname);

  const [homeData, setHomeData] = useState<HomePageData | null>(null);
  const [projects, setProjects] = useState<PortfolioProject[]>([]);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>([]);
  const [reviewVideos, setReviewVideos] = useState<TestimonialVideoItem[] | undefined>(undefined);
  const [customerLogos, setCustomerLogos] = useState<{ name: string; logo: string }[] | null>(null);
  const [showLogoAdmin, setShowLogoAdmin] = useState<boolean>(() =>
    typeof window !== "undefined" &&
    new URLSearchParams(window.location.search).get("manage") === "customers"
  );
  const activeFilter = "All";
  const [inquiryModalOpen, setInquiryModalOpen] = useState(false);
  const [inquiryDefaultService, setInquiryDefaultService] = useState("General Enquiry");
  const [loadError, setLoadError] = useState<string | null>(null);

  const [reloadNonce, setReloadNonce] = useState(0);

  useEffect(() => {
    let active = true;
    if (reloadNonce > 0) setLoadError(null);
    Promise.all([
      fetchHomeData(reloadNonce > 0),
      fetchPortfolioProjects().catch(() => []),
      fetchTestimonials().catch(() => []),
      fetchCustomerLogos().catch(() => null),
      fetchReviewVideos().catch(() => null),
    ])
      .then(([home, portfolio, testi, custRes, vidsRes]) => {
        if (!active) return;
        setHomeData(home);
        setProjects(portfolio);
        setTestimonials(testi);
        if (custRes?.items) {
          setCustomerLogos(custRes.items);
        }
        if (vidsRes) {
          setReviewVideos(vidsRes);
        }
      })
      .catch((err) => {
        if (!active) return;
        setLoadError(err instanceof Error ? err.message : "Failed to load dynamic data.");
      });
    return () => {
      active = false;
    };
  }, [reloadNonce]);

  // Pause idle CSS animations when tab is hidden
  useEffect(() => {
    const onVisibility = () => {
      document.documentElement.classList.toggle("ta-tab-hidden", document.hidden);
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, []);

  const websiteProjects = projects.filter(
    (p) => (p.project_type || "website").toLowerCase() !== "mobile_app"
  );
  const mobileAppProjects = projects.filter(
    (p) => (p.project_type || "website").toLowerCase() === "mobile_app"
  );
  const filteredProjects = websiteProjects;

  useGSAP(
    () => {
      if (!homeData || !rootRef.current) return;
      const root = rootRef.current;

      const smooth = initSmoothScroll(progressBarRef.current);
      const cleanupCursor = initDesktopCursor(
        cursorDotRef.current,
        cursorRingRef.current,
        cursorLabelRef.current
      );

      const mm = gsap.matchMedia();
      let cleanupTextFill: (() => void) | undefined;
      let cleanupReveals: (() => void) | undefined;
      let cleanupSections: (() => void) | undefined;
      let cleanupIntro: (() => void) | undefined;
      let cleanupParallax: (() => void) | undefined;
      let heroScrollCtx: gsap.Context | undefined;

      mm.add(
        {
          isDesktop: "(min-width: 768px)",
          isMobile: "(max-width: 767px)",
          reduceMotion: "(prefers-reduced-motion: reduce)",
        },
        (context) => {
          const cond = context.conditions as {
            isDesktop: boolean;
            isMobile: boolean;
            reduceMotion: boolean;
          };

          let active = true;
          const heroEl = root.querySelector<HTMLElement>("#ta-hero");

          if (heroEl) {
            cleanupIntro = runHero3DIntro({
              heroEl,
              isDesktop: cond.isDesktop,
              reduceMotion: cond.reduceMotion,
              lenis: smooth.lenis,
              onStartOrbit: () => {
                if (!active || cond.reduceMotion) return;
                heroScrollCtx = gsap.context(() => {
                  startHeroAmbientOrbit(heroEl);
                }, root);
              },
              onComplete: () => {
                if (!active || cond.reduceMotion) return;
                const scrollInit = gsap.context(() => {
                  initHeroChoreography(heroEl, cond.isDesktop);
                  cleanupParallax = initHeroMouseParallax(
                    heroEl,
                    cond.isDesktop,
                    cond.reduceMotion
                  );
                  cleanupTextFill = initTextFillAnimations(root);
                  cleanupReveals = initGlobalRevealsAndPhysics(root);
                  cleanupSections = initSectionChoreography(root, cond.isDesktop);
                }, root);
                const prevCtx = heroScrollCtx;
                heroScrollCtx = {
                  revert: () => {
                    prevCtx?.revert();
                    scrollInit.revert();
                  },
                } as gsap.Context;
                ScrollTrigger.sort();
                ScrollTrigger.refresh();
              },
            });
          } else if (!cond.reduceMotion) {
            cleanupTextFill = initTextFillAnimations(root);
            cleanupReveals = initGlobalRevealsAndPhysics(root);
            cleanupSections = initSectionChoreography(root, cond.isDesktop);
            ScrollTrigger.refresh();
          }

          return () => {
            active = false;
            cleanupIntro?.();
            cleanupParallax?.();
            heroScrollCtx?.revert();
          };
        }
      );

      const onLoadRefresh = () => ScrollTrigger.refresh();
      window.addEventListener("load", onLoadRefresh);
      if (document.fonts?.ready) {
        document.fonts.ready.then(() => ScrollTrigger.refresh());
      }
      const refreshTimer = window.setTimeout(() => ScrollTrigger.refresh(), 350);

      return () => {
        window.clearTimeout(refreshTimer);
        window.removeEventListener("load", onLoadRefresh);
        cleanupTextFill?.();
        cleanupReveals?.();
        cleanupSections?.();
        cleanupCursor();
        smooth.destroy();
        mm.revert();
      };
    },
    { scope: rootRef, dependencies: [homeData] }
  );

  // Refresh ScrollTrigger when portfolio filter changes
  useEffect(() => {
    if (!homeData) return;
    const id = window.setTimeout(() => ScrollTrigger.refresh(), 80);
    return () => window.clearTimeout(id);
  }, [activeFilter, homeData]);

  if (loadError) {
    return (
      <div style={{ padding: "80px 24px", textAlign: "center", color: "#0F1B4D" }}>
        <h2>Unable to load dynamic home data</h2>
        <p style={{ color: "#64748B" }}>{loadError}</p>
      </div>
    );
  }

  useEffect(() => {
    const isMobile = () => typeof window !== "undefined" && window.innerWidth <= 767;
    let paused = false;
    let solIdx = 0;
    let workIdx = 0;

    const pauseOnTouch = () => { paused = true; };
    const resumeOnTouchEnd = () => { window.setTimeout(() => { paused = false; }, 2500); };

    const solGrid = document.querySelector<HTMLElement>("#ta-solutions .ta-solutions-grid");
    const workVp = document.querySelector<HTMLElement>("#ta-portfolio .ta-portfolio-viewport");
    solGrid?.addEventListener("touchstart", pauseOnTouch, { passive: true });
    solGrid?.addEventListener("touchend", resumeOnTouchEnd, { passive: true });
    workVp?.addEventListener("touchstart", pauseOnTouch, { passive: true });
    workVp?.addEventListener("touchend", resumeOnTouchEnd, { passive: true });

    const timer = window.setInterval(() => {
      if (paused || !isMobile()) return;
      const sg = document.querySelector<HTMLElement>("#ta-solutions .ta-solutions-grid");
      if (sg && sg.children.length > 1) {
        solIdx = (solIdx + 1) % sg.children.length;
        const card = sg.children[solIdx] as HTMLElement;
        if (card) sg.scrollTo({ left: card.offsetLeft, behavior: "smooth" });
      }
      const wv = document.querySelector<HTMLElement>("#ta-portfolio .ta-portfolio-viewport");
      const wt = wv?.querySelector<HTMLElement>(".ta-portfolio-track");
      if (wv && wt && wt.children.length > 1) {
        workIdx = (workIdx + 1) % wt.children.length;
        const wcard = wt.children[workIdx] as HTMLElement;
        if (wcard) wv.scrollTo({ left: wcard.offsetLeft, behavior: "smooth" });
      }
    }, 3200);

    return () => {
      window.clearInterval(timer);
      solGrid?.removeEventListener("touchstart", pauseOnTouch);
      solGrid?.removeEventListener("touchend", resumeOnTouchEnd);
      workVp?.removeEventListener("touchstart", pauseOnTouch);
      workVp?.removeEventListener("touchend", resumeOnTouchEnd);
    };
  }, [pathname]);

  const stepMobileSlider = (target: "solutions" | "portfolio", dir: -1 | 1) => {
    const container =
      target === "solutions"
        ? document.querySelector<HTMLElement>("#ta-solutions .ta-solutions-grid")
        : document.querySelector<HTMLElement>("#ta-portfolio .ta-portfolio-viewport");
    if (!container) return;
    const track =
      target === "solutions"
        ? container
        : container.querySelector<HTMLElement>(".ta-portfolio-track");
    if (!track || track.children.length === 0) return;
    const cards = Array.from(track.children) as HTMLElement[];
    const curScroll = container.scrollLeft;
    let closest = 0;
    let bestDist = Infinity;
    cards.forEach((c, idx) => {
      const d = Math.abs(c.offsetLeft - curScroll);
      if (d < bestDist) {
        bestDist = d;
        closest = idx;
      }
    });
    const nextIdx = (closest + dir + cards.length) % cards.length;
    container.scrollTo({ left: cards[nextIdx].offsetLeft, behavior: "smooth" });
  };

  const brand = homeData?.brand ?? {
    name: "TechnoAdviser Technologies Pvt. Ltd.",
    wordmark: "TECHNOADVISER",
    logo: "/technoadviser_media/images/techno-logo.png",
    roundLogo: "/techno_round.webp",
    phone: "+91 84 9091 1181",
    phoneHref: "tel:+918490911181",
    email: "info@technoadviser.com",
    address: "",
  };
  const customers = homeData?.customers ?? { badge: "", badgeAccent: "", subtext: "", row1: [], row2: [] };
  const ctaBand = homeData?.ctaBand ?? {
    badge: "",
    headline: "",
    primaryCta: { label: "Send Inquiry", href: "/contact-us" },
    phoneLabel: "+91 84 9091 1181",
    phoneHref: "https://wa.me/918490911181",
    backgroundImage: "",
  };
  const hero = homeData?.hero;
  const serviceMarquee = homeData?.serviceMarquee ?? [];
  const stats = homeData?.stats ?? [];
  const statsQuote = homeData?.statsQuote ?? "";
  const solutions = homeData?.solutions;
  const portfolioSection = homeData?.portfolioSection;
  const technoGuide = homeData?.technoGuide;

  const renderHeroShellFallback = () => (
    <div className="ta-pin-wrap">
      <section id="ta-hero" className="ta-hero">
        <div className="ta-hero-wordmark-parallax">
          <div className="ta-hero-wordmark">{brand.wordmark}</div>
        </div>
        <div className="ta-hero-grid">
          <div>
            {loadError ? (
              <div
                role="alert"
                style={{
                  padding: "24px",
                  borderRadius: 18,
                  background: "#ffffff",
                  border: "1px solid rgba(242, 106, 27, 0.25)",
                  boxShadow: "0 14px 32px rgba(15, 27, 77, 0.08)",
                  maxWidth: 460,
                }}
              >
                <h1 style={{ fontSize: "1.5rem", fontWeight: 700, color: "#0F1B4D", margin: "0 0 8px" }}>
                  Unable to load content
                </h1>
                <p style={{ fontSize: "0.95rem", color: "#475569", margin: "0 0 16px" }}>
                  {loadError}
                </p>
                <button
                  type="button"
                  onClick={() => setReloadNonce((n) => n + 1)}
                  style={{
                    padding: "10px 20px",
                    borderRadius: 999,
                    border: "none",
                    background: "linear-gradient(135deg, #f97316, #ea580c)",
                    color: "#ffffff",
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  Retry
                </button>
              </div>
            ) : (
              <div style={{ display: "grid", gap: 14, maxWidth: 460 }} aria-busy="true">
                <div style={{ width: 210, height: 28, borderRadius: 999, background: "rgba(242,106,27,0.12)" }} />
                <div style={{ width: "85%", height: 48, borderRadius: 12, background: "rgba(15,27,77,0.08)" }} />
                <div style={{ width: "70%", height: 48, borderRadius: 12, background: "rgba(15,27,77,0.08)" }} />
                <div style={{ width: "92%", height: 22, borderRadius: 8, background: "rgba(15,27,77,0.06)" }} />
                <div style={{ width: "80%", height: 64, borderRadius: 12, background: "rgba(15,27,77,0.05)" }} />
                <div style={{ display: "flex", gap: 12, marginTop: 6 }}>
                  <div style={{ width: 150, height: 44, borderRadius: 999, background: "rgba(242,106,27,0.22)" }} />
                  <div style={{ width: 140, height: 44, borderRadius: 999, background: "rgba(15,27,77,0.08)" }} />
                </div>
              </div>
            )}
          </div>
          <div style={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: 340 }}>
            <div className="ta-hub-center" style={{ position: "relative" }}>
              <img
                src="/techno_round.webp"
                alt="TechnoAdviser"
                width={86}
                height={86}
                loading="eager"
                decoding="async"
              />
            </div>
          </div>
        </div>
      </section>
    </div>
  );

  return (
    <div ref={rootRef}>
      {/* Fixed 3px Top Scroll Progress Bar */}
      <div ref={progressBarRef} className="ta-progress-bar" aria-hidden="true" />

      {/* Classic Navbar (1:1 match to /team-gallery across all pages) */}
      <ClassicNavbar currentPath={pathname} />

      <Suspense fallback={<RouteLoadingFallback />}>
      {isAboutPage ? (
        <div style={{ paddingTop: 68 }}>
          <AboutSection config={homeData?.aboutSection} />
        </div>
      ) : isCompanyPage ? (
        <div style={{ paddingTop: 68 }}>
          <CompanySection config={homeData?.companySection} />
        </div>
      ) : isClientsPage ? (
        <div style={{ paddingTop: 68 }}>
          <OurClientsSection items={customerLogos ?? [...customers.row1, ...customers.row2]} />
        </div>
      ) : isWorkPage ? (
        <div style={{ paddingTop: 68 }}>
          <WorkPortfolioSection projects={projects} />
        </div>
      ) : isClientReviewsPage ? (
        <div style={{ paddingTop: 68 }}>
          <ClientReviewsSection testimonials={testimonials} videos={reviewVideos} />
        </div>
      ) : isServicePage ? (
        <div style={{ paddingTop: 68 }}>
          <ServicesSection />
        </div>
      ) : isFlutterPreviewPage ? (
        <div style={{ paddingTop: 68 }}>
          <FlutterServiceSection />
        </div>
      ) : dataScrapingMatch ? (
        <div style={{ paddingTop: 68 }}>
          <DataServiceDetailSection
            slug={dataScrapingMatch[1].toLowerCase() as DataScrapingSlug}
            onOpenInquiry={(svc?: string) => {
              setInquiryDefaultService(svc || "");
              setInquiryModalOpen(true);
            }}
          />
        </div>
      ) : webTechMatch ? (
        <div style={{ paddingTop: 68 }}>
          <WebTechServiceSection
            slug={webTechMatch[1].toLowerCase() as WebTechSlug}
            onOpenInquiry={(svc?: string) => {
              setInquiryDefaultService(svc || "");
              setInquiryModalOpen(true);
            }}
          />
        </div>
      ) : serviceDetailMatch ? (
        <div style={{ paddingTop: 68 }}>
          <ServiceSolutionDetailSection kind="service" slug={serviceDetailMatch[1]} />
        </div>
      ) : solutionDetailMatch ? (
        <div style={{ paddingTop: 68 }}>
          <ErpSolutionSection slug={solutionDetailMatch[1]} />
        </div>
      ) : isSolutionsPage ? (
        <div style={{ paddingTop: 68 }}>
          <SolutionsSection />
        </div>
      ) : productDetailMatch ? (
        <div style={{ paddingTop: 68 }}>
          <ProductDetailSection slug={productDetailMatch[1]} />
        </div>
      ) : isProductsPage ? (
        <div style={{ paddingTop: 68 }}>
          <ProductsSection />
        </div>
      ) : isContactPage ? (
        <div style={{ paddingTop: 68 }}>
          <ContactSection />
        </div>
      ) : careerApplyMatch ? (
        <div style={{ paddingTop: 68 }}>
          <CareerApplySection jobId={careerApplyMatch[1]} />
        </div>
      ) : isCareerPage ? (
        <div style={{ paddingTop: 68 }}>
          <CareerSection />
        </div>
      ) : isBlogPage ? (
        <div style={{ paddingTop: 68 }}>
          <BlogSection />
        </div>
      ) : mobileAppDetailMatch ? (
        <div style={{ paddingTop: 68 }}>
          <MobileAppDetailSection
            slug={mobileAppDetailMatch[1]}
            projects={projects}
            onOpenInquiry={(svc?: string) => {
              setInquiryDefaultService(svc || "");
              setInquiryModalOpen(true);
            }}
          />
        </div>
      ) : workDetailMatch ? (
        <div style={{ paddingTop: 68 }}>
          {(() => {
            const clean = workDetailMatch[1].replace(/^\/+|\/+$/g, "").toLowerCase();
            const matched = projects.find(
              (p) =>
                String(p.id) === clean ||
                (p.slug && p.slug.toLowerCase() === clean) ||
                p.title.toLowerCase().replace(/[^a-z0-9]+/g, "-") === clean
            );
            if (matched && (matched.project_type || "website").toLowerCase() === "mobile_app") {
              return (
                <MobileAppDetailSection
                  slug={workDetailMatch[1]}
                  projects={projects}
                  onOpenInquiry={(svc?: string) => {
                    setInquiryDefaultService(svc || "");
                    setInquiryModalOpen(true);
                  }}
                />
              );
            }
            return <WorkDetailSection slug={workDetailMatch[1]} projects={websiteProjects} />;
          })()}
        </div>
      ) : blogDetailMatch ? (
        <div style={{ paddingTop: 68 }}>
          <BlogDetailSection slug={blogDetailMatch[1]} />
        </div>
      ) : legalMatch ? (
        <div style={{ paddingTop: 68 }}>
          <LegalInfoSection
            page={legalMatch[1].toLowerCase() as "privacy-policy" | "terms" | "cookies"}
          />
        </div>
      ) : isTeamGalleryPage ? (
        <div style={{ paddingTop: 68 }}>
          <TeamGallerySection />
        </div>
      ) : isCompanyProfilePage ? (
        <div style={{ paddingTop: 68 }}>
          <CompanyProfileSection
            onOpenInquiry={(svc?: string) => {
              setInquiryDefaultService(svc || "");
              setInquiryModalOpen(true);
            }}
          />
        </div>
      ) : !isHomePage ? (
        <div style={{ paddingTop: 68 }}>
          <section
            style={{
              minHeight: "62vh",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "80px 20px",
              background: "linear-gradient(180deg, #fffaf5 0%, #ffffff 100%)",
              textAlign: "center",
            }}
          >
            <div style={{ maxWidth: 560 }}>
              <div
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 8,
                  padding: "6px 14px",
                  borderRadius: 999,
                  background: "rgba(249, 115, 22, 0.1)",
                  color: "#ea580c",
                  fontSize: "0.875rem",
                  fontWeight: 600,
                  marginBottom: 18,
                }}
              >
                404 — Page Not Found
              </div>
              <h1
                style={{
                  fontSize: "clamp(2rem, 4vw, 2.75rem)",
                  fontWeight: 700,
                  color: "#0f172a",
                  lineHeight: 1.2,
                  margin: "0 0 14px",
                }}
              >
                We couldn&apos;t find that page
              </h1>
              <p
                style={{
                  fontSize: "1.0625rem",
                  color: "#475569",
                  lineHeight: 1.6,
                  margin: "0 0 28px",
                }}
              >
                The URL you requested may have been moved or does not exist. Explore our
                services or head back to the home page.
              </p>
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 12,
                  justifyContent: "center",
                }}
              >
                <a
                  href="/"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: "12px 24px",
                    borderRadius: 999,
                    background: "linear-gradient(135deg, #f97316, #ea580c)",
                    color: "#ffffff",
                    fontWeight: 600,
                    fontSize: "1rem",
                    textDecoration: "none",
                  }}
                >
                  Back to Home
                </a>
                <a
                  href="/contact-us"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    justifyContent: "center",
                    padding: "12px 24px",
                    borderRadius: 999,
                    border: "1px solid #cbd5e1",
                    background: "#ffffff",
                    color: "#0f172a",
                    fontWeight: 600,
                    fontSize: "1rem",
                    textDecoration: "none",
                  }}
                >
                  Contact Us
                </a>
              </div>
            </div>
          </section>
        </div>
      ) : !homeData || !hero || !portfolioSection || !solutions ? (
        renderHeroShellFallback()
      ) : (
        <>
          <HeroIntroOverlay wordmark={brand.wordmark} />
          {/* SECTION 1 — Pinned Hero */}
          <div className="ta-pin-wrap">
            <section id="ta-hero" className="ta-hero">
              <div data-hero-wordmark-parallax className="ta-hero-wordmark-parallax">
                <div data-hero-wordmark className="ta-hero-wordmark">
                  {brand.wordmark}
                </div>
              </div>

              {/* 4 Corner 3D Visuals */}
              {hero.cornerVisuals.map((cv, idx) => (
                <div
                  key={cv.id}
                  data-anim="collage-card"
                  data-from={cv.from}
                  className="ta-corner-visual"
                >
                  <div className={`ta-corner-card ${idx % 2 === 0 ? "ta-float-slow" : "ta-float-alt"}`}>
                    <div className="ta-corner-aura" aria-hidden="true" />
                    <span
                      className="ta-corner-spark ta-float-alt"
                      style={{ top: 18, right: 24 }}
                      aria-hidden="true"
                    />
                    <span
                      className="ta-corner-spark ta-float-slow"
                      style={{ bottom: 64, left: 22, background: "#2563EB", boxShadow: "0 0 10px rgba(37,99,235,0.65)" }}
                      aria-hidden="true"
                    />
                    {(() => {
                      const isHeroPng = /^\/client\/hero\/[^/]+\.png$/i.test(cv.image || "");
                      const stem = isHeroPng ? cv.image.replace(/\.png$/i, "") : "";
                      const isWide = /digital-marketing/i.test(cv.image || "");
                      return isHeroPng ? (
                        <picture>
                          <source
                            type="image/webp"
                            srcSet={`${stem}-480w.webp 480w, ${stem}-960w.webp 960w`}
                            sizes="(max-width: 768px) 220px, 320px"
                          />
                          <img
                            src={cv.image}
                            alt={cv.title}
                            width={480}
                            height={isWide ? 270 : 320}
                            loading="eager"
                            decoding="async"
                          />
                        </picture>
                      ) : (
                        <img
                          src={cv.image}
                          alt={cv.title}
                          width={480}
                          height={320}
                          loading="eager"
                          decoding="async"
                        />
                      );
                    })()}
                    <div style={{ display: "flex", justifyContent: "center" }}>
                      <div className="ta-corner-caption">
                        <div className="ta-corner-title">{cv.title}</div>
                        <div className="ta-corner-sub">{cv.subtitle}</div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              <div className="ta-hero-grid">
                <div data-hero-left>
                  <span className="ta-hero-badge">
                    <span
                      style={{
                        width: 7,
                        height: 7,
                        borderRadius: 999,
                        background: "#F26A1B",
                      }}
                    />
                    {hero.badge}
                  </span>

                  <h1 className="ta-hero-title">
                    {hero.headlineLines.map((line, i) => (
                      <div key={line} className="ta-hero-title-row">
                        {i === hero.highlightLineIndex ? (
                          <>
                            <span className="ta-hero-title-mask">
                              <span
                                data-hero-title-line
                                className="ta-hero-title-line ta-shimmer-text"
                              >
                                {line}
                              </span>
                            </span>
                            <span className="ta-code-pill">{hero.inlineCodePill}</span>
                          </>
                        ) : (
                          <span className="ta-hero-title-mask">
                            <span data-hero-title-line className="ta-hero-title-line">
                              {line}
                            </span>
                          </span>
                        )}
                      </div>
                    ))}
                  </h1>

                  <ul className="ta-hero-checklist">
                    {hero.checklist.map((item, idx) => {
                      const serviceIcons = [
                        "globe",
                        "smartphone",
                        "code-2",
                        "bar-chart-3",
                        "sparkles",
                        "briefcase",
                        "layers",
                        "settings",
                        "package",
                        "sparkles",
                      ];
                      return (
                        <li key={item}>
                          <span className="ta-check-badge">
                            <IconGlyph
                              name={serviceIcons[idx % serviceIcons.length]}
                              color="#F26A1B"
                              className="w-3.5 h-3.5"
                            />
                          </span>
                          <span>{item}</span>
                        </li>
                      );
                    })}
                  </ul>

                  <p className="ta-hero-desc">{hero.description}</p>

                  <div data-hero-ctas style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
                    <a
                      href={hero.primaryCta.href}
                      data-magnetic
                      className="ta-btn-primary ta-cta-glow"
                    >
                      <span>{hero.primaryCta.label}</span>
                      <ArrowRight className="w-4 h-4" />
                    </a>
                    <a
                      href={hero.secondaryCta.href}
                      data-magnetic
                      className="ta-btn-secondary"
                      style={{ borderColor: "#0F1B4D", color: "#0F1B4D" }}
                    >
                      <span>{hero.secondaryCta.label}</span>
                      <ArrowRight className="w-4 h-4" />
                    </a>
                  </div>
                </div>

                {/* Right Large Realistic Photo Cards Orbit (no whole-circle hover tilt) */}
                <div className="ta-hero-hub-wrap">
                  <div data-hero-hub-parallax className="ta-hero-hub-parallax">
                    <div data-hero-hub className="ta-hero-hub">
                      <div className="ta-orbit-aura" aria-hidden="true" />
                      <div data-hero-ring-outer className="ta-orbit-ring-outer">
                        {[22, 68, 112, 158, 202, 248, 292, 338].map((deg) => {
                          const r = (deg * Math.PI) / 180;
                          return (
                            <span
                              key={deg}
                              className="ta-orbit-bead"
                              style={{
                                left: `${50 + Math.cos(r) * 50}%`,
                                top: `${50 + Math.sin(r) * 50}%`,
                              }}
                            />
                          );
                        })}
                        {hero.orbitalIcons.map((orb, idx) => {
                          const rad = (orb.angle * Math.PI) / 180;
                          const x = 50 + Math.cos(rad) * 50;
                          const y = 50 + Math.sin(rad) * 50;
                          return (
                            <a
                              key={orb.id}
                              href={orb.href || "/solutions"}
                              data-hero-medallion
                              className="ta-orbit-medallion"
                              style={{ left: `${x}%`, top: `${y}%` }}
                              title={orb.label}
                            >
                              <span data-hero-card-pop className="ta-orbit-card-pop">
                                <span
                                  className={`ta-orbit-pill ${idx % 2 === 0 ? "ta-float-slow" : "ta-float-alt"}`}
                                >
                                  <span
                                    className="ta-orbit-icon-badge"
                                    style={{ background: orb.color }}
                                  >
                                    <IconGlyph name={orb.icon} color="#FFFFFF" className="w-5 h-5" />
                                  </span>
                                  <span
                                    className={`ta-orbit-pill-label${/e-?commerce/i.test(orb.label || "") ? " ta-orbit-pill-label--nowrap" : ""}`}
                                  >
                                    {orb.label}
                                  </span>
                                </span>
                              </span>
                            </a>
                          );
                        })}
                      </div>
                      <div data-hero-ring-inner className="ta-orbit-ring-inner" />
                      <div className="ta-orbit-ring-core" />
                      <div className="ta-orbit-center">
                        <img
                          src={brand.roundLogo}
                          alt={brand.name}
                          className="ta-orbit-center-logo"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </div>

          {/* SECTION 2 — Stats & Service Strip */}
          <StatsMarqueeSection
            serviceMarquee={serviceMarquee}
            stats={stats}
            statsQuote={statsQuote}
          />

          {/* Swapable SaaS Products Showcase Below Stats */}
          <HomeProductsShowcase />

          {/* SECTION 3 — Pinned Industry Solutions */}
          <section id="ta-solutions" className="ta-solutions">
            {/* Decorative right SVG arc */}
            <svg className="ta-solutions-arc" viewBox="0 0 180 380" fill="none" aria-hidden="true">
              <path
                data-solutions-arc
                d="M150 20 C 170 120, 120 250, 20 350"
                stroke="#F26A1B"
                strokeOpacity="0.35"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>

            <div data-solutions-headline className="ta-solutions-header">
              <div data-script-accent className="ta-script" style={{ fontSize: 22, color: "#F26A1B" }}>
                {solutions.scriptEyebrow}
              </div>

              <h2 className="ta-solutions-h2">
                <div style={{ overflow: "hidden" }}>
                  <span data-headline-line style={{ display: "inline-block" }}>
                    {solutions.headlineBefore} {solutions.headlineAfter}
                  </span>
                </div>
                <div style={{ overflow: "hidden" }}>
                  <span data-headline-line className="ta-shimmer-text" style={{ display: "inline-block" }}>
                    {solutions.headlineAccent}
                  </span>
                </div>
              </h2>

              <p style={{ fontSize: 14, color: "#475569", margin: 0 }}>{solutions.subtext}</p>
            </div>

            <div className="ta-solutions-grid">
              {solutions.items.map((sol, idx) => (
                <a
                  key={sol.id}
                  href={sol.href}
                  data-anim="collage-card"
                  data-from={COLLAGE_EDGE_ORDER[idx % COLLAGE_EDGE_ORDER.length]}
                  data-ta-tilt
                  className="ta-solution-card"
                  style={{ background: SOLUTION_TINTS[sol.accent] || "#FFFFFF" }}
                >
                  <div data-ta-glare className="ta-glare-layer" />
                  <SolutionLineArt id={sol.id} />
                  <div className="ta-solution-top" style={{ position: "relative", zIndex: 2 }}>
                    <div className="ta-solution-icon">
                      <IconGlyph name={sol.icon} className="w-4 h-4" />
                    </div>
                    <div
                      className={`ta-solution-sticker ${idx % 2 === 0 ? "ta-float-slow" : "ta-float-alt"}`}
                    >
                      {sol.image ? (
                        <img src={sol.image} alt={sol.title} loading="lazy" />
                      ) : (
                        <IconGlyph name={sol.icon} color="#F26A1B" className="w-5 h-5" />
                      )}
                    </div>
                  </div>

                  <div style={{ marginTop: 10, position: "relative", zIndex: 2 }}>
                    <div style={{ fontSize: 15, fontWeight: 700, color: "#0F1B4D" }}>{sol.title}</div>
                    <p style={{ fontSize: 12, color: "#64748B", margin: "4px 0 10px", lineHeight: 1.45 }}>
                      {sol.description}
                    </p>
                  </div>

                  <span className="ta-solution-arrow">
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </a>
              ))}
            </div>

            <div className="ta-mob-slider-nav">
              <button
                type="button"
                aria-label="Previous solution"
                onClick={() => stepMobileSlider("solutions", -1)}
                className="ta-mob-slider-btn"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                aria-label="Next solution"
                onClick={() => stepMobileSlider("solutions", 1)}
                className="ta-mob-slider-btn ta-mob-slider-btn-next"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </section>

          {/* SECTION 4 — Pinned Horizontal Portfolio */}
          <div className="ta-pin-wrap">
            <section id="ta-portfolio" className="ta-portfolio">
              <div className="ta-portfolio-header">
                <div>
                  <div className="ta-script" style={{ fontSize: 22, color: "#F26A1B" }}>
                    {portfolioSection.scriptEyebrow}
                  </div>
                  <h2 className="ta-solutions-h2" style={{ margin: "2px 0 6px", textAlign: "left" }}>
                    {portfolioSection.headlineBefore}{" "}
                    <span className="ta-shimmer-text">{portfolioSection.headlineAccent}</span>
                  </h2>
                  <p style={{ fontSize: 14, color: "#475569", margin: 0 }}>{portfolioSection.subtext}</p>
                </div>

                <a
                  href="/work"
                  className="ta-filter-pill is-active"
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                    textDecoration: "none",
                  }}
                >
                  <span>View All</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>

              <div className="ta-portfolio-viewport">
                <div data-portfolio-track className="ta-portfolio-track">
                  {filteredProjects.length ? (
                    filteredProjects.map((project) => {
                      const tags = (project.tags || "")
                        .split(",")
                        .map((t) => t.trim())
                        .filter(Boolean)
                        .slice(0, 3);
                      const projSlug =
                        (project as { slug?: string }).slug ||
                        project.title
                          .toLowerCase()
                          .replace(/[0-9]+/g, " ")
                          .replace(/[^a-z]+/g, "-")
                          .replace(/^-+|-+$/g, "") ||
                        String(project.id);
                      const href = `/portfolio-items/${projSlug}`;
                      return (
                        <a
                          key={project.id}
                          href={href}
                          data-portfolio-card
                          data-cursor="portfolio"
                          className="ta-portfolio-card"
                          onMouseMove={(e) => {
                            if (window.innerWidth < 768) return;
                            const card = e.currentTarget;
                            const rect = card.getBoundingClientRect();
                            const circle = card.querySelector<HTMLElement>(".ta-portfolio-view-circle");
                            if (circle) {
                              circle.style.left = `${e.clientX - rect.left}px`;
                              circle.style.top = `${e.clientY - rect.top}px`;
                            }
                          }}
                        >
                          <span className="ta-portfolio-view-circle" aria-hidden="true">
                            View
                            <br />
                            Project
                          </span>
                          <div className="ta-portfolio-thumb">
                            <ImageWithFallback
                              src={project.thumbnail_url}
                              alt={project.title}
                              loading="lazy"
                            />
                            {project.category ? (
                              <span className="ta-portfolio-cat">
                                {project.category.split(",")[0]?.trim()}
                              </span>
                            ) : null}
                            {project.country ? (() => {
                              const isoMap: Record<string, string> = {
                                india: "in", in: "in", bharat: "in",
                                usa: "us", us: "us", "united states": "us",
                                uk: "gb", gb: "gb", "united kingdom": "gb",
                                uae: "ae", ae: "ae", "united arab emirates": "ae",
                                australia: "au", au: "au", canada: "ca", ca: "ca",
                                germany: "de", de: "de", france: "fr", fr: "fr",
                                spain: "es", es: "es", italy: "it", it: "it",
                                netherlands: "nl", nl: "nl", norway: "no", no: "no",
                                brazil: "br", br: "br", oman: "om", om: "om",
                                moldova: "md", md: "md", morocco: "ma", ma: "ma",
                                singapore: "sg", sg: "sg", japan: "jp", jp: "jp",
                                congo: "cg",
                              };
                              const cKey = project.country.trim().toLowerCase();
                              const fUrl =
                                (project.country_flag && project.country_flag.trim()) ||
                                (isoMap[cKey] ? `https://flagcdn.com/w160/${isoMap[cKey]}.png` : null);
                              return fUrl ? (
                                <span
                                  className="ta-portfolio-flag-badge"
                                  title={project.country}
                                  aria-label={project.country}
                                >
                                  <img src={fUrl} alt={project.country} loading="lazy" />
                                </span>
                              ) : (
                                <span className="ta-portfolio-country">{project.country}</span>
                              );
                            })() : null}
                          </div>

                          <div style={{ padding: "14px 4px 4px" }}>
                            <div style={{ fontSize: 16, fontWeight: 700, color: "#0F1B4D" }}>
                              {project.title}
                            </div>
                            <p
                              style={{
                                fontSize: 12.5,
                                color: "#64748B",
                                margin: "6px 0 14px",
                                lineHeight: 1.5,
                                display: "-webkit-box",
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: "vertical",
                                overflow: "hidden",
                              }}
                            >
                              {project.description || project.description_title || "Custom digital solution."}
                            </p>

                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                gap: 8,
                              }}
                            >
                              <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                                {tags.map((tag) => (
                                  <span
                                    key={tag}
                                    style={{
                                      fontSize: 11,
                                      fontWeight: 600,
                                      padding: "3px 9px",
                                      borderRadius: 6,
                                      background: "#F1F5F9",
                                      color: "#475569",
                                    }}
                                  >
                                    {tag}
                                  </span>
                                ))}
                              </div>

                              <span className="ta-solution-arrow">
                                <ArrowRight className="w-3.5 h-3.5" />
                              </span>
                            </div>
                          </div>
                        </a>
                      );
                    })
                  ) : (
                    <div style={{ padding: "40px 24px", color: "#64748B", fontSize: 14 }}>
                      No portfolio projects matched "{activeFilter}".
                    </div>
                  )}
                </div>
              </div>

              <div className="ta-portfolio-progress" aria-hidden="true">
                <span data-portfolio-progress className="ta-portfolio-progress-fill" />
              </div>

              <div className="ta-portfolio-down-wrap">
                <button
                  type="button"
                  className="ta-portfolio-down-btn"
                  aria-label="Scroll down to next section"
                  onClick={() => {
                    const next = document.getElementById("ta-mobile-apps") || document.getElementById("ta-customers");
                    if (next) {
                      next.scrollIntoView({ behavior: "smooth", block: "start" });
                    } else {
                      window.scrollBy({ top: window.innerHeight * 0.75, behavior: "smooth" });
                    }
                  }}
                >
                  <span className="ta-portfolio-down-ring" aria-hidden="true" />
                  <ChevronDown className="ta-portfolio-down-ico w-5 h-5" />
                </button>
              </div>

              <div className="ta-mob-slider-nav">
                <button
                  type="button"
                  aria-label="Previous project"
                  onClick={() => stepMobileSlider("portfolio", -1)}
                  className="ta-mob-slider-btn"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  aria-label="Next project"
                  onClick={() => stepMobileSlider("portfolio", 1)}
                  className="ta-mob-slider-btn ta-mob-slider-btn-next"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </section>
          </div>

          {/* SECTION 4B — Explore Our Mobile Apps */}
          <MobileAppsSection apps={mobileAppProjects} />

          {/* SECTION 5 — Valuable Customers */}
          <CustomerShowcase
            badge={customers.badge}
            badgeAccent={customers.badgeAccent}
            subtext={customers.subtext}
            items={customerLogos ?? [...customers.row1, ...customers.row2]}
          />

          {/* SECTION 5B — Client Testimonials & Video Reviews */}
          <TestimonialsSection
            config={homeData.testimonialsSection}
            testimonials={testimonials}
            videos={reviewVideos}
          />
        </>
      )}

      {/* SECTION 6 — Exact Reference CTA Banner -> Footer */}
      <section id="ta-cta-band" className="ta-cta-band">
        {/* Top-left subtle lavender curved wave */}
        <svg className="ta-cta-wave-tl" viewBox="0 0 420 420" fill="none" aria-hidden="true">
          <path
            d="M-40 0 C 120 40, 260 150, 220 360 L -40 360 Z"
            fill="url(#taCtaWaveTl1)"
          />
          <path
            d="M-40 0 C 60 100, 150 220, 110 420 L -40 420 Z"
            fill="url(#taCtaWaveTl2)"
          />
          <defs>
            <linearGradient id="taCtaWaveTl1" x1="0" y1="0" x2="220" y2="360" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#DCE4F7" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#EEF2FA" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="taCtaWaveTl2" x1="0" y1="0" x2="140" y2="420" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#CBD7F2" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#F5F7FC" stopOpacity="0" />
            </linearGradient>
          </defs>
        </svg>

        {/* Bottom-right warm orange layered waves + dot matrix */}
        <svg className="ta-cta-wave-br" viewBox="0 0 520 260" fill="none" aria-hidden="true">
          <path
            d="M80 260 C 200 175, 360 130, 520 85 L 520 260 Z"
            fill="url(#taCtaWaveBr1)"
          />
          <path
            d="M220 260 C 310 190, 420 155, 520 125 L 520 260 Z"
            fill="url(#taCtaWaveBr2)"
          />
          <defs>
            <linearGradient id="taCtaWaveBr1" x1="120" y1="260" x2="520" y2="90" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFD8BA" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#FF9642" stopOpacity="0.85" />
            </linearGradient>
            <linearGradient id="taCtaWaveBr2" x1="250" y1="260" x2="520" y2="125" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FF8A3D" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#F26A1B" stopOpacity="1" />
            </linearGradient>
          </defs>
        </svg>
        <div className="ta-cta-dots-br" aria-hidden="true" />

        {/* Dashed flight arc + 3D Orange Paper Plane */}
        <div className="ta-cta-flight-wrap" aria-hidden="true">
          <svg className="ta-cta-flight-arc" viewBox="0 0 280 220" fill="none">
            <path
              data-cta-flight-path
              d="M 10 205 C 145 190, 250 110, 225 22"
              stroke="#F26A1B"
              strokeOpacity="0.48"
              strokeWidth="2"
              strokeDasharray="6 6"
              strokeLinecap="round"
            />
          </svg>
          <img
            src="/client/hero/technoadviser-cta-plane.png"
            alt=""
            className="ta-cta-plane-img ta-float-alt"
            loading="lazy"
          />
        </div>

        <div className="ta-cta-grid-wrap">
          {/* Left: Transparent 3D Laptop on Glowing Pedestal */}
          <div className="ta-cta-visual-wrap" data-ta-tilt>
            <div className="ta-cta-pedestal-glow" aria-hidden="true" />
            <img
              src="/client/hero/technoadviser-cta-laptop.png"
              alt="TechnoAdviser IT Solutions"
              className="ta-cta-laptop-img ta-float-slow"
              loading="lazy"
            />
          </div>

          {/* Right: Frosted Glass Card with Floating Top Pill */}
          <div className="ta-cta-glass-card">
            <div className="ta-cta-top-pill">
              <span className="ta-cta-rocket-ico" aria-hidden="true">🚀</span>
              <span>Let&apos;s Build Something Great Together</span>
              <ArrowRight className="w-3.5 h-3.5 text-[#0F1B4D]" />
            </div>

            <h2 className="ta-cta-headline">
              Start Your <span className="ta-cta-headline-accent">IT Journey</span>
              <br />
              with Us
            </h2>

            <p className="ta-cta-desc">{ctaBand.headline}</p>

            <div className="ta-cta-actions">
              <button
                type="button"
                onClick={() => setInquiryModalOpen(true)}
                data-magnetic
                className="ta-cta-btn-orange ta-cta-glow"
              >
                <Send className="w-4 h-4" />
                <span>Send Inquiry</span>
              </button>

              <a
                href={ctaBand.phoneHref}
                target="_blank"
                rel="noopener noreferrer"
                data-magnetic
                className="ta-cta-btn-phone"
                aria-label="Chat on WhatsApp +91 84 9091 1181"
              >
                <span className="ta-phone-wiggle" style={{ display: "inline-flex", alignItems: "center" }}>
                  <svg
                    width="17"
                    height="17"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="#16A34A"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M3 21l1.65-3.8a9 9 0 1 1 3.4 2.9L3 21" />
                    <path d="M9 10a.5.5 0 0 0 1 0V9a.5.5 0 0 0-1 0v1a5 5 0 0 0 5 5h1a.5.5 0 0 0 0-1h-1a.5.5 0 0 0 0 1" />
                  </svg>
                </span>
                <span>{ctaBand.phoneLabel}</span>
              </a>
            </div>
          </div>
        </div>
      </section>
      </Suspense>

      {/* Classic Footer (matches legacy light footer across all pages) */}
      <ClassicFooter onManageLogos={() => setShowLogoAdmin(true)} />

      <Suspense fallback={null}>
        {showLogoAdmin && (
          <CustomerLogosAdmin
            onClose={() => setShowLogoAdmin(false)}
            onUpdated={(nextItems: { name: string; logo: string }[]) => setCustomerLogos(nextItems)}
          />
        )}
      </Suspense>

      {/* Floating Back-to-Top Rocket */}
      <button
        type="button"
        data-ta-back-top
        className="ta-back-top"
        aria-label="Back to top"
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      >
        <Rocket className="w-5 h-5" />
      </button>

      {/* Inquiry Popup Modal */}
      <Suspense fallback={null}>
        <InquiryModal
          open={inquiryModalOpen}
          onClose={() => setInquiryModalOpen(false)}
          defaultService={inquiryDefaultService}
        />
      </Suspense>

      {/* Floating Canvas Presenter + 3-Tab Contact Hub */}
      <Suspense fallback={null}>
        <TechnoGuide
          config={{
            ...TECHNO_GUIDE_CONFIG,
            enabled: technoGuide?.enabled ?? TECHNO_GUIDE_CONFIG.enabled,
          }}
        />
      </Suspense>
    </div>
  );
}

export default App;
