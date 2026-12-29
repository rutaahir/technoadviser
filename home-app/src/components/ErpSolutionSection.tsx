
import React, { useMemo, useState } from "react";
import { ArrowRight, Check, Play, X } from "lucide-react";
import solutionsDataRaw from "../data/solutionsData.json";

interface ErpBullet {
  label: string;
  text: string;
}

interface ErpModule {
  title: string;
  summary?: string;
  bullets: ErpBullet[];
}

interface SolutionContent {
  badge: string;
  title: string;
  intro: string;
  sections: ErpModule[];
}

const SOLUTIONS_DATA = solutionsDataRaw as Record<string, SolutionContent>;

const SOLUTION_ALIASES: Record<string, string> = {
  "corporate-website": "corporate-websites",
  "salon-management": "saloon-management",
  "tours-travel-management": "tours-and-travel-management",
};

const ERP_MODULES: ErpModule[] = [
  {
    title: "Financial Management",
    summary:
      "Accounting: Manage accounts payable (AP), accounts receivable (AR), general ledger (GL), and chart of accounts (COA).",
    bullets: [
      { label: "Invoicing", text: "Create, send, and track invoices, ensuring timely payments and accurate billing." },
      { label: "Expense Tracking", text: "Monitor company expenses across departments, categories, and projects, and integrate with financial reporting." },
      { label: "Tax Management", text: "Handle tax calculations, reports, and regulatory compliance for various jurisdictions." },
      { label: "Financial Reporting", text: "Generate profit & loss (P&L) statements, balance sheets, cash flow reports, and more." },
      { label: "Budgeting & Forecasting", text: "Plan and track budgets, forecasts, and variances to optimize spending and ensure financial health." },
    ],
  },
  {
    title: "Human Resources (HR) Management",
    summary:
      "Employee Information: Maintain records of employee profiles, roles, contact details, and employment history.",
    bullets: [
      { label: "Payroll Management", text: "Calculate employee salaries, manage deductions, tax withholdings, and generate payslips." },
      { label: "Leave Management", text: "Track employee leave balances (vacation, sick leave) and automate approval workflows for leave requests." },
      { label: "Attendance Tracking", text: "Monitor employee attendance, working hours, and overtime." },
      { label: "Recruitment & Onboarding", text: "Manage job postings, recruitment processes, interview schedules, and new employee onboarding." },
      { label: "Performance Management", text: "Track employee performance, set goals, conduct appraisals, and manage training programs." },
    ],
  },
  {
    title: "Inventory and Warehouse Management",
    summary:
      "Inventory Control: Track product quantities, locations, and movement within warehouses and across supply chains.",
    bullets: [
      { label: "Stock Alerts", text: "Set thresholds for low stock levels and automate reorder notifications." },
      { label: "Warehouse Operations", text: "Manage incoming goods, storage, order picking, packing, and dispatch." },
      { label: "Barcoding and Scanning", text: "Integrate barcode scanning to facilitate fast product identification, stock audits, and inventory management." },
      { label: "Stock Valuation", text: "Calculate the value of inventory in real-time, considering stock levels and current prices." },
      { label: "Order Fulfillment", text: "Manage order picking, packaging, and shipping processes, ensuring timely order deliveries." },
    ],
  },
  {
    title: "Business Intelligence and Reporting",
    summary:
      "Custom Reports: Create and customize reports to analyze specific aspects of business operations such as financials, sales, or HR.",
    bullets: [
      { label: "Forecasting and Predictive Analytics", text: "Use AI and machine learning to forecast trends in sales, inventory, and demand." },
      { label: "KPIs and Metrics", text: "Monitor business KPIs across different departments (sales, HR, manufacturing) to assess overall performance." },
      { label: "Data Integration", text: "Integrate data from other systems or third-party applications for more comprehensive reporting." },
    ],
  },
  {
    title: "Compliance and Risk Management",
    summary:
      "Regulatory Compliance: Ensure adherence to industry-specific regulations, including finance, tax, labor laws, and environmental standards.",
    bullets: [
      { label: "Risk Assessment", text: "Identify potential risks in various areas of the business, including supply chain, financials, and operations, and track mitigation actions." },
      { label: "Audit Trails", text: "Maintain logs of all system activities to facilitate audits and trace any unauthorized changes or actions." },
      { label: "Legal Compliance", text: "Manage contracts, agreements, and legal obligations to ensure the business is operating within the law." },
    ],
  },
  {
    title: "Security and User Management",
    summary:
      "User Authentication and Authorization: Implement secure login procedures, including multi-factor authentication (MFA).",
    bullets: [
      { label: "Role-Based Access Control (RBAC)", text: "Define and control user roles, ensuring employees only have access to relevant data." },
      { label: "Data Encryption", text: "Ensure data encryption for all sensitive business information both at rest and in transit." },
      { label: "Backup & Disaster Recovery", text: "Implement automatic data backups and a disaster recovery plan to safeguard business operations." },
    ],
  },
  {
    title: "Customer and Vendor Portal",
    summary:
      "Customer Portal: Provide customers with a self-service portal to place orders, track shipments, view invoices, and manage their accounts.",
    bullets: [
      { label: "Vendor Portal", text: "Enable suppliers and vendors to access their purchase orders, invoices, and payments, streamlining communication." },
      { label: "Real-Time Communication", text: "Allow customers and vendors to communicate with your team regarding issues like orders, payments, and delivery." },
    ],
  },
  {
    title: "Integration with Third-Party Applications",
    summary:
      "API Integrations: Enable integration with third-party applications such as CRM systems, payment gateways, marketing tools, and external reporting platforms.",
    bullets: [
      { label: "ERP-to-ERP Communication", text: "Integrate with other ERP systems or legacy systems if the business uses multiple platforms." },
      { label: "Multi-Platform Support", text: "Connect web, mobile, and warehouse tools seamlessly under one unified data layer." },
      { label: "Seamless Integration", text: "Synchronize real-time workflows across external software without manual data entry." },
    ],
  },
  {
    title: "Dashboard & Analytics",
    summary:
      "Customizable Dashboard: Provides a real-time overview of key performance indicators (KPIs), business metrics, and insights.",
    bullets: [
      { label: "Data Visualization", text: "Generate reports and visual graphs (bar charts, pie charts, etc.) to present key business data (sales trends, financial health, etc.)." },
      { label: "Real-Time Analytics", text: "View live updates on inventory, orders, finances, and customer data, helping management make informed decisions." },
    ],
  },
  {
    title: "Sales and Customer Relationship Management (CRM)",
    summary:
      "Sales Pipeline: Track sales opportunities, leads, and pipeline stages from prospecting to closing deals.",
    bullets: [
      { label: "Customer Database", text: "Maintain a comprehensive database of customer profiles, contact details, preferences, and order history." },
      { label: "Order Management", text: "Process sales orders, manage order statuses, invoicing, and delivery tracking." },
      { label: "Customer Support", text: "Integrate customer support ticketing, complaints, and feedback management." },
      { label: "Sales Reporting", text: "Generate sales reports, analyze trends, and monitor performance against targets." },
      { label: "Quotations and Proposals", text: "Create and send quotes or proposals to clients and track approval statuses." },
      { label: "Marketing Automation", text: "Automate marketing tasks like email campaigns, social media posts, and customer segmentation." },
    ],
  },
  {
    title: "Manufacturing and Production Management",
    summary:
      "Bill of Materials (BOM): Create and manage bills of materials for products, specifying raw materials, components, and quantities required.",
    bullets: [
      { label: "Production Planning", text: "Schedule and allocate resources for production, ensuring that timelines and quality standards are met." },
      { label: "Work Orders", text: "Track work orders for manufacturing, including progress, completion status, and resource allocation." },
      { label: "Production Reporting", text: "Generate reports on production performance, efficiency, and quality." },
      { label: "Material Requirements Planning (MRP)", text: "Automatically calculate and manage raw material requirements to support production." },
      { label: "Production Inventory Management", text: "Track raw materials, work-in-progress, and finished goods inventory." },
    ],
  },
  {
    title: "Procurement and Supplier Management",
    summary:
      "Supplier Database: Store supplier contact information, contract details, and product catalogs.",
    bullets: [
      { label: "Purchase Orders", text: "Create and manage purchase orders, track order statuses, and monitor supplier delivery times." },
      { label: "Supplier Evaluation", text: "Track supplier performance, quality, and delivery timelines to optimize procurement." },
      { label: "Procurement Planning", text: "Forecast material requirements and plan purchases based on sales forecasts or production schedules." },
      { label: "Vendor Invoicing and Payments", text: "Manage supplier invoices and payments, ensuring timely financial settlements." },
    ],
  },
  {
    title: "Project Management",
    summary:
      "Project Planning: Create and manage project timelines, tasks, milestones, and resource allocation.",
    bullets: [
      { label: "Task Management", text: "Assign tasks, track progress, set deadlines, and monitor completion for individual projects." },
      { label: "Resource Management", text: "Allocate human resources, equipment, and materials to specific projects and track their usage." },
      { label: "Time Tracking", text: "Track time spent on specific projects and tasks for billing and performance analysis." },
      { label: "Project Budgets and Costs", text: "Monitor project budgets, track expenses, and ensure adherence to financial constraints." },
      { label: "Collaboration Tools", text: "Provide tools for team collaboration such as file sharing, discussions, and feedback." },
    ],
  },
  {
    title: "Supply Chain Management",
    summary:
      "Supply Chain Visibility: Track and manage the flow of goods and materials across the supply chain from suppliers to customers.",
    bullets: [
      { label: "Demand Forecasting", text: "Use historical sales data and trends to predict future demand for products and optimize inventory levels." },
      { label: "Logistics Management", text: "Optimize transportation and delivery scheduling for goods from suppliers to warehouses or directly to customers." },
      { label: "Supply Chain Analytics", text: "Monitor key supply chain metrics such as lead times, delivery performance, and order fulfillment rates." },
    ],
  },
  {
    title: "Document Management",
    summary:
      "Document Storage: Centralized storage for company documents such as contracts, invoices, receipts, and employee records.",
    bullets: [
      { label: "Version Control", text: "Track versions and updates for documents to ensure the most current version is being used." },
      { label: "Access Control", text: "Set permissions for who can view, edit, or delete documents based on user roles." },
      { label: "Document Search", text: "Implement advanced search capabilities to quickly find documents by keywords, metadata, or tags." },
    ],
  },
];

