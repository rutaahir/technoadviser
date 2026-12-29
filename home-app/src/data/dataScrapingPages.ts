export type DataScrapingSlug =
  | "web-scraping"
  | "app-scraping"
  | "data-mapping"
  | "data-analytics";

export type DataIconName =
  | "globe"
  | "smartphone"
  | "layers"
  | "bar-chart"
  | "database"
  | "shield"
  | "clock"
  | "code"
  | "file-spreadsheet"
  | "git-merge"
  | "check-circle"
  | "trending-up"
  | "search"
  | "cpu"
  | "workflow"
  | "zap"
  | "refresh"
  | "pie-chart";

export interface DataFeatureItem {
  icon: DataIconName;
  title: string;
  description: string;
}

export interface DataOfferingItem {
  num: string;
  icon: DataIconName;
  title: string;
  summary: string;
  bullets: string[];
}

export interface DataProcessStep {
  step: string;
  title: string;
  description: string;
}

export interface DataToolItem {
  name: string;
  category: string;
  icon: DataIconName;
  color: string;
}

export interface DataFaqItem {
  question: string;
  answer: string;
}

export interface DataScrapingPageData {
  slug: DataScrapingSlug;
  title: string;
  shortTitle: string;
  metaTitle: string;
  metaDescription: string;
  badge: string;
  accentTag: string;
  lead: string;
  inquiryService: string;
  heroVideo: string;
  heroVisual: string;
  heroVisualAlt: string;
  overviewTitle: string;
  overviewParagraphs: string[];
  complianceNotice?: {
    title: string;
    text: string;
  };
  keyFeaturesTitle: string;
  keyFeatures: DataFeatureItem[];
  servicesOfferedTitle: string;
  servicesOffered: DataOfferingItem[];
  processTitle: string;
  processSteps: DataProcessStep[];
  toolsTitle: string;
  tools: DataToolItem[];
  industries: { label: string; text: string }[];
  useCases: { label: string; text: string }[];
  whyChoose: { icon: DataIconName; title: string; text: string }[];
  faqs: DataFaqItem[];
  relatedSlugs: DataScrapingSlug[];
}

