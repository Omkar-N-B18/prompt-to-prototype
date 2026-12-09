import type { CourseCategory } from "./types";

export const DEPARTMENTS = [
  "Computer Science & Engineering",
  "Information Technology",
  "Electronics & Communication",
  "Electrical Engineering",
  "Mechanical Engineering",
  "Civil Engineering",
  "BCA / BSc Computer Science",
  "Commerce & Management",
  "Arts & Humanities",
  "School (Science stream)",
  "School (Commerce / Arts stream)",
] as const;

export const YEARS = [
  "Class 9–10",
  "Class 11–12",
  "1st year",
  "2nd year",
  "3rd year",
  "4th year",
  "Postgraduate",
] as const;

export const COURSE_CATEGORIES: readonly CourseCategory[] = [
  "Programming",
  "AI",
  "Web Development",
  "Data Science",
  "Cybersecurity",
];

export const COURSE_LEVELS = ["Beginner", "Intermediate", "Advanced"] as const;

export const CAREER_CATEGORIES = ["Technology", "Public Sector", "Business"] as const;

/** Careers suggested before a student has taken the assessment. */
export const DEPARTMENT_CAREERS: Record<string, string[]> = {
  "Computer Science & Engineering": ["software-developer", "ai-ml-engineer", "cloud-engineer"],
  "Information Technology": ["web-developer", "software-developer", "cybersecurity-analyst"],
  "Electronics & Communication": ["software-developer", "cloud-engineer", "government-jobs"],
  "Electrical Engineering": ["government-jobs", "software-developer", "data-scientist"],
  "Mechanical Engineering": ["government-jobs", "data-scientist", "entrepreneurship"],
  "Civil Engineering": ["government-jobs", "entrepreneurship", "data-scientist"],
  "BCA / BSc Computer Science": ["web-developer", "software-developer", "data-scientist"],
  "Commerce & Management": ["entrepreneurship", "government-jobs", "data-scientist"],
  "Arts & Humanities": ["government-jobs", "entrepreneurship", "web-developer"],
  "School (Science stream)": ["software-developer", "data-scientist", "ai-ml-engineer"],
  "School (Commerce / Arts stream)": ["entrepreneurship", "government-jobs", "web-developer"],
};