export const ErpSolutionSection: React.FC<{ slug?: string }> = ({ slug = "erp" }) => {
  const [demoOpen, setDemoOpen] = useState(false);

  const activeSolution = useMemo<SolutionContent>(() => {
    const clean = slug.replace(/^\/+|\/+$/g, "").toLowerCase();
    const key = SOLUTION_ALIASES[clean] || clean;
    if (key === "erp") {
      return {
        badge: "Enterprise Solutions",
        title: "ERP",
        intro:
          "An ERP (Enterprise Resource Planning) Web App is designed to streamline and integrate key business processes across an organization, including finance, human resources, supply chain, inventory, sales, and customer management. Here are the key modules typically included in an ERP web app to support business operations.",
        sections: ERP_MODULES,
      };
    }
    return (
      SOLUTIONS_DATA[key] || {
        badge: "Enterprise Solutions",
        title: "ERP",
        intro:
          "An ERP (Enterprise Resource Planning) Web App is designed to streamline and integrate key business processes across an organization, including finance, human resources, supply chain, inventory, sales, and customer management. Here are the key modules typically included in an ERP web app to support business operations.",
        sections: ERP_MODULES,
      }
    );
  }, [slug]);

  return (
    <section id="ta-erp-page" className="ta-erp-page">
      {/* Hero Banner with Sweeping Orange Wave & Dots */}
      <div className="ta-erp-hero">
        <svg
          className="ta-erp-hero-wave"
          viewBox="0 0 820 380"
          fill="none"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="taErpWaveGrad1" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFB07A" stopOpacity="0.22" />
              <stop offset="55%" stopColor="#F26A1B" stopOpacity="0.34" />
              <stop offset="100%" stopColor="#FF8A3D" stopOpacity="0.12" />
            </linearGradient>
            <linearGradient id="taErpWaveGrad2" x1="1" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#F26A1B" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#FFD6B8" stopOpacity="0.08" />
            </linearGradient>
          </defs>
          <path
            d="M120,0 C280,140 520,210 820,40 L820,380 L0,380 C240,260 110,120 120,0 Z"
            fill="url(#taErpWaveGrad1)"
          />
          <path
            d="M420,0 C520,160 660,180 820,110 L820,330 C610,320 430,220 420,0 Z"
            fill="url(#taErpWaveGrad2)"
          />
        </svg>

        <div className="ta-erp-dots-tr" aria-hidden="true" />
        <span className="ta-erp-orb ta-erp-orb-1 ta-float-slow" aria-hidden="true" />
        <span className="ta-erp-orb ta-erp-orb-2 ta-float-alt" aria-hidden="true" />

        <div className="ta-erp-inner">
          <div data-erp-hero className="ta-erp-hero-copy">
            <div className="ta-erp-badge">
              <span className="ta-erp-badge-dot" aria-hidden="true" />
              <span>{activeSolution.badge}</span>
            </div>

            <h1 className="ta-erp-title">{activeSolution.title}</h1>

            <p className="ta-erp-lead">{activeSolution.intro}</p>

            <div className="ta-erp-hero-actions">
              <a href="/contact-us" data-magnetic className="ta-btn-primary ta-cta-glow">
                <span>Enquiry Us</span>
                <ArrowRight className="w-4 h-4" />
              </a>
              <button
                type="button"
                onClick={() => setDemoOpen(true)}
                className="ta-erp-demo-btn"
              >
                <span>Watch Demo</span>
                <span className="ta-erp-demo-play">
                  <Play className="w-3 h-3" fill="#0F1B4D" color="#0F1B4D" />
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 2-Column Frosted Module Cards Grid (95% width) */}
      <div className="ta-erp-inner ta-erp-body">
        <div className="ta-erp-grid">
          {activeSolution.sections.map((mod) => (
            <article
              key={mod.title}
              data-erp-card
              className="ta-erp-card"
            >
              <span className="ta-erp-card-bar" aria-hidden="true" />

              <h2 className="ta-erp-card-title">{mod.title}</h2>
              {mod.summary && <p className="ta-erp-card-summary">{mod.summary}</p>}

              <ul className="ta-erp-card-list">
                {mod.bullets.map((b) => (
                  <li key={b.label} className="ta-erp-card-li">
                    <span className="ta-erp-check" aria-hidden="true">
                      <Check className="w-3 h-3 text-white stroke-[3]" />
                    </span>
                    <div className="ta-erp-li-text">
                      <strong>{b.label}:</strong> {b.text}
                    </div>
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      </div>

      {/* Interactive ERP Video Demo Modal */}
      {demoOpen && (
        <div
          className="ta-erp-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="ERP Platform Demo"
          onClick={() => setDemoOpen(false)}
        >
          <div className="ta-erp-modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="ta-erp-modal-head">
              <h3>TechnoAdviser {activeSolution.title} Preview</h3>
              <button
                type="button"
                onClick={() => setDemoOpen(false)}
                aria-label="Close demo"
                className="ta-erp-modal-close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <video
              src="/videos/web_development.mp4"
              controls
              autoPlay
              playsInline
              className="ta-erp-modal-video"
            />
          </div>
        </div>
      )}
    </section>
  );
};
