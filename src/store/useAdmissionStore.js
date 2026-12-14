import { create } from "zustand";
import {
  applyForAdmission,
  getAdmissionStatus,
} from "../services/admissionService";
import { getApiErrorMessage } from "../services/api";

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
      const res = await applyForAdmission(formData);
      const data = res?.data || {};
      const admission = data.admission || null;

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
      return result;
    } catch (error) {
      const message = getApiErrorMessage(
        error,
        "Failed to submit admission application."
      );
      set({ submitting: false, submitError: message });
      throw new Error(message, { cause: error });
    }
  },

  fetchApplicationStatus: async (applicationId) => {
    const trimmedId = applicationId.trim();
    set({ checkingStatus: true, statusError: null, statusResult: null });
    try {
      const res = await getAdmissionStatus(trimmedId);
      const eligibilityStatus = res?.data?.eligibilityStatus;
      const result = {
        id: trimmedId,
        eligibilityStatus,
        message: res?.message || `Application status is ${eligibilityStatus}`,
        checkedAt: new Date().toISOString(),
      };

      // Update status in recentApplications if present
      const updated = get().recentApplications.map((item) =>
        item.id === trimmedId ? { ...item, eligibilityStatus } : item
      );
      saveRecentApplications(updated);

      set({
        checkingStatus: false,
        statusResult: result,
        recentApplications: updated,
      });
      return result;
    } catch (error) {
      const message = getApiErrorMessage(
        error,
        "Could not retrieve application status."
      );
      set({ checkingStatus: false, statusError: message });
      throw new Error(message, { cause: error });
    }
  },
}));
