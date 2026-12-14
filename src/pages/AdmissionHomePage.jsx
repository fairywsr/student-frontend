import { Link } from "react-router-dom";
import { useAdmissionStore } from "../store/useAdmissionStore";
import { StatusBadge } from "../components/StatusBadge";

const steps = [
  {
    number: "01",
    title: "Complete Application",
    description:
      "Enter your personal details, 13-digit CNIC, Matric & FSC marks, study program, and upload your profile photo.",
  },
  {
    number: "02",
    title: "Instant Eligibility Check",
    description:
      "Your FSC percentage is calculated automatically. Applicants with > 60% in FSC are marked eligible for review.",
  },
  {
    number: "03",
    title: "Track & Receive Credentials",
    description:
      "Use your Application ID to track status anytime. Upon approval, your Student ID and password are sent via email.",
  },
];

export default function AdmissionHomePage() {
  const recentApplications = useAdmissionStore(
    (state) => state.recentApplications
  );

  return (
    <div className="space-y-10">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-700 via-indigo-600 to-blue-600 px-6 py-12 text-white shadow-lg sm:px-10 sm:py-16">
        <div className="max-w-2xl space-y-5">
          <span className="inline-flex items-center rounded-full bg-white/15 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-indigo-50 backdrop-blur">
            Admissions Open
          </span>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Start Your Academic Journey
          </h1>
          <p className="text-base text-indigo-100 sm:text-lg">
            Apply online for undergraduate and graduate programs, get instant
            eligibility verification, and track your admission status in real
            time.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Link
              to="/admission/apply"
              className="inline-flex items-center justify-center rounded-xl bg-white px-5 py-3 text-sm font-semibold text-indigo-700 shadow-sm transition hover:bg-indigo-50"
            >
              Apply for Admission
            </Link>
            <Link
              to="/admission/status"
              className="inline-flex items-center justify-center rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/20"
            >
              Check Application Status
            </Link>
          </div>
        </div>
      </section>

      {/* Process Steps */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold text-slate-900">
            How Admission Works
          </h2>
          <span className="text-xs font-medium text-slate-500">
            Minimum Eligibility: &gt; 60% in FSC
          </span>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {steps.map((step) => (
            <div
              key={step.number}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
            >
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-50 text-xs font-bold text-indigo-700">
                {step.number}
              </span>
              <h3 className="mt-4 text-base font-semibold text-slate-900">
                {step.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Recent Applications */}
      {recentApplications.length > 0 && (
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                Your Recent Applications
              </h2>
              <p className="text-xs text-slate-500">
                Saved locally in this browser for quick status lookup
              </p>
            </div>
            <Link
              to="/admission/status"
              className="text-sm font-medium text-indigo-600 hover:text-indigo-700"
            >
              Track another &rarr;
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {recentApplications.map((app) => (
              <div
                key={app.id}
                className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {app.applicantName} &mdash;{" "}
                    <span className="font-medium text-indigo-600">
                      {app.studyProgram}
                    </span>
                  </p>
                  <p className="mt-0.5 font-mono text-xs text-slate-500">
                    ID: {app.id}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={app.eligibilityStatus} />
                  <Link
                    to={`/admission/status/${app.id}`}
                    className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                  >
                    View Status
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
