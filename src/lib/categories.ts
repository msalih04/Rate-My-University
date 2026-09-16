export const PROGRAM_CATEGORIES = [
  "COMPUTER_SCIENCE",
  "ENGINEERING",
  "BUSINESS",
  "HEALTH_SCIENCES",
  "LIFE_SCIENCES",
  "MATH_STATS",
  "SOCIAL_SCIENCES",
  "ARTS_HUMANITIES",
  "AGRICULTURE_ENVIRONMENT",
  "MEDIA_COMMUNICATIONS",
  "EDUCATION",
] as const;

export type ProgramCategory = (typeof PROGRAM_CATEGORIES)[number];

export const PROGRAM_CATEGORY_LABELS: Record<ProgramCategory, string> = {
  COMPUTER_SCIENCE: "Computer Science",
  ENGINEERING: "Engineering",
  BUSINESS: "Business",
  HEALTH_SCIENCES: "Health Sciences",
  LIFE_SCIENCES: "Life Sciences",
  MATH_STATS: "Math & Statistics",
  SOCIAL_SCIENCES: "Social Sciences",
  ARTS_HUMANITIES: "Arts & Humanities",
  AGRICULTURE_ENVIRONMENT: "Agriculture & Environment",
  MEDIA_COMMUNICATIONS: "Media & Communications",
  EDUCATION: "Education",
};

export const SETTINGS = ["Big City", "Mid-Size City", "Small City"] as const;
export type Setting = (typeof SETTINGS)[number];

export const SIZE_CATEGORIES = ["Large", "Medium", "Small"] as const;
export type SizeCategory = (typeof SIZE_CATEGORIES)[number];

export const STUDENT_STATUSES = [
  "1st Year",
  "2nd Year",
  "3rd Year",
  "4th Year+",
  "Grad Student",
  "Alumni",
] as const;
