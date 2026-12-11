import { createContext, useContext, useState, type ReactNode } from "react";

import { sampleCareers } from "@/data/careers";
import { sampleCourses } from "@/data/courses";
import { sampleHigherEducation } from "@/data/higher-education";
import { sampleOpportunities } from "@/data/opportunities";
import { sampleStudents } from "@/data/students";
import type {
  Career,
  CareerMatch,
  Course,
  HigherEducationOption,
  Opportunity,
  Student,
} from "@/data/types";

/**
 * The single place pages read and change app data.
 *
 * Prototype: everything lives in memory and starts from the sample data, and
 * sign-in is a demo session with no password check. To go live, keep this
 * interface and replace the bodies with database queries and real sign-in.
 */

type Session = { kind: "student"; studentId: string } | { kind: "admin" } | null;

interface Learning {
  progress: Record<string, number>;
  recentCourseIds: string[];
  assessment: CareerMatch[] | null;
}

const EMPTY_LEARNING: Learning = { progress: {}, recentCourseIds: [], assessment: null };

const SEED_LEARNING: Record<string, Learning> = {
  s1: {
    progress: { cs50x: 70, "ml-specialization": 40, "fcc-responsive": 20 },
    recentCourseIds: ["ml-specialization", "kaggle-learn", "cs50x"],
    assessment: null,
  },
};

export type NewStudent = Omit<Student, "id" | "cgpa">;

interface AppStore {
  careers: Career[];
  courses: Course[];
  opportunities: Opportunity[];
  higherEducation: HigherEducationOption[];
  students: Student[];
  currentStudent: Student | null;
  isAdmin: boolean;
  progress: Record<string, number>;
  recentCourseIds: string[];
  assessment: CareerMatch[] | null;
  signIn: (email: string) => boolean;
  signInDemoStudent: () => boolean;
  signInAdmin: () => void;
  register: (input: NewStudent) => { ok: true } | { ok: false; error: string };
  signOut: () => void;
  viewCourse: (courseId: string) => void;
  enrol: (courseId: string) => void;
  advance: (courseId: string) => void;
  saveAssessment: (result: CareerMatch[]) => void;
  clearAssessment: () => void;
  saveStudent: (student: Student) => void;
  deleteStudent: (id: string) => void;
  saveCareer: (career: Career) => void;
  deleteCareer: (id: string) => void;
  saveCourse: (course: Course) => void;
  deleteCourse: (id: string) => void;
}

const AppStoreContext = createContext<AppStore | null>(null);

function upsert<T extends { id: string }>(list: T[], item: T): T[] {
  return list.some((entry) => entry.id === item.id)
    ? list.map((entry) => (entry.id === item.id ? item : entry))
    : [item, ...list];
}

export function AppStoreProvider({ children }: { children: ReactNode }) {
  const [students, setStudents] = useState<Student[]>(sampleStudents);
  const [careers, setCareers] = useState<Career[]>(sampleCareers);
  const [courses, setCourses] = useState<Course[]>(sampleCourses);
  const [session, setSession] = useState<Session>(null);
  const [learning, setLearning] = useState<Record<string, Learning>>(SEED_LEARNING);

  const studentId = session?.kind === "student" ? session.studentId : null;
  const currentStudent = students.find((student) => student.id === studentId) ?? null;
  const mine = (studentId ? learning[studentId] : undefined) ?? EMPTY_LEARNING;

  const updateMine = (change: (current: Learning) => Learning) => {
    if (!studentId) return;
    setLearning((all) => ({ ...all, [studentId]: change(all[studentId] ?? EMPTY_LEARNING) }));
  };

  const store: AppStore = {
    careers,
    courses,
    opportunities: sampleOpportunities,
    higherEducation: sampleHigherEducation,
    students,
    currentStudent,
    isAdmin: session?.kind === "admin",
    progress: mine.progress,
    recentCourseIds: mine.recentCourseIds,
    assessment: mine.assessment,

    signIn: (email) => {
      const match = students.find(
        (student) => student.email.toLowerCase() === email.trim().toLowerCase(),
      );
      if (!match) return false;
      setSession({ kind: "student", studentId: match.id });
      return true;
    },
    signInDemoStudent: () => {
      // The seeded sample student, even after new students have registered.
      const first = students.find((student) => student.id === "s1") ?? students.at(-1);
      if (!first) return false;
      setSession({ kind: "student", studentId: first.id });
      return true;
    },
    signInAdmin: () => setSession({ kind: "admin" }),
    register: (input) => {
      const email = input.email.trim().toLowerCase();
      if (students.some((student) => student.email.toLowerCase() === email)) {
        return { ok: false, error: "An account with this email already exists. Try logging in." };
      }
      const student: Student = { ...input, email, id: `s-${Date.now()}`, cgpa: 0 };
      setStudents((list) => [student, ...list]);
      setSession({ kind: "student", studentId: student.id });
      return { ok: true };
    },
    signOut: () => setSession(null),

    viewCourse: (courseId) =>
      updateMine((current) => ({
        ...current,
        recentCourseIds: [
          courseId,
          ...current.recentCourseIds.filter((id) => id !== courseId),
        ].slice(0, 5),
      })),
    enrol: (courseId) =>
      updateMine((current) =>
        courseId in current.progress
          ? current
          : { ...current, progress: { ...current.progress, [courseId]: 0 } },
      ),
    advance: (courseId) =>
      updateMine((current) => ({
        ...current,
        progress: {
          ...current.progress,
          [courseId]: Math.min(100, (current.progress[courseId] ?? 0) + 10),
        },
      })),
    saveAssessment: (result) => updateMine((current) => ({ ...current, assessment: result })),
    clearAssessment: () => updateMine((current) => ({ ...current, assessment: null })),

    saveStudent: (student) => setStudents((list) => upsert(list, student)),
    deleteStudent: (id) => {
      setStudents((list) => list.filter((student) => student.id !== id));
      if (studentId === id) setSession(null);
    },
    saveCareer: (career) => setCareers((list) => upsert(list, career)),
    deleteCareer: (id) => setCareers((list) => list.filter((career) => career.id !== id)),
    saveCourse: (course) => setCourses((list) => upsert(list, course)),
    deleteCourse: (id) => setCourses((list) => list.filter((course) => course.id !== id)),
  };

  return <AppStoreContext.Provider value={store}>{children}</AppStoreContext.Provider>;
}

export function useAppStore(): AppStore {
  const store = useContext(AppStoreContext);
  if (!store) throw new Error("useAppStore must be used inside AppStoreProvider");
  return store;
}
