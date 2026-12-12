import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { toast } from "sonner";

import { sampleHigherEducation } from "@/data/higher-education";
import { sampleOpportunities } from "@/data/opportunities";
import type {
  Career,
  CareerMatch,
  Course,
  HigherEducationOption,
  Opportunity,
  Student,
} from "@/data/types";
import { supabase } from "@/integrations/supabase/client";
import type { Json } from "@/integrations/supabase/types";

import { deleteStudentAccount } from "./admin.functions";
import { catalogQueryOptions } from "./catalog.functions";

/**
 * The single place pages read and change app data.
 *
 * Careers and courses arrive from the root route's loader; everything about the
 * signed-in student is read with their own session, so the database's access
 * rules decide what they can see and change.
 */

interface Learning {
  progress: Record<string, number>;
  recentCourseIds: string[];
  assessment: CareerMatch[] | null;
}

const EMPTY_LEARNING: Learning = { progress: {}, recentCourseIds: [], assessment: null };

export interface Registration {
  name: string;
  email: string;
  password: string;
  college: string;
  department: string;
  year: string;
}

type Outcome = { ok: true } | { ok: false; error: string };

interface AppStore {
  careers: Career[];
  courses: Course[];
  opportunities: Opportunity[];
  higherEducation: HigherEducationOption[];
  /** False until the browser has checked for a saved session. */
  authReady: boolean;
  signedIn: boolean;
  currentStudent: Student | null;
  studentLoading: boolean;
  isAdmin: boolean;
  adminLoading: boolean;
  students: Student[];
  progress: Record<string, number>;
  recentCourseIds: string[];
  assessment: CareerMatch[] | null;
  signIn: (email: string, password: string) => Promise<Outcome>;
  register: (input: Registration) => Promise<Outcome & { needsConfirmation?: boolean }>;
  signOut: () => Promise<void>;
  viewCourse: (courseId: string) => void;
  enrol: (courseId: string) => void;
  advance: (courseId: string) => void;
  saveAssessment: (result: CareerMatch[]) => void;
  clearAssessment: () => void;
  saveStudent: (student: Student) => Promise<void>;
  deleteStudent: (id: string) => Promise<void>;
  saveCareer: (career: Career) => Promise<void>;
  deleteCareer: (id: string) => Promise<void>;
  saveCourse: (course: Course) => Promise<void>;
  deleteCourse: (id: string) => Promise<void>;
}

const AppStoreContext = createContext<AppStore | null>(null);

function toMatches(value: Json): CareerMatch[] | null {
  if (!Array.isArray(value)) return null;
  return value.flatMap((entry) => {
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) return [];
    const careerId = entry["careerId"];
    const score = entry["score"];
    const match = entry["match"];
    return typeof careerId === "string" && typeof score === "number" && typeof match === "number"
      ? [{ careerId, score, match }]
      : [];
  });
}

function fail(error: { message: string } | null) {
  if (error) throw new Error(error.message);
}

