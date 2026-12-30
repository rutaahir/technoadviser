import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  BarChart3,
  Briefcase,
  Building2,
  Clock,
  Code2,
  Gift,
  Heart,
  MapPin,
  Search,
  TrendingUp,
  Users,
} from "lucide-react";
import { fetchJobs } from "../api/homeApi";
import type { JobListingItem } from "../types/home";

const PERKS = [
  {
    icon: TrendingUp,
    title: "Growth",
    desc: "Clear career paths, learning budget, and mentorship.",
  },
  {
    icon: Users,
    title: "Team",
    desc: "Talented teammates who care about craft.",
  },
  {
    icon: Heart,
    title: "Wellbeing",
    desc: "Health insurance, flexible time off, hybrid work.",
  },
  {
    icon: Gift,
    title: "Benefits",
    desc: "Performance bonuses, referral rewards, gear stipend.",
  },
];

export const CareerSection: React.FC = () => {
  const [jobs, setJobs] = useState<JobListingItem[]>([]);
  const [searchQuery, setSearchQuery] = useState("");

  useEffect(() => {
    let active = true;
    fetchJobs()
      .then((rows) => {
        if (active) setJobs(rows);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const filteredJobs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return jobs;
    return jobs.filter((j) =>
      `${j.title} ${j.department || ""} ${j.location || ""} ${j.employment_type || ""}`
        .toLowerCase()
        .includes(q)
    );
  }, [jobs, searchQuery]);

  return (
    <section id="ta-career-page" className="ta-car-page">
      {/* Ambient dot matrices */}
      <div className="ta-car-dots-tl" aria-hidden="true" />
      <div className="ta-car-dots-bl" aria-hidden="true" />
      <div className="ta-car-dots-mr" aria-hidden="true" />

      <div className="ta-car-inner">
        {/* Header */}
        <div data-car-header className="ta-car-head">
          <h1 className="ta-car-title">
            Join Our{" "}
            <span className="ta-clients-title-accent">
              Team
              <svg className="ta-clients-swoosh" viewBox="0 0 180 14" fill="none" aria-hidden="true">
                <path
                  d="M3 10 Q 90 2, 177 8"
                  stroke="#F26A1B"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h1>
          <p className="ta-car-sub">Build the future of digital products with us.</p>
        </div>

        {/* Perks Cards */}
        <div className="ta-car-perks-wrap">
          <div className="ta-car-perks-grid">
            {PERKS.map((perk) => {
              const IconComp = perk.icon;
              return (
                <div key={perk.title} data-car-perk data-ta-tilt className="ta-car-perk-card">
                  <div data-ta-glare className="ta-glare-layer" />
                  <span className="ta-car-perk-corner" aria-hidden="true" />
                  <div className="ta-car-perk-ico">
                    <IconComp className="w-5 h-5 text-[#F26A1B]" />
                  </div>
                  <h3>{perk.title}</h3>
                  <p>{perk.desc}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Open Roles (Single Centered Column) */}
        <div className="ta-car-main-grid ta-car-main-grid--single">
          <div data-car-jobs className="ta-car-jobs-shell">
            <div className="ta-car-jobs-top">
              <div className="ta-car-jobs-title">
                <span className="ta-car-jobs-ico">
                  <Briefcase className="w-4 h-4 text-white" />
                </span>
                <span>Find a role that matches your skills and apply in minutes.</span>
              </div>

              <div className="ta-car-search">
                <Search className="w-4 h-4 text-[#64748B]" />
                <input
                  type="text"
                  placeholder="Search role, department, location.."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>

            <div className="ta-car-jobs-list">
              {filteredJobs.map((job) => (
                <div key={job.id} data-car-job className="ta-car-job-card">
                  <div className="ta-car-job-badge">
                    <Code2 className="w-5 h-5 text-[#F26A1B]" />
                  </div>
                  <div className="ta-car-job-info">
                    <h3>{job.title}</h3>
                    {job.description && <p>{job.description}</p>}
                    <div className="ta-car-job-meta">
                      {job.department && (
                        <span>
                          <Building2 className="w-3.5 h-3.5 text-[#F26A1B]" /> {job.department}
                        </span>
                      )}
                      {job.employment_type && (
                        <span>
                          <MapPin className="w-3.5 h-3.5 text-[#F26A1B]" /> {job.employment_type}
                        </span>
                      )}
                      {job.experience && (
                        <span>
                          <Clock className="w-3.5 h-3.5 text-[#F26A1B]" /> {job.experience}
                        </span>
                      )}
                    </div>
                  </div>
                  <a
                    href={`/career/apply/${job.id}`}
                    className="ta-car-apply-btn"
                    style={{ textDecoration: "none" }}
                  >
                    <span>Apply Now</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </a>
                </div>
              ))}

              {/* General Application Card */}
              <div className="ta-car-job-card ta-car-general-card">
                <div className="ta-car-job-badge ta-car-general-ico">
                  <BarChart3 className="w-5 h-5 text-[#6D28D9]" />
                </div>
                <div className="ta-car-job-info">
                  <h3>Don&apos;t see your role listed?</h3>
                  <p>
                    We&apos;re always open to exceptional talent. Send us your profile and tell us
                    how you&apos;d contribute — we&apos;ll reach out if there&apos;s a fit.
                  </p>
                </div>
                <a
                  href="/career/apply/general"
                  className="ta-car-apply-btn"
                  style={{ textDecoration: "none" }}
                >
                  <span>Apply now</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
