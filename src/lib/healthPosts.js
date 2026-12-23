export const HEALTH_POST_CATEGORIES = [
  "Cardiology",
  "Dermatology",
  "Medicine",
  "Pediatrics",
  "Neurology",
  "Orthopedics",
  "Eye Care",
  "Dental",
  "Seasonal & Infectious",
  "Nutrition & Lifestyle",
];

export const HEALTH_POST_STATUS_BADGES = {
  approved: "border-secondary/25 bg-secondary-soft text-secondary",
  rejected: "border-red-500/25 bg-red-500/10 text-red-600 dark:text-red-400",
};

// Parse comma- or newline-separated input into clean non-empty array items
export function parseLineOrCommaList(value) {
  return String(value || "")
    .split(/\r?\n|,/)
    .map((item) => item.trim())
    .filter(Boolean);
}

// Format array values cleanly into newline-separated textarea content
export function formatListForTextarea(items) {
  if (!Array.isArray(items)) return "";
  return items.filter(Boolean).join("\n");
}