// TODO: Confirm final tools, case metrics, and client-specific compliance wording with the TechnoAdviser team.
export const DATA_SCRAPING_PAGES: Record<DataScrapingSlug, DataScrapingPageData> = {
  "web-scraping": {
    slug: "web-scraping",
    title: "Web Scraping Services",
    shortTitle: "Web Scraping",
    metaTitle: "Web Scraping Services | Structured Web Data Extraction — TechnoAdviser",
    metaDescription:
      "Reliable web scraping services for product catalogs, pricing, and public listings from static and dynamic websites, delivered clean in CSV, JSON, or APIs.",
    badge: "Data Engineering · Automated Extraction",
    accentTag: "Structured Web Data",
    lead: "Turn public web pages into clean, structured datasets. We build maintainable crawlers for product catalogs, pricing, and directory listings with scheduled delivery in CSV, JSON, or direct API feeds.",
    inquiryService: "Data Scraping & Analytics",
    heroVideo: "/videos/digital_marketing.mp4",
    heroVisual: "/client/hero/technoadviser-hero-data-scraping.png",
    heroVisualAlt: "Automated web scraping and structured data extraction visual",
    overviewTitle: "Accurate Web Data Collection Without Manual Copy-Paste",
    overviewParagraphs: [
      "Manual data collection slows down pricing research, catalog updates, and market tracking. Our web scraping pipelines extract structured fields from public web pages on a predictable schedule.",
      "Every pipeline includes schema validation, deduplication, and formatting checks so your team receives ready-to-use datasets rather than raw HTML.",
    ],
    complianceNotice: {
      title: "Responsible Data Collection",
      text: "We collect publicly available web data responsibly by respecting website terms of service, robots directives, rate limits, access controls, and applicable privacy regulations.",
    },
    keyFeaturesTitle: "Key Features of Our Web Scraping Pipelines",
    keyFeatures: [
      {
        icon: "search",
        title: "Product, Price & Listing Extraction",
        description:
          "Capture SKUs, variants, stock status, pricing tiers, categories, and public directory attributes in consistent schemas.",
      },
      {
        icon: "code",
        title: "Dynamic JavaScript Rendering",
        description:
          "Handle single-page applications, infinite scroll, pagination, and interactive filters using headless browser automation.",
      },
      {
        icon: "clock",
        title: "Scheduled & Incremental Crawls",
        description:
          "Run hourly, daily, or weekly jobs that detect newly added or updated records without re-processing unchanged pages.",
      },
      {
        icon: "check-circle",
        title: "Data Cleaning & Normalization",
        description:
          "Strip HTML noise, standardize currencies and dates, deduplicate entries, and validate required fields before export.",
      },
      {
        icon: "file-spreadsheet",
        title: "Flexible Delivery Formats",
        description:
          "Receive structured outputs as CSV, Excel, JSON, SQL dumps, cloud storage syncs, or authenticated REST webhook pushes.",
      },
      {
        icon: "refresh",
        title: "Layout Change Monitoring",
        description:
          "Automated schema checks alert our engineers when target markup changes so parsers are updated promptly.",
      },
    ],
    servicesOfferedTitle: "Web Scraping Services We Offer",
    servicesOffered: [
      {
        num: "01",
        icon: "globe",
        title: "E-Commerce Catalog & Price Monitoring",
        summary: "Track public product listings, pricing movements, and stock availability.",
        bullets: [
          "Product titles, descriptions, specifications, and public image URLs",
          "Price, discount, and availability snapshots on custom schedules",
          "Category and brand-level normalization for comparison sheets",
        ],
      },
      {
        num: "02",
        icon: "database",
        title: "Public Directory & Listing Aggregation",
        summary: "Consolidate fragmented public listings into searchable internal databases.",
        bullets: [
          "Business directories, real estate portals, and job board listings",
          "Address, category, and metadata standardization",
          "Duplicate detection across multiple public sources",
        ],
      },
      {
        num: "03",
        icon: "workflow",
        title: "API & Database Feed Integration",
        summary: "Deliver extracted records directly into your internal tools.",
        bullets: [
          "Automated S3, Google Cloud, SFTP, or webhook delivery",
          "Direct PostgreSQL, MySQL, or REST API ingestion",
          "Run logs and row-count audit summaries",
        ],
      },
    ],
    processTitle: "How Our Web Scraping Process Works",
    processSteps: [
      {
        step: "01",
        title: "Source & Compliance Review",
        description:
          "We review target URLs, public accessibility, robots/terms constraints, and your required output fields.",
      },
      {
        step: "02",
        title: "Crawler & Parser Build",
        description:
          "Engineers build modular extractors tuned for static HTML or JavaScript-rendered pages.",
      },
      {
        step: "03",
        title: "Cleaning & QA Validation",
        description:
          "Sample datasets are verified for completeness, encoding, deduplication, and field types.",
      },
      {
        step: "04",
        title: "Scheduled Delivery & Support",
        description:
          "Pipelines run on your schedule with automated alerts and parser maintenance.",
      },
    ],
    toolsTitle: "Tools & Technologies",
    // TODO: Confirm final Web Scraping tools with client
    tools: [
      { name: "Python", category: "Core Runtime", icon: "code", color: "#0D9488" },
      { name: "Scrapy", category: "Crawl Framework", icon: "globe", color: "#F26A1B" },
      { name: "Playwright", category: "Dynamic Rendering", icon: "cpu", color: "#2563EB" },
      { name: "pandas", category: "Data Cleaning", icon: "file-spreadsheet", color: "#0F1B4D" },
      { name: "PostgreSQL", category: "Structured Storage", icon: "database", color: "#0284C7" },
    ],
    industries: [
      {
        label: "Retail & E-Commerce",
        text: "Monitor public catalog assortments, product specs, and pricing trends.",
      },
      {
        label: "Real Estate & Travel",
        text: "Aggregate public property listings, amenities, and regional availability.",
      },
      {
        label: "Recruitment & HR",
        text: "Collect public job postings and skill demand signals across regions.",
      },
      {
        label: "Market Research",
        text: "Build structured datasets from public reviews, news, and directories.",
      },
    ],
    useCases: [
      {
        label: "Competitor Price Tracking",
        text: "Daily CSV or JSON feeds comparing public SKU pricing.",
      },
      {
        label: "Catalog Enrichment",
        text: "Fill missing attributes from authorized manufacturer portals.",
      },
      {
        label: "Directory Consolidation",
        text: "Merge multiple public listing sources into one clean schema.",
      },
      {
        label: "Scheduled Market Snapshots",
        text: "Archive historical pricing and availability for trend analysis.",
      },
    ],
    whyChoose: [
      {
        icon: "shield",
        title: "Compliance-First Engineering",
        text: "Every project starts with a public-access and terms check before writing code.",
      },
      {
        icon: "check-circle",
        title: "Clean, Validated Output",
        text: "Strict schema checks eliminate broken rows, HTML artifacts, and duplicates.",
      },
      {
        icon: "clock",
        title: "Predictable Schedules",
        text: "Automated retries and monitoring keep recurring deliveries dependable.",
      },
      {
        icon: "code",
        title: "Custom Delivery Endpoints",
        text: "Export to spreadsheets, cloud buckets, or directly into your existing API.",
      },
    ],
    faqs: [
      {
        question: "What output formats can you deliver?",
        answer:
          "We deliver structured data in CSV, Excel (XLSX), JSON, XML, SQL tables, or directly to your REST API / cloud storage bucket.",
      },
      {
        question: "Can you extract data from JavaScript-heavy websites?",
        answer:
          "Yes. For dynamic pages that load content asynchronously, we use headless browser automation such as Playwright alongside lightweight HTTP parsers.",
      },
      {
        question: "How do you handle website layout changes?",
        answer:
          "Our pipelines validate expected fields on every run and notify our team if a page structure shifts so selectors can be updated quickly.",
      },
      {
        question: "Do you scrape private or login-gated data?",
        answer:
          "No. We focus strictly on publicly accessible data or systems where you hold explicit written authorization, always respecting access controls and privacy laws.",
      },
    ],
    relatedSlugs: ["app-scraping", "data-mapping", "data-analytics"],
  },

  "app-scraping": {
    slug: "app-scraping",
    title: "App Scraping Services",
    shortTitle: "App Scraping",
    metaTitle: "App Scraping Services | Authorised Mobile App Data Pipelines — TechnoAdviser",
    metaDescription:
      "Collect structured data from mobile apps through authorised or public APIs with schema normalization and automated change monitoring.",
    badge: "Mobile Data · Authorised APIs",
    accentTag: "Mobile App Data",
    lead: "Capture structured mobile app data through authorised or public APIs. We normalize nested responses into clean tables and monitor app updates so your data feeds stay reliable.",
    inquiryService: "Data Scraping & Analytics",
    heroVideo: "/videos/mobile_application.mp4",
    heroVisual: "/client/hero/technoadviser-hero-mobile-apps.png",
    heroVisualAlt: "Mobile application data collection and structured analytics interface",
    overviewTitle: "Reliable Mobile App Data via Authorised & Public Endpoints",
    overviewParagraphs: [
      "Important product, store listing, and catalog data often lives inside mobile ecosystems or their public APIs. We build structured pipelines that collect and normalize those records cleanly.",
      "Rather than brittle screen-scraping scripts, we prioritize documented, public, or partner-authorised API endpoints with automated schema monitoring.",
    ],
    complianceNotice: {
      title: "Responsible Mobile Data Collection",
      text: "We collect mobile app data responsibly through authorised or public APIs only, respecting platform terms, authentication boundaries, access controls, and applicable privacy laws.",
    },
    keyFeaturesTitle: "Key Features of Our App Data Pipelines",
    keyFeatures: [
      {
        icon: "smartphone",
        title: "Authorised & Public API Collection",
        description:
          "Connect cleanly to documented public endpoints, store listing feeds, or partner-authorised mobile APIs.",
      },
      {
        icon: "layers",
        title: "Nested JSON Normalization",
        description:
          "Flatten deeply nested mobile payloads into clean relational tables, CSVs, or typed JSON schemas.",
      },
      {
        icon: "refresh",
        title: "App & Schema Change Monitoring",
        description:
          "Automated diff checks flag endpoint version changes or missing fields before downstream reports break.",
      },
      {
        icon: "clock",
        title: "Scheduled Sync & Pagination",
        description:
          "Handle cursor-based pagination, rate-limit backoff, and incremental updates on a dependable schedule.",
      },
      {
        icon: "shield",
        title: "Privacy & Access Respect",
        description:
          "No bypassing of authentication, DRM, or private user data — strictly public or authorised datasets.",
      },
      {
        icon: "database",
        title: "Warehouse & Webhook Ready",
        description:
          "Push clean records directly into PostgreSQL, BigQuery-ready files, or your internal REST endpoints.",
      },
    ],
    servicesOfferedTitle: "App Scraping Services We Offer",
    servicesOffered: [
      {
        num: "01",
        icon: "smartphone",
        title: "Public App Store & Listing Feeds",
        summary: "Track public app metadata, categories, release notes, and public reviews.",
        bullets: [
          "Public version history, ratings summaries, and category rankings",
          "Structured multilingual listing snapshots",
          "Clean CSV/JSON exports for product teams",
        ],
      },
      {
        num: "02",
        icon: "code",
        title: "Authorised Mobile API Ingestion",
        summary: "Extract and standardize data from mobile backends you are authorised to query.",
        bullets: [
          "REST and GraphQL pagination with respectful rate limiting",
          "Token-safe integration using client-provided credentials",
          "Automated retry and partial-failure recovery",
        ],
      },
      {
        num: "03",
        icon: "check-circle",
        title: "QA & Regression Monitoring",
        summary: "Verify that mobile catalog feeds match expected schemas after app releases.",
        bullets: [
          "Field-level schema validation on every sync",
          "Instant alerts when response shapes change",
          "Historical comparison logs for engineering teams",
        ],
      },
    ],
    processTitle: "Our App Data Collection Workflow",
    processSteps: [
      {
        step: "01",
        title: "Authorization & Scope Check",
        description:
          "Confirm public endpoint availability or client authorization, rate limits, and target fields.",
      },
      {
        step: "02",
        title: "Connector & Schema Design",
        description:
          "Build resilient API clients and map nested JSON payloads to clean relational columns.",
      },
      {
        step: "03",
        title: "Monitoring & Error Handling",
        description:
          "Add schema assertions, backoff rules, and alerts for mobile API or version changes.",
      },
      {
        step: "04",
        title: "Automated Delivery",
        description:
          "Deliver clean outputs on your preferred cadence via files, database sync, or webhooks.",
      },
    ],
    toolsTitle: "Tools & Technologies",
    // TODO: Confirm final App Scraping tools with client
    tools: [
      { name: "Python", category: "Pipeline Runtime", icon: "code", color: "#0D9488" },
      { name: "HTTPX / REST", category: "API Clients", icon: "globe", color: "#2563EB" },
      { name: "GraphQL", category: "Typed Queries", icon: "layers", color: "#F26A1B" },
      { name: "pandas", category: "Normalization", icon: "file-spreadsheet", color: "#0F1B4D" },
      { name: "JSON Schema", category: "Change Monitoring", icon: "shield", color: "#0284C7" },
    ],
    industries: [
      {
        label: "Mobile Commerce",
        text: "Sync authorised mobile catalog availability and pricing across channels.",
      },
      {
        label: "SaaS & Product Teams",
        text: "Monitor public app store release notes and user feedback themes.",
      },
      {
        label: "Logistics & Delivery",
        text: "Aggregate authorised service-area and hub status feeds.",
      },
      {
        label: "Media & Entertainment",
        text: "Track public content listings and regional catalog metadata.",
      },
    ],
    useCases: [
      {
        label: "Public App Store Intelligence",
        text: "Structured tracking of public app updates and review categories.",
      },
      {
        label: "Partner Feed Synchronization",
        text: "Scheduled pulls from authorised partner mobile APIs.",
      },
      {
        label: "Payload Change Alerts",
        text: "Detect breaking schema changes immediately after app updates.",
      },
      {
        label: "Cross-Platform Data Unification",
        text: "Combine iOS and Android public feed data into one clean table.",
      },
    ],
    whyChoose: [
      {
        icon: "shield",
        title: "Authorised & Compliant",
        text: "We work strictly within public endpoints and client-authorised APIs.",
      },
      {
        icon: "refresh",
        title: "Proactive Change Detection",
        text: "Schema monitors catch mobile API shifts before they disrupt your workflow.",
      },
      {
        icon: "layers",
        title: "Clean Relational Output",
        text: "Complex nested JSON is flattened into intuitive, ready-to-query tables.",
      },
      {
        icon: "clock",
        title: "Dependable Scheduling",
        text: "Respectful rate limiting and retries keep recurring syncs stable.",
      },
    ],
    faqs: [
      {
        question: "How do you collect data from mobile apps?",
        answer:
          "We collect mobile app data through public endpoints or APIs where you have explicit authorization, then normalize and validate the responses into structured outputs.",
      },
      {
        question: "What happens if an app updates its API response?",
        answer:
          "Our pipelines run schema checks on each execution and alert our engineers immediately if fields are renamed, removed, or restructured.",
      },
      {
        question: "Do you bypass app security or collect private user data?",
        answer:
          "No. We never bypass access controls, encryption, or authentication gates, and we never collect private personal data.",
      },
      {
        question: "Can the extracted data feed directly into our CRM or ERP?",
        answer:
          "Yes. We can pair App Scraping with Data Mapping to transform fields directly into your target system's schema.",
      },
    ],
    relatedSlugs: ["web-scraping", "data-mapping", "data-analytics"],
  },

  "data-mapping": {
    slug: "data-mapping",
    title: "Data Mapping Services",
    shortTitle: "Data Mapping",
    metaTitle: "Data Mapping Services | Schema Transformation & System Integration — TechnoAdviser",
    metaDescription:
      "Source-to-target data mapping, transformation rules, validation, and clean migration pipelines for ERP, CRM, and eCommerce integrations.",
    badge: "Data Integration · Schema Design",
    accentTag: "Clean Data Pipelines",
    lead: "Bridge disconnected systems with precision. We design source-to-target field mappings, transformation rules, and validation checks for seamless migrations and ongoing integrations.",
    inquiryService: "Data Scraping & Analytics",
    heroVideo: "/videos/web_development.mp4",
    heroVisual: "/client/hero/technoadviser-hero-web-dev.png",
    heroVisualAlt: "Source-to-target data mapping and system integration workflow",
    overviewTitle: "Turn Mismatched Schemas Into One Reliable Data Flow",
    overviewParagraphs: [
      "Every business outgrows manual spreadsheet imports between ERP, CRM, eCommerce, and legacy databases. Inconsistent column names, date formats, and duplicate IDs quickly corrupt reporting.",
      "Our data mapping engineers document exact source-to-target specifications, build automated transformation pipelines, and verify every record with strict validation rules.",
    ],
    keyFeaturesTitle: "Key Features of Our Data Mapping Solutions",
    keyFeatures: [
      {
        icon: "git-merge",
        title: "Source-to-Target Field Mapping",
        description:
          "Clear mapping matrices documenting every source column, target field, fallback value, and lookup rule.",
      },
      {
        icon: "workflow",
        title: "Automated Type & Format Transforms",
        description:
          "Standardize dates, currencies, units, phone numbers, and multi-value tags across incompatible systems.",
      },
      {
        icon: "check-circle",
        title: "Pre-Load Validation & Quarantine",
        description:
          "Catch missing required fields, broken foreign keys, and duplicates before bad records reach production.",
      },
      {
        icon: "database",
        title: "Zero-Surprise Legacy Migrations",
        description:
          "Run dry-run test loads, reconciliation counts, and rollback-safe batches when moving off legacy platforms.",
      },
      {
        icon: "zap",
        title: "Real-Time & Batch Integrations",
        description:
          "Support both scheduled ETL batches and event-driven API/webhook transformations.",
      },
      {
        icon: "file-spreadsheet",
        title: "Audit Trails & Reconciliation",
        description:
          "Row-level transformation logs make it easy to trace any target record back to its original source.",
      },
    ],
    servicesOfferedTitle: "Data Mapping Services We Offer",
    servicesOffered: [
      {
        num: "01",
        icon: "layers",
        title: "Schema Discovery & Mapping Blueprints",
        summary: "Audit source and target structures to eliminate ambiguity before coding.",
        bullets: [
          "Field-by-field data dictionary and lineage documentation",
          "Handling of nullable fields, defaults, and lookup tables",
          "Edge-case rules for merged or split columns",
        ],
      },
      {
        num: "02",
        icon: "git-merge",
        title: "Data Transformation & Cleansing",
        summary: "Convert raw exports into clean, target-ready records automatically.",
        bullets: [
          "UTF-8 encoding cleanup, trimming, and regex standardization",
          "SKU, customer ID, and category taxonomy normalization",
          "Deduplication and conflict-resolution rules",
        ],
      },
      {
        num: "03",
        icon: "database",
        title: "System Migration & Ongoing Sync",
        summary: "Connect ERPs, CRMs, storefronts, and warehouses reliably.",
        bullets: [
          "One-time historical migrations with count reconciliation",
          "Scheduled CSV, XML, JSON, or REST API sync jobs",
          "Quarantine reports for records needing manual review",
        ],
      },
    ],
    processTitle: "Our Data Mapping Delivery Process",
    processSteps: [
      {
        step: "01",
        title: "Schema Audit",
        description:
          "Inspect sample exports and API schemas from both source and destination systems.",
      },
      {
        step: "02",
        title: "Mapping Specification",
        description:
          "Define exact field rules, lookups, and validation checks for your team to sign off.",
      },
      {
        step: "03",
        title: "Pipeline & Dry-Run QA",
        description:
          "Run transformations in staging and verify row counts, types, and edge cases.",
      },
      {
        step: "04",
        title: "Cutover & Monitoring",
        description:
          "Execute production migration or scheduled sync with full audit logs.",
      },
    ],
    toolsTitle: "Tools & Technologies",
    // TODO: Confirm final Data Mapping tools with client
    tools: [
      { name: "Python", category: "ETL Scripting", icon: "code", color: "#0D9488" },
      { name: "pandas", category: "Transformations", icon: "file-spreadsheet", color: "#0F1B4D" },
      { name: "SQL", category: "Relational Mapping", icon: "database", color: "#2563EB" },
      { name: "JSON / XML", category: "Schema Adapters", icon: "layers", color: "#F26A1B" },
      { name: "REST Webhooks", category: "Live Sync", icon: "zap", color: "#0284C7" },
    ],
    industries: [
      {
        label: "E-Commerce & Wholesale",
        text: "Map supplier feeds (CSV/XML/API) into storefront product schemas.",
      },
      {
        label: "Manufacturing & ERP",
        text: "Align inventory, BOM, and order records across accounting and warehouse tools.",
      },
      {
        label: "Healthcare & Clinics",
        text: "Standardize structured administrative exports during system upgrades.",
      },
      {
        label: "Finance & Operations",
        text: "Reconcile multi-source billing and ledger formats into unified reporting tables.",
      },
    ],
    useCases: [
      {
        label: "Platform Migration",
        text: "Move historical customers, orders, and catalogs cleanly to a new system.",
      },
      {
        label: "Supplier Feed Onboarding",
        text: "Normalize dozens of vendor spreadsheet formats into one catalog import.",
      },
      {
        label: "CRM-to-ERP Sync",
        text: "Keep accounts, invoices, and statuses aligned without duplicate entry.",
      },
      {
        label: "Pre-Analytics Preparation",
        text: "Join and standardize fragmented exports before feeding BI dashboards.",
      },
    ],
    whyChoose: [
      {
        icon: "check-circle",
        title: "Zero-Guesswork Documentation",
        text: "Every transformation rule is documented clearly before a single record moves.",
      },
      {
        icon: "shield",
        title: "Validation Before Import",
        text: "Bad or incomplete rows are isolated safely instead of corrupting live tables.",
      },
      {
        icon: "workflow",
        title: "Reusable Pipelines",
        text: "Built to run cleanly once for migration or repeatedly on a schedule.",
      },
      {
        icon: "git-merge",
        title: "Handles Messy Real-World Data",
        text: "Designed for inconsistent encodings, nested JSON, and multi-format vendor files.",
      },
    ],
    faqs: [
      {
        question: "What file and system formats can you map between?",
        answer:
          "We map across CSV, Excel, JSON, XML, SQL databases (MySQL, PostgreSQL), and REST/GraphQL APIs for ERPs, CRMs, and eCommerce platforms.",
      },
      {
        question: "How do you prevent data loss during a migration?",
        answer:
          "We run staging dry runs, verify row counts and checksums, keep source backups untouched, and isolate any invalid records in a review log.",
      },
      {
        question: "Can you combine multiple vendor spreadsheets into one format?",
        answer:
          "Yes. We build per-vendor mapping profiles that normalize different column names, units, and categories into your single target schema.",
      },
      {
        question: "Do you provide ongoing sync after the initial mapping?",
        answer:
          "Yes. Mapping pipelines can be deployed as scheduled batch jobs or API-triggered workflows.",
      },
    ],
    relatedSlugs: ["web-scraping", "app-scraping", "data-analytics"],
  },

  "data-analytics": {
    slug: "data-analytics",
    title: "Data Analytics Services",
    shortTitle: "Data Analytics",
    metaTitle: "Data Analytics Services | Dashboards, Reporting & Insights — TechnoAdviser",
    metaDescription:
      "Data preparation, interactive KPI dashboards, automated reporting, and trend & forecast analysis to turn business data into clear decisions.",
    badge: "Business Intelligence · Insights",
    accentTag: "Actionable Insights",
    lead: "Turn raw operational data into clear decisions. We handle data preparation, interactive KPI dashboards, automated reporting, and trend analysis tailored to your business goals.",
    inquiryService: "Data Scraping & Analytics",
    heroVideo: "/videos/digital_marketing.mp4",
    heroVisual: "/client/hero/technoadviser-hero-digital-marketing.png",
    heroVisualAlt: "Business intelligence dashboards and data analytics metrics visual",
    overviewTitle: "Clear Dashboards and Reliable Metrics Without Spreadsheet Chaos",
    overviewParagraphs: [
      "Growing teams often spend hours each week stitching together spreadsheets from sales, marketing, inventory, and finance — only to end up with conflicting numbers.",
      "We build clean data preparation pipelines and intuitive dashboards so leadership and operations teams always see accurate, up-to-date KPIs in one place.",
    ],
    keyFeaturesTitle: "Key Features of Our Data Analytics Solutions",
    keyFeatures: [
      {
        icon: "database",
        title: "Automated Data Preparation",
        description:
          "Clean, join, and model records from databases, spreadsheets, and APIs into an analytics-ready layer.",
      },
      {
        icon: "bar-chart",
        title: "Interactive KPI Dashboards",
        description:
          "Drill down by region, product, channel, or time period with fast, visual executive and team views.",
      },
      {
        icon: "clock",
        title: "Automated Scheduled Reporting",
        description:
          "Replace manual weekly exports with scheduled refreshes and concise summary reports.",
      },
      {
        icon: "trending-up",
        title: "Trend & Forecast Analysis",
        description:
          "Spot seasonality, cohort retention shifts, margin changes, and demand trajectories early.",
      },
      {
        icon: "pie-chart",
        title: "Single Source of Truth Metrics",
        description:
          "Standardized KPI definitions ensure finance, sales, and operations measure performance consistently.",
      },
      {
        icon: "shield",
        title: "Role-Based Access & Security",
        description:
          "Share the right dashboards with executives, managers, and clients with clean access boundaries.",
      },
    ],
    servicesOfferedTitle: "Data Analytics Services We Offer",
    servicesOffered: [
      {
        num: "01",
        icon: "workflow",
        title: "Data Cleaning & Warehouse Modeling",
        summary: "Unify scattered CSVs, SQL databases, and SaaS exports into clean tables.",
        bullets: [
          "Deduplication, currency alignment, and date-dimension modeling",
          "SQL views and materialized summary tables for fast queries",
          "Repeatable ETL refreshes with data-quality checks",
        ],
      },
      {
        num: "02",
        icon: "bar-chart",
        title: "Executive & Operational Dashboards",
        summary: "Custom visual dashboards designed around the decisions your team makes daily.",
        bullets: [
          "Sales pipeline, revenue, and product-margin tracking",
          "Inventory turnover, fulfillment speed, and support SLAs",
          "Marketing funnel and campaign attribution views",
        ],
      },
      {
        num: "03",
        icon: "trending-up",
        title: "Trend, Cohort & Forecast Reporting",
        summary: "Move beyond rear-view reporting to understand what is changing and why.",
        bullets: [
          "Month-over-month and seasonal trend decomposition",
          "Customer cohort retention and repeat-purchase analysis",
          "Baseline demand and capacity forecasting models",
        ],
      },
    ],
    processTitle: "How We Deliver Analytics Projects",
    processSteps: [
      {
        step: "01",
        title: "KPI & Source Discovery",
        description:
          "Align on the exact business questions, metric formulas, and data sources.",
      },
      {
        step: "02",
        title: "Data Preparation Layer",
        description:
          "Clean, join, and validate raw inputs into reliable analytics tables.",
      },
      {
        step: "03",
        title: "Dashboard & Report Build",
        description:
          "Design clear charts, filters, and drill-downs tested against source totals.",
      },
      {
        step: "04",
        title: "Rollout & Team Handover",
        description:
          "Configure automated refreshes, access permissions, and concise documentation.",
      },
    ],
    toolsTitle: "Tools & Technologies",
    // TODO: Confirm final Data Analytics tools with client
    tools: [
      { name: "SQL", category: "Data Modeling", icon: "database", color: "#2563EB" },
      { name: "Python", category: "Prep & Forecasting", icon: "code", color: "#0D9488" },
      { name: "pandas", category: "Data Processing", icon: "file-spreadsheet", color: "#0F1B4D" },
      { name: "Power BI", category: "BI Dashboards", icon: "bar-chart", color: "#F26A1B" },
      { name: "PostgreSQL", category: "Analytics Store", icon: "layers", color: "#0284C7" },
    ],
    industries: [
      {
        label: "E-Commerce & Retail",
        text: "Track SKU velocity, basket size, returns, and channel profitability.",
      },
      {
        label: "SaaS & Technology",
        text: "Monitor activation, usage cohorts, churn signals, and support response times.",
      },
      {
        label: "Supply Chain & Logistics",
        text: "Analyze stock aging, lead times, and on-time delivery performance.",
      },
      {
        label: "Service Businesses",
        text: "Measure utilization, project margins, and lead-to-close conversion.",
      },
    ],
    useCases: [
      {
        label: "Executive KPI Cockpit",
        text: "One live view of revenue, pipeline, and operational health.",
      },
      {
        label: "Automated Weekly Reports",
        text: "Eliminate manual Friday spreadsheet compilation.",
      },
      {
        label: "Inventory & Demand Insights",
        text: "Identify fast-moving SKUs and seasonal reorder windows.",
      },
      {
        label: "Multi-Channel Attribution",
        text: "Compare campaign performance alongside actual closed sales.",
      },
    ],
    whyChoose: [
      {
        icon: "pie-chart",
        title: "Decision-Focused Design",
        text: "Clean charts built to answer real questions — never cluttered vanity metrics.",
      },
      {
        icon: "check-circle",
        title: "Verified Against Source Data",
        text: "Every dashboard metric is reconciled against your underlying records.",
      },
      {
        icon: "workflow",
        title: "End-to-End Pipeline Ownership",
        text: "From messy raw CSVs or scraped feeds to polished visual dashboards.",
      },
      {
        icon: "trending-up",
        title: "Built to Scale With You",
        text: "Modular SQL and Python layers adapt easily as you add new data sources.",
      },
    ],
    faqs: [
      {
        question: "Can you build dashboards from spreadsheets and multiple databases?",
        answer:
          "Yes. We combine Excel/CSV exports, SQL databases, and SaaS APIs into one unified data model before building your dashboards.",
      },
      {
        question: "Which BI tools do you support?",
        answer:
          "We commonly deliver in Power BI, Looker Studio, or custom React/web dashboards depending on your team's existing stack.",
      },
      {
        question: "How often can our analytics data refresh?",
        answer:
          "Refreshes can be scheduled hourly, daily, or weekly based on your data volume and reporting needs.",
      },
      {
        question: "Can Web Scraping or Data Mapping feed directly into Data Analytics?",
        answer:
          "Yes. Our scraping, mapping, and analytics pipelines are designed to connect seamlessly end-to-end.",
      },
    ],
    relatedSlugs: ["web-scraping", "app-scraping", "data-mapping"],
  },
};
