import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useAdmissionStore } from "../store/useAdmissionStore";
import { StatusBadge } from "../components/StatusBadge";

const STUDY_PROGRAMS = [
  "BS Computer Science",
  "BS Software Engineering",
  "BS Information Technology",
  "BS Artificial Intelligence",
  "BS Data Science",
  "BBA",
  "BS Mathematics",
  "Other",
];

const INITIAL_FORM = {
  applicantName: "",
  applicantEmail: "",
  applicantCnic: "",
  matricObtainedMarks: "",
  matricTotalMarks: "1100",
  fscObtainedMarks: "",
  fscTotalMarks: "1100",
  studyProgram: "BS Computer Science",
  customProgram: "",
};

export default function AdmissionApplyPage() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [profilePicture, setProfilePicture] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});
  const [copiedId, setCopiedId] = useState(false);

  const {
    submitting,
    submitError,
    submittedResult,
    submitApplication,
    clearSubmitState,
  } = useAdmissionStore();

  const previewUrl = useMemo(() => {
    if (!profilePicture) return "";
    return URL.createObjectURL(profilePicture);
  }, [profilePicture]);

  useEffect(() => {
    if (!previewUrl) return;
    return () => URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  const marksSummary = useMemo(() => {
    const mObt = Number(form.matricObtainedMarks);
    const mTot = Number(form.matricTotalMarks);
    const fObt = Number(form.fscObtainedMarks);
    const fTot = Number(form.fscTotalMarks);

    const matricPct =
      form.matricObtainedMarks !== "" &&
      form.matricTotalMarks !== "" &&
      !Number.isNaN(mObt) &&
      !Number.isNaN(mTot) &&
      mTot > 0 &&
      mObt >= 0 &&
      mObt <= mTot
        ? (mObt / mTot) * 100
        : null;

    const fscPct =
      form.fscObtainedMarks !== "" &&
      form.fscTotalMarks !== "" &&
      !Number.isNaN(fObt) &&
      !Number.isNaN(fTot) &&
      fTot > 0 &&
      fObt >= 0 &&
      fObt <= fTot
        ? (fObt / fTot) * 100
        : null;

    return {
      matricPct,
      fscPct,
      isEligible: fscPct !== null ? fscPct > 60 : null,
    };
  }, [
    form.matricObtainedMarks,
    form.matricTotalMarks,
    form.fscObtainedMarks,
    form.fscTotalMarks,
  ]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setFieldErrors((prev) => ({
        ...prev,
        profilePicture: "Please select a valid image file (JPG, PNG, WEBP).",
      }));
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setFieldErrors((prev) => ({
        ...prev,
        profilePicture: "Image size must be 5 MB or smaller.",
      }));
      return;
    }

    setProfilePicture(file);
    setFieldErrors((prev) => ({ ...prev, profilePicture: undefined }));
  };

  const validate = () => {
    const errors = {};
    const cleanedCnic = form.applicantCnic.replaceAll("-", "").trim();
    const resolvedProgram =
      form.studyProgram === "Other"
        ? form.customProgram.trim()
        : form.studyProgram.trim();

    if (!profilePicture) {
      errors.profilePicture = "Profile picture is required.";
    }
    if (!form.applicantName.trim()) {
      errors.applicantName = "Applicant name is required.";
    }
    if (!form.applicantEmail.trim()) {
      errors.applicantEmail = "Applicant email is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.applicantEmail.trim())) {
      errors.applicantEmail = "Please enter a valid email address.";
    }

    if (!cleanedCnic) {
      errors.applicantCnic = "CNIC is required.";
    } else if (!/^\d{13}$/.test(cleanedCnic)) {
      errors.applicantCnic = "CNIC must be exactly 13 digits (without dashes).";
    }

    const mObt = Number(form.matricObtainedMarks);
    const mTot = Number(form.matricTotalMarks);
    if (form.matricTotalMarks === "" || Number.isNaN(mTot) || mTot < 1) {
      errors.matricTotalMarks = "Matric total marks must be greater than 0.";
    }
    if (form.matricObtainedMarks === "" || Number.isNaN(mObt) || mObt < 0) {
      errors.matricObtainedMarks = "Matric obtained marks cannot be negative.";
    } else if (!Number.isNaN(mTot) && mTot > 0 && mObt > mTot) {
      errors.matricObtainedMarks =
        "Matric obtained marks cannot exceed matric total marks.";
    }

    const fObt = Number(form.fscObtainedMarks);
    const fTot = Number(form.fscTotalMarks);
    if (form.fscTotalMarks === "" || Number.isNaN(fTot) || fTot < 1) {
      errors.fscTotalMarks = "FSC total marks must be greater than 0.";
    }
    if (form.fscObtainedMarks === "" || Number.isNaN(fObt) || fObt < 0) {
      errors.fscObtainedMarks = "FSC obtained marks cannot be negative.";
    } else if (!Number.isNaN(fTot) && fTot > 0 && fObt > fTot) {
      errors.fscObtainedMarks =
        "FSC obtained marks cannot exceed FSC total marks.";
    }

    if (!resolvedProgram) {
      errors.studyProgram = "Study program is required.";
    }

    setFieldErrors(errors);
    return {
      isValid: Object.keys(errors).length === 0,
      cleanedCnic,
      resolvedProgram,
    };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { isValid, cleanedCnic, resolvedProgram } = validate();
    if (!isValid) return;

    const payload = new FormData();
    payload.append("profilePicture", profilePicture);
    payload.append("applicantName", form.applicantName.trim());
    payload.append("applicantEmail", form.applicantEmail.trim().toLowerCase());
    payload.append("applicantCnic", cleanedCnic);
    payload.append("matricObtainedMarks", String(Number(form.matricObtainedMarks)));
    payload.append("matricTotalMarks", String(Number(form.matricTotalMarks)));
    payload.append("fscObtainedMarks", String(Number(form.fscObtainedMarks)));
    payload.append("fscTotalMarks", String(Number(form.fscTotalMarks)));
    payload.append("studyProgram", resolvedProgram);

    try {
      await submitApplication(payload);
    } catch {
      // Error state is handled by the store
    }
  };

  const handleReset = () => {
    clearSubmitState();
    setForm(INITIAL_FORM);
    setProfilePicture(null);
    setFieldErrors({});
    setCopiedId(false);
  };

  const handleCopyId = async (id) => {
    try {
      await navigator.clipboard.writeText(id);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 2000);
    } catch {
      // Clipboard API unavailable
    }
  };

  if (submittedResult?.admission) {
    const { admission, fscPercentage, message } = submittedResult;
    return (
      <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col items-start justify-between gap-4 border-b border-slate-100 pb-6 sm:flex-row sm:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-indigo-600">
              Application Submitted
            </p>
            <h1 className="mt-1 text-2xl font-bold text-slate-900">
              {admission.applicantName}
            </h1>
            <p className="mt-1 text-sm text-slate-600">{message}</p>
          </div>
          <StatusBadge status={admission.eligibilityStatus} />
        </div>

        <div className="mt-6 rounded-xl border border-indigo-100 bg-indigo-50/70 p-4">
          <p className="text-xs font-medium text-indigo-900">
            Your Application ID (save this to track your status)
          </p>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
            <code className="rounded-lg bg-white px-3 py-1.5 font-mono text-sm font-semibold text-indigo-700 ring-1 ring-indigo-200">
              {admission._id}
            </code>
            <button
              type="button"
              onClick={() => handleCopyId(admission._id)}
              className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-700"
            >
              {copiedId ? "Copied!" : "Copy ID"}
            </button>
          </div>
        </div>

        <dl className="mt-6 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
          <div className="rounded-xl bg-slate-50 p-3.5">
            <dt className="text-xs text-slate-500">Email</dt>
            <dd className="mt-0.5 font-medium text-slate-900">
              {admission.applicantEmail}
            </dd>
          </div>
          <div className="rounded-xl bg-slate-50 p-3.5">
            <dt className="text-xs text-slate-500">CNIC</dt>
            <dd className="mt-0.5 font-mono font-medium text-slate-900">
              {admission.applicantCnic}
            </dd>
          </div>
          <div className="rounded-xl bg-slate-50 p-3.5">
            <dt className="text-xs text-slate-500">Study Program</dt>
            <dd className="mt-0.5 font-medium text-slate-900">
              {admission.studyProgram}
            </dd>
          </div>
          <div className="rounded-xl bg-slate-50 p-3.5">
            <dt className="text-xs text-slate-500">FSC Percentage</dt>
            <dd className="mt-0.5 font-semibold text-slate-900">
              {fscPercentage !== undefined ? `${fscPercentage}%` : "N/A"}
            </dd>
          </div>
        </dl>

        <div className="mt-8 flex flex-wrap items-center gap-3">
          <Link
            to={`/admission/status/${admission._id}`}
            className="inline-flex items-center justify-center rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700"
          >
            Track Application Status
          </Link>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Submit Another Application
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Admission Application Form
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Fill in your accurate academic and personal details. Eligibility is
          automatically evaluated based on your FSC percentage (&gt; 60%).
        </p>
      </div>

      {submitError && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
        >
          {submitError}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        noValidate
        className="space-y-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8"
      >
        {/* Profile Picture */}
        <section className="space-y-3">
          <h2 className="text-base font-semibold text-slate-900">
            1. Profile Photograph
          </h2>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-dashed border-slate-300 bg-slate-50">
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt="Applicant preview"
                  className="h-full w-full object-cover"
                />
              ) : (
                <span className="px-2 text-center text-xs text-slate-400">
                  No photo
                </span>
              )}
            </div>
            <div className="space-y-2">
              <label className="inline-flex cursor-pointer items-center justify-center rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-2xs transition hover:bg-slate-50">
                <span>
                  {profilePicture ? "Change Photo" : "Upload Profile Photo"}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  className="sr-only"
                />
              </label>
              <p className="text-xs text-slate-500">
                Required. JPG, PNG or WEBP up to 5 MB.
              </p>
              {fieldErrors.profilePicture && (
                <p className="text-xs font-medium text-rose-600">
                  {fieldErrors.profilePicture}
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Personal Details */}
        <section className="space-y-4 border-t border-slate-100 pt-6">
          <h2 className="text-base font-semibold text-slate-900">
            2. Personal Information
          </h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label
                htmlFor="applicantName"
                className="block text-sm font-medium text-slate-700"
              >
                Full Name <span className="text-rose-500">*</span>
              </label>
              <input
                id="applicantName"
                name="applicantName"
                type="text"
                value={form.applicantName}
                onChange={handleChange}
                placeholder="e.g., Ali Hassan"
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
              />
              {fieldErrors.applicantName && (
                <p className="mt-1 text-xs font-medium text-rose-600">
                  {fieldErrors.applicantName}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="applicantEmail"
                className="block text-sm font-medium text-slate-700"
              >
                Email Address <span className="text-rose-500">*</span>
              </label>
              <input
                id="applicantEmail"
                name="applicantEmail"
                type="email"
                value={form.applicantEmail}
                onChange={handleChange}
                placeholder="ali@example.com"
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
              />
              {fieldErrors.applicantEmail && (
                <p className="mt-1 text-xs font-medium text-rose-600">
                  {fieldErrors.applicantEmail}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="applicantCnic"
                className="block text-sm font-medium text-slate-700"
              >
                CNIC (13 digits, no dashes){" "}
                <span className="text-rose-500">*</span>
              </label>
              <input
                id="applicantCnic"
                name="applicantCnic"
                type="text"
                inputMode="numeric"
                maxLength={15}
                value={form.applicantCnic}
                onChange={handleChange}
                placeholder="3520212345671"
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 font-mono text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
              />
              {fieldErrors.applicantCnic && (
                <p className="mt-1 text-xs font-medium text-rose-600">
                  {fieldErrors.applicantCnic}
                </p>
              )}
            </div>
          </div>
        </section>

        {/* Academic Details */}
        <section className="space-y-4 border-t border-slate-100 pt-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold text-slate-900">
              3. Academic Record &amp; Program
            </h2>
            {marksSummary.fscPct !== null && (
              <span
                className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  marksSummary.isEligible
                    ? "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/20"
                    : "bg-rose-50 text-rose-700 ring-1 ring-rose-600/20"
                }`}
              >
                FSC: {marksSummary.fscPct.toFixed(2)}% &bull;{" "}
                {marksSummary.isEligible ? "Eligible" : "Not Eligible (≤ 60%)"}
              </span>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="matricObtainedMarks"
                className="block text-sm font-medium text-slate-700"
              >
                Matric Obtained Marks <span className="text-rose-500">*</span>
              </label>
              <input
                id="matricObtainedMarks"
                name="matricObtainedMarks"
                type="number"
                min="0"
                value={form.matricObtainedMarks}
                onChange={handleChange}
                placeholder="e.g., 950"
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
              />
              {fieldErrors.matricObtainedMarks && (
                <p className="mt-1 text-xs font-medium text-rose-600">
                  {fieldErrors.matricObtainedMarks}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="matricTotalMarks"
                className="block text-sm font-medium text-slate-700"
              >
                Matric Total Marks <span className="text-rose-500">*</span>
              </label>
              <input
                id="matricTotalMarks"
                name="matricTotalMarks"
                type="number"
                min="1"
                value={form.matricTotalMarks}
                onChange={handleChange}
                placeholder="1100"
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
              />
              {fieldErrors.matricTotalMarks && (
                <p className="mt-1 text-xs font-medium text-rose-600">
                  {fieldErrors.matricTotalMarks}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="fscObtainedMarks"
                className="block text-sm font-medium text-slate-700"
              >
                FSC Obtained Marks <span className="text-rose-500">*</span>
              </label>
              <input
                id="fscObtainedMarks"
                name="fscObtainedMarks"
                type="number"
                min="0"
                value={form.fscObtainedMarks}
                onChange={handleChange}
                placeholder="e.g., 820"
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
              />
              {fieldErrors.fscObtainedMarks && (
                <p className="mt-1 text-xs font-medium text-rose-600">
                  {fieldErrors.fscObtainedMarks}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="fscTotalMarks"
                className="block text-sm font-medium text-slate-700"
              >
                FSC Total Marks <span className="text-rose-500">*</span>
              </label>
              <input
                id="fscTotalMarks"
                name="fscTotalMarks"
                type="number"
                min="1"
                value={form.fscTotalMarks}
                onChange={handleChange}
                placeholder="1100"
                className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
              />
              {fieldErrors.fscTotalMarks && (
                <p className="mt-1 text-xs font-medium text-rose-600">
                  {fieldErrors.fscTotalMarks}
                </p>
              )}
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="studyProgram"
                className="block text-sm font-medium text-slate-700"
              >
                Study Program <span className="text-rose-500">*</span>
              </label>
              <select
                id="studyProgram"
                name="studyProgram"
                value={form.studyProgram}
                onChange={handleChange}
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
              >
                {STUDY_PROGRAMS.map((program) => (
                  <option key={program} value={program}>
                    {program}
                  </option>
                ))}
              </select>

              {form.studyProgram === "Other" && (
                <input
                  name="customProgram"
                  type="text"
                  value={form.customProgram}
                  onChange={handleChange}
                  placeholder="Enter your desired study program"
                  className="mt-2.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                />
              )}

              {fieldErrors.studyProgram && (
                <p className="mt-1 text-xs font-medium text-rose-600">
                  {fieldErrors.studyProgram}
                </p>
              )}
            </div>
          </div>
        </section>

        <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-6">
          <Link
            to="/"
            className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Cancel
          </Link>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center justify-center rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? "Submitting Application..." : "Submit Application"}
          </button>
        </div>
      </form>
    </div>
  );
}
