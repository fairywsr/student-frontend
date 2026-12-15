import { create } from "zustand";
import toast from "react-hot-toast";
import { apiClient } from "../utils/api";

const ADMISSION_PREFIX =
  import.meta.env.VITE_ADMISSION_API_PREFIX || "/admission";
const RECENT_APPLICATIONS_KEY = "lms_recent_admissions";
function loadRecentApplications() {
  try {
    const raw = localStorage.getItem(RECENT_APPLICATIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveRecentApplications(items) {
  try {
    localStorage.setItem(RECENT_APPLICATIONS_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

function getErrorMessage(error, fallback) {
  return (
    error?.response?.data?.message ||
    error?.response?.data?.error ||
    error?.message ||
    fallback
  );
}

export const useAdmissionStore = create((set, get) => ({
  // Application submission state
  submitting: false,
  submitError: null,
  submittedResult: null,

  // Status lookup state
  checkingStatus: false,
  statusError: null,
  statusResult: null,

  // Recent applications saved locally for quick status lookup
  recentApplications: loadRecentApplications(),

  clearSubmitState: () =>
    set({ submitting: false, submitError: null, submittedResult: null }),

  clearStatusState: () =>
    set({ checkingStatus: false, statusError: null, statusResult: null }),

  submitApplication: async (formData) => {
    set({ submitting: true, submitError: null });
    try {
      const response = await apiClient.post(
        `${ADMISSION_PREFIX}/admission-apply`,
        formData,
      );
      console.log(response, "line 54");
      const res = response.data;
      console.log(response.data, "line 56");
      const data = res?.data || {};
      console.log(data, "line 58");
      const admission = data.admission || null;
      console.log(admission, "line 60");
      if (admission?._id) {
        const entry = {
          id: admission._id,
          applicantName: admission.applicantName,
          studyProgram: admission.studyProgram,
          eligibilityStatus: admission.eligibilityStatus,
          createdAt: admission.createdAt || new Date().toISOString(),
        };
        const updated = [
          entry,
          ...get().recentApplications.filter((item) => item.id !== entry.id),
        ].slice(0, 5);
        saveRecentApplications(updated);
        set({ recentApplications: updated });
      }

      const result = {
        admission,
        fscPercentage: data.fscPercentage,
        message: res?.message || "Admission application submitted.",
      };

      set({ submitting: false, submittedResult: result });
      toast.success(result.message, { id: "admission-submit" });
      return result;
    } catch (error) {
      console.error("submitApplication error:", error.response?.data || error);
      const message = getErrorMessage(
        error,
        "Failed to submit admission application.",
      );
      set({ submitting: false, submitError: message });
      toast.error(message, { id: "admission-submit" });
      throw new Error(message, { cause: error });
    }
  },

  fetchApplicationStatus: async (applicationId) => {
    const trimmedId = applicationId.trim();
    set({ checkingStatus: true, statusError: null, statusResult: null });
    try {
      const response = await apiClient.get(
        `${ADMISSION_PREFIX}/my-application/${encodeURIComponent(trimmedId)}`,
      );
      const res = response.data;
      const eligibilityStatus = res?.data?.eligibilityStatus;
      const result = {
        id: trimmedId,
        eligibilityStatus,
        message: res?.message || `Application status is ${eligibilityStatus}`,
        checkedAt: new Date().toISOString(),
      };

      // Update status in recentApplications if present
      const updated = get().recentApplications.map((item) =>
        item.id === trimmedId ? { ...item, eligibilityStatus } : item,
      );
      saveRecentApplications(updated);

      set({
        checkingStatus: false,
        statusResult: result,
        recentApplications: updated,
      });
      toast.success(result.message, { id: "admission-status" });
      return result;
    } catch (error) {
      console.error(
        "fetchApplicationStatus error:",
        error.response?.data || error,
      );
      const message = getErrorMessage(
        error,
        "Could not retrieve application status.",
      );
      set({ checkingStatus: false, statusError: message });
      toast.error(message, { id: "admission-status" });
      throw new Error(message, { cause: error });
    }
  },
}));
