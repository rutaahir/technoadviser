import React from "react";
import { Home } from "lucide-react";

export interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface PageBreadcrumbProps {
  items: BreadcrumbItem[];
  variant?: "light" | "dark";
}

export const PageBreadcrumb: React.FC<PageBreadcrumbProps> = ({
  items,
  variant = "light",
}) => {
  const cls = variant === "dark" ? "ta-detail-breadcrumb" : "ta-work-breadcrumb";
  const iconColor = variant === "dark" ? "#FF9E44" : "#F26A1B";

  return (
    <nav aria-label="Breadcrumb" className={cls}>
      <Home className="w-3.5 h-3.5 flex-shrink-0" style={{ color: iconColor }} />
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <React.Fragment key={`${item.label}-${idx}`}>
            {idx > 0 && <span aria-hidden="true">&gt;</span>}
            {item.href && !isLast ? (
              <a href={item.href}>{item.label}</a>
            ) : (
              <strong>{item.label}</strong>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
};
