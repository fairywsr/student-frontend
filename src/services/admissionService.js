import { apiClient } from "./api";

const ADMISSION_PREFIX =
  import.meta.env.VITE_ADMISSION_API_PREFIX || "/admission";

/**
 * Submit a new admission application (multipart/form-data).
 * Matches POST /admission-apply
 * @param {FormData} formData
 */
export async function applyForAdmission(formData) {
  const response = await apiClient.post(
    `${ADMISSION_PREFIX}/admission-apply`,
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );
  return response.data;
}

/**
 * Fetch admission application status by ID.
 * Matches GET /my-application/:id
 * @param {string} applicationId
 */
export async function getAdmissionStatus(applicationId) {
  const response = await apiClient.get(
    `${ADMISSION_PREFIX}/my-application/${encodeURIComponent(applicationId)}`
  );
  return response.data;
}
