export type CourseCategory =
  | "Programming"
  | "AI"
  | "Web Development"
  | "Data Science"
  | "Cybersecurity";

export interface RoadmapStep {
  title: string;
  duration: string;
  detail: string;
}

export interface Career {
  id: string;
  title: string;
  icon: string;
  category: string;
  summary: string;
  salary: string;
  qualifications: string[];
  skills: string[];
  opportunities: string[];
  roadmap: RoadmapStep[];
  courseCategories: CourseCategory[];
}

export interface Course {
  id: string;
  title: string;
  provider: string;
  category: CourseCategory;
  level: string;
  duration: string;
  certificate: boolean;
  description: string;
  url: string;
}

export interface Opportunity {
  id: string;
  type: "Internship" | "Job";
  role: string;
  organisation: string;
  mode: string;
  duration: string;
  pay: string;
  eligibility: string;
  skills: string[];
  window: string;
  url: string;
}

export interface HigherEducationOption {
  id: string;
  name: string;
  fullName: string;
  overview: string;
  duration: string;
  eligibility: string[];
  exams: string[];
  institutes: string[];
  outcomes: string[];
}

export interface Student {
  id: string;
  name: string;
  email: string;
  college: string;
  department: string;
  year: string;
  cgpa: number;
}

export interface AssessmentOption {
  id: string;
  label: string;
  weights: Record<string, number>;
}

export interface AssessmentQuestion {
  id: string;
  section: "Interests" | "Favourite subjects" | "Skills" | "Career preferences";
  prompt: string;
  options: AssessmentOption[];
}

export interface CareerMatch {
  careerId: string;
  score: number;
  match: number;
}
