import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  BarChart3,
  Briefcase,
  Building2,
  CheckCircle2,
  Clock,
  Code2,
  Gift,
  Heart,
  MapPin,
  Search,
  Sparkles,
  TrendingUp,
  Upload,
  Users,
  X,
} from "lucide-react";
import { fetchJobs, submitJobApplication } from "../api/homeApi";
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
  const [applyJob, setApplyJob] = useState<JobListingItem | null>(null);
  const [openGeneralModal, setOpenGeneralModal] = useState(false);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [coverNote, setCoverNote] = useState("");
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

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

  const openModalFor = (job: JobListingItem | null) => {
    setApplyJob(job);
    setOpenGeneralModal(job === null);
    setStatusMsg(null);
  };

  const closeModal = () => {
    setApplyJob(null);
    setOpenGeneralModal(false);
  };

  const handleApplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);
    if (!fullName.trim() || !email.trim()) {
      setStatusMsg({ type: "err", text: "Please enter your name and email address." });
      return;
    }
    setSubmitting(true);
    try {
      const fd = new FormData();
      if (applyJob?.id) fd.append("job_id", String(applyJob.id));
      fd.append("job_title", applyJob?.title || "General Application");
      fd.append("name", fullName.trim());
      fd.append("email", email.trim());
      fd.append("phone", phone.trim());
      fd.append("message", coverNote.trim());
      if (resumeFile) fd.append("resume", resumeFile);

      const res = await submitJobApplication(fd);
      setStatusMsg({ type: "ok", text: res.message || "Application submitted!" });
      setFullName("");
      setEmail("");
      setPhone("");
      setCoverNote("");
      setResumeFile(null);
    } catch (err) {
      setStatusMsg({
        type: "err",
        text: err instanceof Error ? err.message : "Failed to submit application.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="ta-career-page" className="ta-car-page">
      {/* Ambient dot matrices, left script, right team & left chair */}
      <div className="ta-car-dots-tl" aria-hidden="true" />
      <div className="ta-car-dots-bl" aria-hidden="true" />
      <div className="ta-car-dots-mr" aria-hidden="true" />

      <div className="ta-car-script-tl ta-float-alt" aria-hidden="true">
        <div className="ta-script">
          Grow
          <br />
          Learn
          <br />
          Innovate
        </div>
      </div>

      <img
        src="/client/career/career-chair.png"
        alt=""
        className="ta-car-chair-left ta-float-slow"
        aria-hidden="true"
        loading="lazy"
      />

      <div data-car-team className="ta-car-team-tr">
        <img src="/client/career/career-team.png" alt="TechnoAdviser Team" loading="lazy" />
      </div>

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

          <div className="ta-reviews-divider" aria-hidden="true">
            <span />
            <div className="ta-reviews-div-badge">
              <Sparkles className="w-3.5 h-3.5 text-white" />
            </div>
            <span />
          </div>
        </div>

        {/* Why Work at TechnoAdviser */}
        <div className="ta-car-perks-wrap">
          <div className="ta-car-perks-head">
            <span aria-hidden="true" />
            <h2>
              Why Work at <span className="ta-about-accent">TechnoAdviser</span>
            </h2>
            <span aria-hidden="true" />
          </div>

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

        {/* Main 2-Column Open Roles + Office Card */}
        <div className="ta-car-main-grid">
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
                  <button
                    type="button"
                    onClick={() => openModalFor(job)}
                    className="ta-car-apply-btn"
                  >
                    <span>Apply Now</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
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
                <button
                  type="button"
                  onClick={() => openModalFor(null)}
                  className="ta-car-apply-btn"
                >
                  <span>Apply now</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {/* Right Column: Our Office */}
          <div data-car-office className="ta-car-office-card">
            <div className="ta-cnt-office-head">
              <span className="ta-cnt-office-pin">
                <MapPin className="w-5 h-5 text-[#F26A1B]" />
              </span>
              <h3>Our Office</h3>
            </div>
            <p className="ta-car-office-addr">
              Titanium Business Park, B - 1003,
              <br />
              Railway Underpass/Crossing, off Sarkhej - Gandhinagar Highway,
              <br />
              near Makarba, Ahmedabad, Gujarat 380051
            </p>
            <div className="ta-car-office-photo">
              <img src="/client/career/technoadviser-career-office.jpg" alt="TechnoAdviser Office" loading="lazy" />
              <span className="ta-car-office-pin-dot">
                <MapPin className="w-5 h-5 text-white" fill="#F26A1B" />
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Job Application Modal */}
      {(applyJob || openGeneralModal) && (
        <div className="ta-car-modal-overlay" onClick={closeModal}>
          <div className="ta-car-modal" onClick={(e) => e.stopPropagation()}>
            <div className="ta-car-modal-head">
              <div>
                <h3>Apply for {applyJob ? applyJob.title : "Open Role"}</h3>
                <p>Submit your details and resume below.</p>
              </div>
              <button type="button" onClick={closeModal} aria-label="Close modal">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleApplySubmit} className="ta-cnt-form">
              <div className="ta-cnt-field">
                <input
                  type="text"
                  required
                  placeholder="Full Name *"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </div>
              <div className="ta-cnt-field">
                <input
                  type="email"
                  required
                  placeholder="Email *"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="ta-cnt-field">
                <input
                  type="tel"
                  placeholder="Phone Number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
              <div className="ta-cnt-field">
                <textarea
                  rows={3}
                  placeholder="Cover Note / Portfolio URL"
                  value={coverNote}
                  onChange={(e) => setCoverNote(e.target.value)}
                />
              </div>
              <label className="ta-car-upload-label">
                <Upload className="w-4 h-4 text-[#F26A1B]" />
                <span>{resumeFile ? resumeFile.name : "Upload Resume (PDF/DOCX)"}</span>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  style={{ display: "none" }}
                  onChange={(e) => setResumeFile(e.target.files?.[0] || null)}
                />
              </label>

              {statusMsg && (
                <div className={`ta-cnt-feedback ${statusMsg.type === "ok" ? "is-ok" : "is-err"}`}>
                  {statusMsg.type === "ok" && <CheckCircle2 className="w-4 h-4" />}
                  <span>{statusMsg.text}</span>
                </div>
              )}

              <button type="submit" disabled={submitting} className="ta-cnt-submit-btn">
                <span>{submitting ? "Submitting..." : "Submit Application"}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};
