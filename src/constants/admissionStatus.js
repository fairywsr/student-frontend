export const STATUS_CONFIG = {
  pending: {
    label: "Pending Review",
    badgeClass: "bg-amber-50 text-amber-700 ring-amber-600/20",
    dotClass: "bg-amber-500",
    description:
      "Your application has been received and is awaiting initial review.",
  },
  eligible: {
    label: "Eligible (Under Review)",
    badgeClass: "bg-sky-50 text-sky-700 ring-sky-600/20",
    dotClass: "bg-sky-500",
    description:
      "You meet the academic eligibility criteria (FSC > 60%). Your application is queued for final admin approval.",
  },
  not_eligible: {
    label: "Not Eligible",
    badgeClass: "bg-rose-50 text-rose-700 ring-rose-600/20",
    dotClass: "bg-rose-500",
    description:
      "Your FSC percentage did not meet the minimum > 60% eligibility requirement for admission.",
  },
  approve: {
    label: "Approved",
    badgeClass: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
    dotClass: "bg-emerald-500",
    description:
      "Congratulations! Your admission has been approved. Check your registered email for your Student Portal User ID and password.",
  },
  reject: {
    label: "Rejected",
    badgeClass: "bg-red-50 text-red-700 ring-red-600/20",
    dotClass: "bg-red-500",
    description:
      "Your admission application was not approved by the admissions committee. Please check your email for details.",
  },
};
