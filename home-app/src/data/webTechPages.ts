export type WebTechSlug = "react-js-development" | "node-js-development";

export type WebTechIconName =
  | "globe"
  | "layers"
  | "layout"
  | "bar-chart"
  | "smartphone"
  | "server"
  | "zap"
  | "shield"
  | "database"
  | "workflow";

export interface WebTechPageData {
  slug: WebTechSlug;
  badgeCode: string;
  shortTitle: string;
  titleFirst: string;
  titleAccent: string;
  metaTitle: string;
  metaDescription: string;
  lead: string;
  inquiryService: string;
  whyHeadingBefore: string;
  whyHeadingAccent: string;
  whyHeadingAfter: string;
  whyCards: { title: string; body: string }[];
  frameworksHeadingBefore: string;
  frameworksHeadingAccent: string;
  frameworksHeadingAfter: string;
  frameworks: { name: string; bullets: string[] }[];
  featuresHeadingAccent: string;
  featuresHeadingAfter: string;
  features: { title: string; body: string }[];
  buildHeadingBefore: string;
  buildHeadingAccent: string;
  buildItems: string[];
  advantagesHeadingAccent: string;
  advantagesHeadingAfter: string;
  advantagesItems: string[];
  showcaseHeading: string;
  showcaseItems: { name: string; icon: WebTechIconName }[];
  closingSummary: string;
}

