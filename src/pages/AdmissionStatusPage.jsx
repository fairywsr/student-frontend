import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useAdmissionStore } from "../store/useAdmissionStore";
import { STATUS_CONFIG } from "../constants/admissionStatus";
import { StatusBadge } from "../components/StatusBadge";

const OBJECT_ID_REGEX = /^[0-9a-fA-F]{24}$/;

export default function AdmissionStatusPage() {
  const { id: routeId } = useParams();
  const navigate = useNavigate();

  const [inputOverride, setInputOverride] = useState(null);
  const [validationError, setValidationError] = useState("");

  const applicationId = inputOverride ?? routeId ?? "";

  const {
    checkingStatus,
    statusError,
    statusResult,
    recentApplications,
    fetchApplicationStatus,
    clearStatusState,
  } = useAdmissionStore();

  useEffect(() => {
    if (routeId) {
      if (OBJECT_ID_REGEX.test(routeId.trim())) {
        fetchApplicationStatus(routeId.trim()).catch(() => {});
      }
    } else {
      clearStatusState();
    }
  }, [routeId, fetchApplicationStatus, clearStatusState]);

  const routeFormatError =
    routeId && !OBJECT_ID_REGEX.test(routeId.trim())
      ? "Invalid application ID format."
      : "";
  const displayedValidationError = validationError || routeFormatError;

  const handleLookup = async (e) => {
    e.preventDefault();
    const trimmed = applicationId.trim();
    if (!trimmed) {
      setValidationError("Please enter your Application ID.");
      return;
    }
    if (!OBJECT_ID_REGEX.test(trimmed)) {
      setValidationError(
        "Invalid Application ID. It must be a 24-character ID."
      );
      return;
    }
    setValidationError("");
    if (trimmed !== routeId) {
      setInputOverride(null);
      navigate(`/admission/status/${trimmed}`);
    } else {
      await fetchApplicationStatus(trimmed).catch(() => {});
    }
  };

  const statusKey = String(
    statusResult?.eligibilityStatus || ""
  ).toLowerCase();
  const statusInfo = STATUS_CONFIG[statusKey];

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          Check Application Status
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Enter the Application ID you received after submitting your admission
          form to view your live eligibility and approval status.
        </p>
      </div>

      <form
        onSubmit={handleLookup}
        className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs"
      >
        <label
          htmlFor="applicationId"
          className="block text-sm font-medium text-slate-700"
        >
          Application ID
        </label>
        <div className="mt-2 flex flex-col gap-3 sm:flex-row">
          <input
            id="applicationId"
            type="text"
            value={applicationId}
            onChange={(e) => {
              setInputOverride(e.target.value);
              if (validationError) setValidationError("");
            }}
            placeholder="e.g., 675f1a2b3c4d5e6f7a8b9c0d"
            className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2.5 font-mono text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
          />
          <button
            type="submit"
            disabled={checkingStatus}
            className="inline-flex items-center justify-center rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {checkingStatus ? "Checking..." : "Check Status"}
          </button>
        </div>
        {displayedValidationError && (
          <p className="mt-2 text-xs font-medium text-rose-600">
            {displayedValidationError}
          </p>
        )}
      </form>

      {statusError && (
        <div
          role="alert"
          className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700"
        >
          {statusError}
        </div>
      )}

      {statusResult && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 pb-5">
            <div>
              <p className="text-xs font-medium text-slate-500">
                Application ID
              </p>
              <p className="mt-0.5 font-mono text-sm font-semibold text-slate-900">
                {statusResult.id}
              </p>
            </div>
            <StatusBadge status={statusResult.eligibilityStatus} />
          </div>

          <div className="mt-5 space-y-3">
            <p className="text-base font-semibold text-slate-900">
              {statusResult.message}
            </p>
            {statusInfo?.description && (
              <p className="text-sm leading-relaxed text-slate-600">
                {statusInfo.description}
              </p>
            )}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-xs text-slate-500">
            <span>
              Last checked:{" "}
              {new Date(statusResult.checkedAt).toLocaleTimeString()}
            </span>
            <button
              type="button"
              disabled={checkingStatus}
              onClick={() =>
                fetchApplicationStatus(statusResult.id).catch(() => {})
              }
              className="font-semibold text-indigo-600 hover:text-indigo-700 disabled:opacity-50"
            >
              Refresh Status
            </button>
          </div>
        </div>
      )}

      {recentApplications.length > 0 && (
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="text-sm font-semibold text-slate-900">
            Recent Applications on This Device
          </h2>
          <div className="mt-3 flex flex-col gap-2">
            {recentApplications.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setInputOverride(null);
                  navigate(`/admission/status/${item.id}`);
                }}
                className="flex items-center justify-between rounded-xl border border-slate-200 px-3.5 py-2.5 text-left transition hover:border-indigo-300 hover:bg-indigo-50/40"
              >
                <div>
                  <p className="text-sm font-medium text-slate-900">
                    {item.applicantName}{" "}
                    <span className="text-slate-500">
                      ({item.studyProgram})
                    </span>
                  </p>
                  <p className="font-mono text-xs text-slate-500">{item.id}</p>
                </div>
                <StatusBadge status={item.eligibilityStatus} />
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="text-center text-sm text-slate-500">
        Haven&apos;t applied yet?{" "}
        <Link
          to="/admission/apply"
          className="font-semibold text-indigo-600 hover:text-indigo-700"
        >
          Submit an admission application
        </Link>
      </div>
    </div>
  );
}
