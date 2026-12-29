import React, { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  FileText,
  Home,
  Sparkles,
  Upload,
} from "lucide-react";
import { fetchJobs, submitJobApplication } from "../api/homeApi";
import type { JobListingItem } from "../types/home";

interface CareerApplySectionProps {
  jobId: string;
}

export const CareerApplySection: React.FC<CareerApplySectionProps> = ({ jobId }) => {
  const isGeneral = !jobId || jobId.toLowerCase() === "general";
  const [job, setJob] = useState<JobListingItem | null>(null);
  const [loadingJob, setLoadingJob] = useState(!isGeneral);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [positionApplied, setPositionApplied] = useState(isGeneral ? "Open Role" : "");
  const [totalExperience, setTotalExperience] = useState("");
  const [relevantExperience, setRelevantExperience] = useState("");
  const [currentCtc, setCurrentCtc] = useState("");
  const [expectedCtc, setExpectedCtc] = useState("");
  const [lastAcademicDegree, setLastAcademicDegree] = useState("");
  const [lastResult, setLastResult] = useState("");
  const [lastCompany, setLastCompany] = useState("");
  const [noticePeriod, setNoticePeriod] = useState("");
  const [reasonLeaving, setReasonLeaving] = useState("");
  const [reasonJoining, setReasonJoining] = useState("");
  const [whyHireYou, setWhyHireYou] = useState("");
  const [projectReference, setProjectReference] = useState("");
  const [referenceSource, setReferenceSource] = useState("");
  const [extraComment, setExtraComment] = useState("");
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [resumeFile, setResumeFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  useEffect(() => {
    if (isGeneral) {
      setLoadingJob(false);
      setPositionApplied("Open Role");
      return;
    }
    let active = true;
    setLoadingJob(true);
    fetchJobs()
      .then((rows) => {
        if (!active) return;
        const found = rows.find((r) => String(r.id) === String(jobId));
        if (found) {
          setJob(found);
          setPositionApplied(found.title);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setLoadingJob(false);
      });
    return () => {
      active = false;
    };
  }, [jobId, isGeneral]);

  useEffect(() => {
    const titleText = job ? `Apply: ${job.title}` : "Apply: Open Role";
    document.title = `${titleText} | TechnoAdviser Careers`;
  }, [job]);

  const resetForm = () => {
    setFullName("");
    setEmail("");
    setPhone("");
    setPositionApplied(job ? job.title : "Open Role");
    setTotalExperience("");
    setRelevantExperience("");
    setCurrentCtc("");
    setExpectedCtc("");
    setLastAcademicDegree("");
    setLastResult("");
    setLastCompany("");
    setNoticePeriod("");
    setReasonLeaving("");
    setReasonJoining("");
    setWhyHireYou("");
    setProjectReference("");
    setReferenceSource("");
    setExtraComment("");
    setAgreedTerms(false);
    setResumeFile(null);
  };

  const handleApplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMsg(null);

    const digits = phone.replace(/\D/g, "");
    if (!fullName.trim() || !email.trim()) {
      setStatusMsg({ type: "err", text: "Please enter your name and email address." });
      return;
    }
    if (digits.length < 10) {
      setStatusMsg({ type: "err", text: "Please enter a valid phone number (at least 10 digits)." });
      return;
    }
    if (!positionApplied.trim()) {
      setStatusMsg({ type: "err", text: "Please specify the position applied for." });
      return;
    }
    if (!totalExperience.trim() || !relevantExperience.trim()) {
      setStatusMsg({ type: "err", text: "Total experience and relevant experience are required." });
      return;
    }
    if (!currentCtc.trim() || !expectedCtc.trim()) {
      setStatusMsg({ type: "err", text: "Current CTC and Expected CTC (per annum) are required." });
      return;
    }
    if (!resumeFile) {
      setStatusMsg({ type: "err", text: "Please upload your resume in PDF format (max 5MB)." });
      return;
    }
    if (!agreedTerms) {
      setStatusMsg({
        type: "err",
        text: "Please confirm the declaration checkbox before submitting.",
      });
      return;
    }

    setSubmitting(true);
    try {
      const fd = new FormData();
      if (job?.id) fd.append("job_id", String(job.id));
      fd.append("position_applied", positionApplied.trim());
      fd.append("name", fullName.trim());
      fd.append("email", email.trim());
      fd.append("phone", phone.trim());
      fd.append("total_experience", totalExperience.trim());
      fd.append("relevant_experience", relevantExperience.trim());
      fd.append("current_ctc", currentCtc.trim());
      fd.append("expected_ctc", expectedCtc.trim());
      if (lastAcademicDegree.trim()) fd.append("last_academic_degree", lastAcademicDegree.trim());
      if (lastResult.trim()) fd.append("last_result", lastResult.trim());
      if (lastCompany.trim()) fd.append("last_company", lastCompany.trim());
      if (noticePeriod.trim()) fd.append("notice_period", noticePeriod.trim());
      if (reasonLeaving.trim()) fd.append("reason_leaving", reasonLeaving.trim());
      if (reasonJoining.trim()) fd.append("reason_joining", reasonJoining.trim());
      if (whyHireYou.trim()) fd.append("why_hire_you", whyHireYou.trim());
      if (projectReference.trim()) fd.append("project_reference", projectReference.trim());
      if (referenceSource.trim()) fd.append("reference_source", referenceSource.trim());
      if (extraComment.trim()) fd.append("extra_comment", extraComment.trim());
      fd.append("resume", resumeFile);

      await submitJobApplication(fd);
      setStatusMsg({
        type: "ok",
        text: "Application submitted successfully! Our HR team will review your profile and reach out.",
      });
      resetForm();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setStatusMsg({
        type: "err",
        text: err instanceof Error ? err.message : "Failed to submit application.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const displayTitle = loadingJob
    ? "Loading Position..."
    : job
      ? job.title
      : "Open Role";

  return (
    <section id="ta-career-apply-page" className="ta-car-apply-page">
      {/* Page Hero with Breadcrumb */}
      <div className="ta-car-apply-hero">
        <div className="ta-car-apply-hero-inner">
          <nav className="ta-detail-crumb" aria-label="Breadcrumb" style={{ marginBottom: 14 }}>
            <a href="/" className="ta-detail-crumb-link">
              <Home className="w-3.5 h-3.5" />
              <span>Home</span>
            </a>
            <ChevronRight className="w-3.5 h-3.5 text-[#94A3B8]" />
            <a href="/career" className="ta-detail-crumb-link">
              Career
            </a>
            <ChevronRight className="w-3.5 h-3.5 text-[#94A3B8]" />
            <span className="ta-detail-crumb-curr">Apply Now</span>
          </nav>

          <h1 className="ta-car-apply-title">
            Apply: <span className="ta-clients-title-accent">{displayTitle}</span>
          </h1>
          <p className="ta-car-apply-sub">Fill all details and upload your resume.</p>

          <div className="ta-reviews-divider" aria-hidden="true">
            <span />
            <div className="ta-reviews-div-badge">
              <Sparkles className="w-3.5 h-3.5 text-white" />
            </div>
            <span />
          </div>
        </div>
      </div>

      {/* Main Application Card */}
      <div className="ta-car-apply-shell">
        <div className="ta-car-apply-card">
          <div className="ta-car-apply-meta-bar">
            {job ? (
              <div className="ta-car-modal-meta" style={{ marginBottom: 0 }}>
                <span>· {job.employment_type || "Full Time"}</span>
                {job.location && <span>· {job.location}</span>}
                {job.department && <span>· {job.department}</span>}
                {job.experience && <span>· {job.experience}</span>}
              </div>
            ) : (
              <div className="ta-car-modal-meta" style={{ marginBottom: 0 }}>
                <span>· Open Application · Ahmedabad</span>
              </div>
            )}

            <a href="/career" className="ta-car-back-link">
              <ArrowLeft className="w-4 h-4" />
              <span>All Open Roles</span>
            </a>
          </div>

          <form onSubmit={handleApplySubmit} className="ta-car-full-form" noValidate>
            {/* Row 1 */}
            <div className="ta-car-form-grid-3">
              <label className="ta-car-field">
                <span className="ta-car-lbl">
                  Name <em className="ta-req">*</em>
                </span>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                />
              </label>

              <label className="ta-car-field">
                <span className="ta-car-lbl">
                  Email Address <em className="ta-req">*</em>
                </span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </label>

              <label className="ta-car-field">
                <span className="ta-car-lbl">
                  Phone Number <em className="ta-req">*</em>
                </span>
                <small className="ta-car-hint">
                  Include country code if applicable. At least 10 digits.
                </small>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </label>
            </div>

            {/* Row 2 */}
            <div className="ta-car-form-grid-3">
              <label className="ta-car-field">
                <span className="ta-car-lbl">
                  Position Applied For <em className="ta-req">*</em>
                </span>
                <small className="ta-car-hint">
                  You can adjust the title if needed; it defaults to this opening.
                </small>
                <input
                  type="text"
                  required
                  value={positionApplied}
                  onChange={(e) => setPositionApplied(e.target.value)}
                />
              </label>

              <label className="ta-car-field">
                <span className="ta-car-lbl">
                  Total Experience <em className="ta-req">*</em>
                </span>
                <small className="ta-car-hint">e.g. 4 years, or 4+ years in IT.</small>
                <input
                  type="text"
                  required
                  value={totalExperience}
                  onChange={(e) => setTotalExperience(e.target.value)}
                />
              </label>

              <label className="ta-car-field">
                <span className="ta-car-lbl">
                  Relevant Experience <em className="ta-req">*</em>
                </span>
                <small className="ta-car-hint">Experience relevant to this role.</small>
                <input
                  type="text"
                  required
                  value={relevantExperience}
                  onChange={(e) => setRelevantExperience(e.target.value)}
                />
              </label>
            </div>

            {/* Row 3 */}
            <div className="ta-car-form-grid-3">
              <label className="ta-car-field">
                <span className="ta-car-lbl">
                  Current CTC <em className="ta-req">*</em>
                </span>
                <small className="ta-car-hint">
                  Per annum only (e.g. 6 LPA, ₹6,00,000, or 600000).
                </small>
                <input
                  type="text"
                  required
                  value={currentCtc}
                  onChange={(e) => setCurrentCtc(e.target.value)}
                />
              </label>

              <label className="ta-car-field">
                <span className="ta-car-lbl">
                  Expected CTC <em className="ta-req">*</em>
                </span>
                <small className="ta-car-hint">Per annum only — expected yearly package.</small>
                <input
                  type="text"
                  required
                  value={expectedCtc}
                  onChange={(e) => setExpectedCtc(e.target.value)}
                />
              </label>

              <label className="ta-car-field">
                <span className="ta-car-lbl">
                  Last Academic Degree <span className="ta-opt">(optional)</span>
                </span>
                <input
                  type="text"
                  value={lastAcademicDegree}
                  onChange={(e) => setLastAcademicDegree(e.target.value)}
                />
              </label>
            </div>

            {/* Row 4 */}
            <div className="ta-car-form-grid-3">
              <label className="ta-car-field">
                <span className="ta-car-lbl">
                  Last Result <span className="ta-opt">(optional)</span>
                </span>
                <input
                  type="text"
                  value={lastResult}
                  onChange={(e) => setLastResult(e.target.value)}
                />
              </label>

              <label className="ta-car-field">
                <span className="ta-car-lbl">
                  Last Company You Worked With <span className="ta-opt">(optional)</span>
                </span>
                <input
                  type="text"
                  value={lastCompany}
                  onChange={(e) => setLastCompany(e.target.value)}
                />
              </label>

              <label className="ta-car-field">
                <span className="ta-car-lbl">
                  Notice Period (if any) <span className="ta-opt">(optional)</span>
                </span>
                <input
                  type="text"
                  value={noticePeriod}
                  onChange={(e) => setNoticePeriod(e.target.value)}
                />
              </label>
            </div>

            {/* Textareas */}
            <label className="ta-car-field">
              <span className="ta-car-lbl">
                Reason for leaving last company (if any) <span className="ta-opt">(optional)</span>
              </span>
              <textarea
                rows={3}
                value={reasonLeaving}
                onChange={(e) => setReasonLeaving(e.target.value)}
              />
            </label>

            <label className="ta-car-field">
              <span className="ta-car-lbl">
                Reason for joining TechnoAdviser Technologies Pvt Ltd{" "}
                <span className="ta-opt">(optional)</span>
              </span>
              <textarea
                rows={3}
                value={reasonJoining}
                onChange={(e) => setReasonJoining(e.target.value)}
              />
            </label>

            <label className="ta-car-field">
              <span className="ta-car-lbl">
                Why we should hire you? <span className="ta-opt">(optional)</span>
              </span>
              <textarea
                rows={3}
                value={whyHireYou}
                onChange={(e) => setWhyHireYou(e.target.value)}
              />
            </label>

            <label className="ta-car-field">
              <span className="ta-car-lbl">
                Any past project / work reference? <span className="ta-opt">(optional)</span>
              </span>
              <textarea
                rows={3}
                value={projectReference}
                onChange={(e) => setProjectReference(e.target.value)}
              />
            </label>

            <label className="ta-car-field">
              <span className="ta-car-lbl">
                How did you get our reference? <span className="ta-opt">(optional)</span>
              </span>
              <input
                type="text"
                value={referenceSource}
                onChange={(e) => setReferenceSource(e.target.value)}
              />
            </label>

            {/* Resume PDF Upload */}
            <div className="ta-car-field">
              <span className="ta-car-lbl">
                Upload resume <em className="ta-req">*</em>
              </span>
              <small className="ta-car-hint">
                PDF only — no ZIP, Word (.doc/.docx), images, or other formats. Max 5MB.
              </small>
              <label className={`ta-car-upload-drop ${resumeFile ? "has-file" : ""}`}>
                {resumeFile ? (
                  <FileText className="w-4 h-4 text-[#16A34A]" />
                ) : (
                  <Upload className="w-4 h-4 text-[#F26A1B]" />
                )}
                <span>
                  {resumeFile
                    ? `${resumeFile.name} (${(resumeFile.size / 1024 / 1024).toFixed(2)} MB)`
                    : "Choose .pdf file"}
                </span>
                <input
                  type="file"
                  accept="application/pdf,.pdf"
                  style={{ display: "none" }}
                  onChange={(e) => {
                    const f = e.target.files?.[0] || null;
                    if (f) {
                      if (!/\.pdf$/i.test(f.name) && f.type !== "application/pdf") {
                        setStatusMsg({ type: "err", text: "Only PDF resumes are allowed." });
                        e.target.value = "";
                        return;
                      }
                      if (f.size > 5 * 1024 * 1024) {
                        setStatusMsg({ type: "err", text: "Resume PDF must be 5MB or smaller." });
                        e.target.value = "";
                        return;
                      }
                      setStatusMsg(null);
                    }
                    setResumeFile(f);
                  }}
                />
              </label>
            </div>

            <label className="ta-car-field">
              <span className="ta-car-lbl">
                Any extra comment? <span className="ta-opt">(optional)</span>
              </span>
              <textarea
                rows={3}
                maxLength={500}
                value={extraComment}
                onChange={(e) => setExtraComment(e.target.value)}
              />
              <small className="ta-car-char-count">{extraComment.length} / 500</small>
            </label>

            <label className="ta-car-agree">
              <input
                type="checkbox"
                checked={agreedTerms}
                onChange={(e) => setAgreedTerms(e.target.checked)}
                required
              />
              <span>
                <em className="ta-req">*</em> I agree that if information provided above and attached
                resume is incomplete / incorrect or misleading, I will be responsible for the same.
              </span>
            </label>

            <p className="ta-car-req-note">
              <em className="ta-req">*</em> Required fields. Others are optional.
            </p>

            {statusMsg && (
              <div className={`ta-cnt-feedback ${statusMsg.type === "ok" ? "is-ok" : "is-err"}`}>
                {statusMsg.type === "ok" && <CheckCircle2 className="w-4 h-4" />}
                <span>{statusMsg.text}</span>
              </div>
            )}

            <div className="ta-car-form-actions">
              <a href="/career" className="ta-car-back-btn" style={{ textDecoration: "none", textAlign: "center" }}>
                Back
              </a>
              <button type="submit" disabled={submitting} className="ta-cnt-submit-btn">
                <span>{submitting ? "Submitting..." : "Submit Application"}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        </div>
      </div>
    </section>
  );
};