// TODO: Confirm final React JS / Node JS showcase items and case metrics if needed.
export const WEB_TECH_PAGES: Record<WebTechSlug, WebTechPageData> = {
  "react-js-development": {
    slug: "react-js-development",
    badgeCode: "Re",
    shortTitle: "React JS Development",
    titleFirst: "React JS",
    titleAccent: "Development",
    metaTitle: "React JS Development | TechnoAdviser Technologies",
    metaDescription:
      "Custom React JS web development for single-page applications, reusable UI components, dashboards, admin panels, progressive web apps, and API integrations.",
    lead: "React JS is a leading JavaScript library for building fast, interactive user interfaces and single-page applications. Its component-driven architecture lets teams craft reusable UI blocks, responsive dashboards, and scalable web products efficiently.",
    inquiryService: "Web Development",
    whyHeadingBefore: "Why Use",
    whyHeadingAccent: "React JS",
    whyHeadingAfter: "for Web Development",
    whyCards: [
      {
        title: "Reusable Component Architecture",
        body: "UI elements are built as modular, self-contained components, keeping large interfaces consistent, testable, and easy to extend over time.",
      },
      {
        title: "Fast Single-Page Experiences",
        body: "Virtual DOM diffing and selective rendering update only changed views, delivering snappy navigation without full-page reloads.",
      },
      {
        title: "Rich State & Data Flows",
        body: "Predictable state management handles complex forms, multi-step workflows, live filters, and synchronized dashboard widgets cleanly.",
      },
      {
        title: "Seamless API Integration",
        body: "Connects smoothly with REST and GraphQL backends, authentication providers, payment gateways, and real-time WebSocket feeds.",
      },
      {
        title: "Performance Optimization",
        body: "Code splitting, lazy-loaded routes, and memoized rendering keep initial bundle sizes lean and interactions responsive.",
      },
      {
        title: "Smooth Legacy Migration",
        body: "Incremental adoption lets existing multi-page or legacy frontends migrate cleanly to modern React without disrupting live operations.",
      },
    ],
    frameworksHeadingBefore: "Top",
    frameworksHeadingAccent: "React JS Ecosystem",
    frameworksHeadingAfter: "for Web Development",
    frameworks: [
      {
        name: "React + TypeScript",
        bullets: [
          "Type-safe props, hooks, and API contracts across large teams",
          "Cleaner refactoring with fewer runtime UI bugs",
          "Ideal for enterprise dashboards and SaaS portals",
        ],
      },
      {
        name: "State & Data Querying",
        bullets: [
          "Structured caching, pagination, and background re-fetching",
          "Predictable global and local UI state management",
          "Optimistic updates for snappy user interactions",
        ],
      },
      {
        name: "Progressive Web Apps (PWA)",
        bullets: [
          "Offline-ready caching and installable app-like behavior",
          "Responsive layouts tuned for desktop, tablet, and mobile",
          "Fast asset delivery and Core Web Vitals optimization",
        ],
      },
    ],
    featuresHeadingAccent: "Key Features",
    featuresHeadingAfter: "of React JS Web Development",
    features: [
      {
        title: "Single-Page Applications (SPA)",
        body: "Fluid client-side routing and instant view transitions create desktop-grade responsiveness inside the browser.",
      },
      {
        title: "Interactive Dashboards & Admin Panels",
        body: "Role-based portals with data tables, dynamic charts, bulk actions, and real-time status updates.",
      },
      {
        title: "Design System & UI Libraries",
        body: "Shared buttons, modals, forms, and accessible patterns ensure visual consistency across every screen.",
      },
      {
        title: "Progressive Web App Support",
        body: "Service workers and responsive caching enable reliable loading even on slower mobile networks.",
      },
      {
        title: "API & Auth Integration",
        body: "Clean integration with token-based authentication, role permissions, and third-party REST or GraphQL APIs.",
      },
      {
        title: "Legacy-to-React Migration",
        body: "Structured modernization of older jQuery, PHP, or monolithic templates into maintainable React modules.",
      },
    ],
    buildHeadingBefore: "What Can You",
    buildHeadingAccent: "Build with React JS ?",
    buildItems: [
      "Single-Page Applications (SPAs) & SaaS Frontends",
      "Enterprise Admin Panels & Operations Dashboards",
      "Customer & Vendor Self-Service Portals",
      "Progressive Web Apps (PWAs)",
      "E-Commerce Storefronts & Interactive Configurators",
      "Real-Time Analytics & Reporting Interfaces",
    ],
    advantagesHeadingAccent: "Advantages",
    advantagesHeadingAfter: "of React JS for Web Development",
    advantagesItems: [
      "Faster feature delivery with reusable UI components",
      "Consistent user experience across all screen sizes",
      "Strong TypeScript tooling and maintainability",
      "Smooth performance through code splitting and lazy loading",
      "Easy integration with Node JS, Python, or Laravel backends",
      "Future-ready frontend architecture that scales with your product",
    ],
    showcaseHeading: "Common Solutions Built with React JS",
    showcaseItems: [
      { name: "SaaS Dashboards", icon: "bar-chart" },
      { name: "Admin Portals", icon: "layers" },
      { name: "Web Apps (SPA)", icon: "globe" },
      { name: "Progressive Web Apps", icon: "smartphone" },
      { name: "Design Systems", icon: "layout" },
    ],
    closingSummary:
      "React JS is a fast, flexible, and maintainable library for modern web interfaces, suited for everything from customer portals to complex enterprise dashboards.",
  },

  "node-js-development": {
    slug: "node-js-development",
    badgeCode: "No",
    shortTitle: "Node JS Development",
    titleFirst: "Node JS",
    titleAccent: "Development",
    metaTitle: "Node JS Development | TechnoAdviser Technologies",
    metaDescription:
      "Scalable Node JS backend development for REST and GraphQL APIs, real-time apps, microservices, authentication, and database integrations.",
    lead: "Node JS is a high-performance JavaScript runtime built for fast, scalable backend services and APIs. Its event-driven, non-blocking architecture handles concurrent requests, real-time streams, and microservice workloads with speed and reliability.",
    inquiryService: "Web Development",
    whyHeadingBefore: "Why Use",
    whyHeadingAccent: "Node JS",
    whyHeadingAfter: "for Backend Development",
    whyCards: [
      {
        title: "Non-Blocking I/O Performance",
        body: "Event-driven execution handles high concurrency efficiently, keeping API response times low under heavy traffic.",
      },
      {
        title: "REST & GraphQL APIs",
        body: "Clean, versioned endpoints and typed schemas power web apps, mobile apps, and third-party partner integrations.",
      },
      {
        title: "Real-Time Capabilities",
        body: "Native support for WebSockets enables live notifications, chat, tracking dashboards, and collaborative updates.",
      },
      {
        title: "Microservices Architecture",
        body: "Lightweight services split complex backends into independently deployable, maintainable modules.",
      },
      {
        title: "Unified JavaScript Stack",
        body: "Sharing TypeScript types and validation logic between React JS frontends and Node JS APIs reduces bugs and speeds delivery.",
      },
      {
        title: "Database & Cloud Ready",
        body: "Connects cleanly with PostgreSQL, MySQL, MongoDB, Redis caches, and containerized cloud deployments.",
      },
    ],
    frameworksHeadingBefore: "Top",
    frameworksHeadingAccent: "Node JS Ecosystem",
    frameworksHeadingAfter: "for Backend Development",
    frameworks: [
      {
        name: "Express & Fastify",
        bullets: [
          "Lightweight, high-throughput REST API routing",
          "Modular middleware for logging, validation, and rate limits",
          "Fast startup ideal for containerized services",
        ],
      },
      {
        name: "NestJS & TypeScript",
        bullets: [
          "Structured, enterprise-ready modular architecture",
          "Built-in support for REST, GraphQL, and WebSockets",
          "Strict TypeScript contracts and dependency injection",
        ],
      },
      {
        name: "Data & Real-Time Layer",
        bullets: [
          "PostgreSQL, MySQL, and MongoDB query optimization",
          "Redis caching, job queues, and background workers",
          "WebSocket event channels for live updates",
        ],
      },
    ],
    featuresHeadingAccent: "Key Features",
    featuresHeadingAfter: "of Node JS Development",
    features: [
      {
        title: "REST & GraphQL API Design",
        body: "Predictable request/response schemas, pagination, filtering, and clear error handling for web and mobile clients.",
      },
      {
        title: "Authentication & Access Control",
        body: "Secure JWT, session, OAuth, and role-based permission layers protecting sensitive routes and data.",
      },
      {
        title: "Real-Time Messaging & Alerts",
        body: "Bidirectional WebSocket pipelines for live order tracking, notifications, and interactive dashboards.",
      },
      {
        title: "Database Integration & Migrations",
        body: "Reliable relational and NoSQL modeling with indexed queries, connection pooling, and safe schema migrations.",
      },
      {
        title: "Third-Party Service Integrations",
        body: "Seamless webhooks and SDK connections for payment gateways, CRMs, email, SMS, and cloud storage.",
      },
      {
        title: "Scalability & Maintenance",
        body: "Structured logging, health checks, automated tests, and horizontal scaling for long-term stability.",
      },
    ],
    buildHeadingBefore: "What Can You",
    buildHeadingAccent: "Build with Node JS ?",
    buildItems: [
      "REST & GraphQL API Backends for Web & Mobile",
      "Real-Time Chat, Notification & Tracking Systems",
      "Microservices & Event-Driven Workers",
      "SaaS Multi-Tenant Platforms",
      "Payment, Webhook & ERP Integration Gateways",
      "High-Throughput Data Streaming Services",
    ],
    advantagesHeadingAccent: "Advantages",
    advantagesHeadingAfter: "of Node JS for Backend Development",
    advantagesItems: [
      "High concurrency with low memory overhead",
      "Shared TypeScript language across frontend and backend",
      "Fast iteration for APIs, microservices, and real-time apps",
      "Rich package ecosystem for auth, queues, and integrations",
      "Smooth horizontal scaling in cloud and Docker environments",
      "Easy long-term maintenance with modular service boundaries",
    ],
    showcaseHeading: "Common Systems Built with Node JS",
    showcaseItems: [
      { name: "REST & GraphQL APIs", icon: "server" },
      { name: "Real-Time Apps", icon: "zap" },
      { name: "Microservices", icon: "workflow" },
      { name: "Auth Gateways", icon: "shield" },
      { name: "Data Pipelines", icon: "database" },
    ],
    closingSummary:
      "Node JS is a fast, scalable, and developer-friendly runtime for backend development, ideal for modern APIs, real-time applications, and integrated cloud platforms.",
  },
};
