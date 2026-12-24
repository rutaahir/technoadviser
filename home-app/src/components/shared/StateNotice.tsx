import React from "react";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Compass,
  FolderSearch,
  Home,
  RefreshCw,
} from "lucide-react";

export type StateNoticeKind = "loading" | "empty" | "error" | "success" | "not-found";

interface StateAction {
  label: string;
  href?: string;
  onClick?: () => void;
  variant?: "primary" | "secondary";
}

interface StateNoticeProps {
  kind: StateNoticeKind;
  title: string;
  message?: string;
  badge?: string;
  actions?: StateAction[];
  fullPage?: boolean;
}

const ICONS: Record<StateNoticeKind, React.ComponentType<{ className?: string }>> = {
  loading: RefreshCw,
  empty: FolderSearch,
  error: AlertTriangle,
  success: CheckCircle2,
  "not-found": Compass,
};

export const StateNotice: React.FC<StateNoticeProps> = ({
  kind,
  title,
  message,
  badge,
  actions = [],
  fullPage = false,
}) => {
  const IconComp = ICONS[kind];

  return (
    <div
      className={`ta-state-wrap ${fullPage ? "ta-state-wrap-full" : ""}`}
      role={kind === "error" ? "alert" : "status"}
    >
      <div className={`ta-state-card ta-state-${kind}`}>
        <div className="ta-state-icon-ring">
          <IconComp
            className={`w-7 h-7 text-[#F26A1B] ${kind === "loading" ? "ta-spin-slow" : ""}`}
          />
        </div>

        {badge && <span className="ta-state-badge">{badge}</span>}

        <h2 className="ta-state-title">{title}</h2>
        {message && <p className="ta-state-msg ta-prose-70ch">{message}</p>}

        {actions.length > 0 && (
          <div className="ta-state-actions">
            {actions.map((act) => {
              const cls =
                act.variant === "secondary" ? "ta-btn-secondary" : "ta-btn-primary ta-cta-glow";
              if (act.href) {
                return (
                  <a key={act.label} href={act.href} className={cls}>
                    {act.href === "/home" && <Home className="w-4 h-4" />}
                    <span>{act.label}</span>
                    {act.variant !== "secondary" && <ArrowRight className="w-4 h-4" />}
                  </a>
                );
              }
              return (
                <button key={act.label} type="button" onClick={act.onClick} className={cls}>
                  <span>{act.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