export function AppStoreProvider({
  catalog,
  children,
}: {
  catalog: { careers: Career[]; courses: Course[] };
  children: ReactNode;
}) {
  const queryClient = useQueryClient();
  const router = useRouter();
  const removeAccount = useServerFn(deleteStudentAccount);
  const [userId, setUserId] = useState<string | null>(null);
  const [authReady, setAuthReady] = useState(false);

  // The one auth listener for the app.
  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      setUserId(session?.user.id ?? null);
      setAuthReady(true);
      if (event !== "SIGNED_IN" && event !== "SIGNED_OUT" && event !== "USER_UPDATED") return;
      void router.invalidate();
      if (event !== "SIGNED_OUT") void queryClient.invalidateQueries();
    });
    return () => data.subscription.unsubscribe();
  }, [queryClient, router]);

  const enabled = userId !== null;
  const learningKey = ["learning", userId];

  const profile = useQuery({
    queryKey: ["profile", userId],
    enabled,
    queryFn: async (): Promise<Student | null> => {
      const { data, error } = await supabase
        .from("profiles")
        .select("id, name, email, college, department, year, cgpa")
        .eq("id", userId ?? "")
        .maybeSingle();
      fail(error);
      return data ? { ...data, cgpa: Number(data.cgpa) } : null;
    },
  });

  const admin = useQuery({
    queryKey: ["is-admin", userId],
    enabled,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("has_role", {
        _user_id: userId ?? "",
        _role: "admin",
      });
      fail(error);
      return data === true;
    },
  });
  const isAdmin = enabled && admin.data === true;

  const learning = useQuery({
    queryKey: learningKey,
    enabled,
    queryFn: async (): Promise<Learning> => {
      const [progress, views, result] = await Promise.all([
        supabase.from("course_progress").select("course_id, percent").order("created_at"),
        supabase
          .from("course_views")
          .select("course_id")
          .order("viewed_at", { ascending: false })
          .limit(5),
        supabase.from("assessment_results").select("result").maybeSingle(),
      ]);
      fail(progress.error);
      fail(views.error);
      fail(result.error);
      return {
        progress: Object.fromEntries((progress.data ?? []).map((row) => [row.course_id, row.percent])),
        recentCourseIds: (views.data ?? []).map((row) => row.course_id),
        assessment: result.data ? toMatches(result.data.result) : null,
      };
    },
  });
  const mine = (enabled ? learning.data : undefined) ?? EMPTY_LEARNING;

  const students = useQuery({
    queryKey: ["students", userId],
    enabled: isAdmin,
    queryFn: async (): Promise<Student[]> => {
      const { data, error } = await supabase
        .from("profiles")
        .select("id, name, email, college, department, year, cgpa")
        .order("created_at", { ascending: false });
      fail(error);
      return (data ?? []).map((row) => ({ ...row, cgpa: Number(row.cgpa) }));
    },
  });

  /** Shows the change at once, then saves it; reloads the saved state if saving fails. */
  const change = (
    update: (current: Learning) => Learning,
    save: (uid: string) => PromiseLike<{ error: { message: string } | null }>,
  ) => {
    if (!userId) return;
    queryClient.setQueryData<Learning>(learningKey, (current) => update(current ?? EMPTY_LEARNING));
    void Promise.resolve(save(userId)).then(({ error }) => {
      if (!error) return;
      toast.error("Could not save that change. Please try again.");
      void queryClient.invalidateQueries({ queryKey: learningKey });
    });
  };

  const refreshCatalog = async () => {
    await queryClient.invalidateQueries({ queryKey: catalogQueryOptions.queryKey });
    await router.invalidate();
  };

  const store: AppStore = {
    careers: catalog.careers,
    courses: catalog.courses,
    opportunities: sampleOpportunities,
    higherEducation: sampleHigherEducation,
    authReady,
    signedIn: enabled,
    currentStudent: enabled ? (profile.data ?? null) : null,
    studentLoading: !authReady || (enabled && profile.isPending),
    isAdmin,
    adminLoading: !authReady || (enabled && admin.isPending),
    students: isAdmin ? (students.data ?? []) : [],
    progress: mine.progress,
    recentCourseIds: mine.recentCourseIds,
    assessment: mine.assessment,

    signIn: async (email, password) => {
      const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (!error) return { ok: true };
      return {
        ok: false,
        error: /confirm/i.test(error.message)
          ? "Please confirm your email first. Check your inbox for the link we sent."
          : "Email or password is incorrect.",
      };
    },
    register: async (input) => {
      const { data, error } = await supabase.auth.signUp({
        email: input.email.trim(),
        password: input.password,
        options: {
          emailRedirectTo: window.location.origin,
          data: {
            name: input.name,
            college: input.college,
            department: input.department,
            year: input.year,
          },
        },
      });
      if (error) return { ok: false, error: error.message };
      if (data.user && data.user.identities?.length === 0) {
        return { ok: false, error: "An account with this email already exists. Try logging in." };
      }
      return { ok: true, needsConfirmation: data.session === null };
    },
    signOut: async () => {
      await queryClient.cancelQueries();
      queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== "catalog" });
      await supabase.auth.signOut();
    },

    viewCourse: (courseId) =>
      change(
        (current) => ({
          ...current,
          recentCourseIds: [
            courseId,
            ...current.recentCourseIds.filter((id) => id !== courseId),
          ].slice(0, 5),
        }),
        (uid) =>
          supabase
            .from("course_views")
            .upsert({ user_id: uid, course_id: courseId, viewed_at: new Date().toISOString() }),
      ),
    enrol: (courseId) => {
      if (courseId in mine.progress) return;
      change(
        (current) => ({ ...current, progress: { ...current.progress, [courseId]: 0 } }),
        (uid) =>
          supabase
            .from("course_progress")
            .upsert({ user_id: uid, course_id: courseId, percent: 0 }, { ignoreDuplicates: true }),
      );
    },
    advance: (courseId) => {
      const next = Math.min(100, (mine.progress[courseId] ?? 0) + 10);
      change(
        (current) => ({ ...current, progress: { ...current.progress, [courseId]: next } }),
        (uid) =>
          supabase
            .from("course_progress")
            .upsert({ user_id: uid, course_id: courseId, percent: next }),
      );
    },
    saveAssessment: (result) =>
      change(
        (current) => ({ ...current, assessment: result }),
        (uid) =>
          supabase.from("assessment_results").upsert({
            user_id: uid,
            result: result.map((m) => ({ careerId: m.careerId, score: m.score, match: m.match })),
            updated_at: new Date().toISOString(),
          }),
      ),
    clearAssessment: () =>
      change(
        (current) => ({ ...current, assessment: null }),
        (uid) => supabase.from("assessment_results").delete().eq("user_id", uid),
      ),

    saveStudent: async (student) => {
      const { error } = await supabase
        .from("profiles")
        .update({
          name: student.name,
          college: student.college,
          department: student.department,
          year: student.year,
          cgpa: student.cgpa,
        })
        .eq("id", student.id);
      fail(error);
      await queryClient.invalidateQueries({ queryKey: ["students"] });
      await queryClient.invalidateQueries({ queryKey: ["profile"] });
    },
    deleteStudent: async (id) => {
      await removeAccount({ data: { studentId: id } });
      await queryClient.invalidateQueries({ queryKey: ["students"] });
    },
    saveCareer: async (career) => {
      const { error } = await supabase.from("careers").upsert({
        id: career.id,
        title: career.title,
        icon: career.icon,
        category: career.category,
        summary: career.summary,
        salary: career.salary,
        qualifications: career.qualifications,
        skills: career.skills,
        opportunities: career.opportunities,
        roadmap: career.roadmap.map((s) => ({ title: s.title, duration: s.duration, detail: s.detail })),
        course_categories: career.courseCategories,
      });
      fail(error);
      await refreshCatalog();
    },
    deleteCareer: async (id) => {
      const { error } = await supabase.from("careers").delete().eq("id", id);
      fail(error);
      await refreshCatalog();
    },
    saveCourse: async (course) => {
      const { error } = await supabase.from("courses").upsert({
        id: course.id,
        title: course.title,
        provider: course.provider,
        category: course.category,
        level: course.level,
        duration: course.duration,
        certificate: course.certificate,
        description: course.description,
        url: course.url,
      });
      fail(error);
      await refreshCatalog();
    },
    deleteCourse: async (id) => {
      const { error } = await supabase.from("courses").delete().eq("id", id);
      fail(error);
      await refreshCatalog();
    },
  };

  return <AppStoreContext.Provider value={store}>{children}</AppStoreContext.Provider>;
}

export function useAppStore(): AppStore {
  const store = useContext(AppStoreContext);
  if (!store) throw new Error("useAppStore must be used inside AppStoreProvider");
  return store;
}
