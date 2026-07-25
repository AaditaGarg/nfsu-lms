import { Link } from "react-router-dom";
import { Compass, BookOpen } from "lucide-react";
import { CourseCard } from "@/components/course/CourseCard";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/context/AuthContext";
import { getEnrollments, getProgress, progressPct, useLearningStore } from "@/lib/learningStore";
import { courseById } from "@/data/seed";
import { getCourseContent, flattenLectures } from "@/data/courseContent";

export function MyCourses() {
  const { user } = useAuth();
  useLearningStore();

  const enrollments = Object.keys(getEnrollments(user?.uid));
  const items = enrollments
    .map((courseId) => {
      const course = courseById(courseId);
      if (!course) return null;
      const content = getCourseContent(courseId);
      const lectures = flattenLectures(content);
      const prog = getProgress(user?.uid, courseId);
      const last = lectures.find((l) => l.id === prog.lastLectureId) || lectures[0];
      return {
        course,
        enrollment: {
          progress: progressPct(lectures.length, prog.completed.length),
          completedLectures: prog.completed.length,
          totalLectures: lectures.length,
          lastLecture: last?.title || "Start learning",
        },
      };
    })
    .filter(Boolean);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">My Courses</h1>
        <p className="mt-1 text-muted-foreground">Pick up where you left off.</p>
      </header>

      {items.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-border py-16 text-center">
          <span className="flex size-12 items-center justify-center rounded-xl bg-secondary text-primary">
            <BookOpen className="size-6" />
          </span>
          <p className="font-medium">You're not enrolled in any courses yet</p>
          <p className="max-w-sm text-sm text-muted-foreground">Browse the catalog and enrol to start learning towards a verifiable certificate.</p>
          <Button asChild className="mt-2"><Link to="/courses"><Compass className="size-4" /> Browse catalog</Link></Button>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {items.map(({ course, enrollment }) => (
            <CourseCard key={course.id} course={course} enrollment={enrollment} />
          ))}
        </div>
      )}
    </div>
  );
}
