export const safetyCategories = ["Reckless driving", "Overspeeding", "Dangerous overtaking", "Driver distraction", "Suspected intoxication", "Mechanical fault", "Overloading", "Conductor misconduct", "Passenger harassment", "Other"] as const;
export type SafetyCategory = (typeof safetyCategories)[number];
export type SafetyReportStatus = "new" | "acknowledged" | "under-review" | "escalated" | "resolved" | "dismissed";
