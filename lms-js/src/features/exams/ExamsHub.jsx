import { Link } from "react-router-dom";
import { FileCheck, Clock, Target, Award, CheckCircle2, Lock, ArrowRight } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/context/AuthContext";
import { EXAMS, examTotalMarks } from "@/data/exams";
import { courseById } from "@/data/seed";
import {
  isEnrolled, certificateForCourse, getExamAttempts, useLearningStore,
} from "@/lib/learningStore";

export function ExamsHub() {
  const { user } = useAuth();
  useLearningStore();

  const items = EXAMS.map((exam) => {
    const course = courseById(exam.courseId);
    const enrolled = isEnrolled(user?.uid, exam.courseId);
    const cert = certificateForCourse(user?.uid, exam.courseId);
    const attemptsLeft = exam.attemptsAllowed - getExamAttempts(user?.uid, exam.id);
    return { exam, course, enrolled, cert, attemptsLeft };
  });

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">Examinations</h1>
        <p className="mt-1 text-muted-foreground">Sit your final exams and earn certificates. Grading is automatic and instant.</p>
      </header>

      <div className="space-y-4">
        {items.map(({ exam, course, enrolled, cert, attemptsLeft }) => (
          <Card key={exam.id}>
            <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center">
              <span className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary">
                <FileCheck className="size-6" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="font-medium">{exam.title}</p>
                  {cert ? (
                    <Badge variant="success"><CheckCircle2 className="size-3.5" /> Certified · {cert.grade}</Badge>
                  ) : enrolled ? (
                    <Badge variant="info">Available</Badge>
                  ) : (
                    <Badge variant="outline"><Lock className="size-3" /> Enrol to unlock</Badge>
                  )}
                </div>
                <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
                  <span className="inline-flex items-center gap-1"><Clock className="size-3.5" /> {exam.durationMins} min</span>
                  <span className="inline-flex items-center gap-1"><Target className="size-3.5" /> {exam.passThreshold}% to pass</span>
                  <span className="inline-flex items-center gap-1"><Award className="size-3.5" /> {examTotalMarks(exam)} marks</span>
                  <span>{exam.questions.length} questions</span>
                </div>
              </div>
              <div className="shrink-0">
                {cert ? (
                  <Button asChild variant="outline"><Link to={`/certificate/${cert.id}`}>View certificate</Link></Button>
                ) : enrolled ? (
                  <Button asChild disabled={attemptsLeft <= 0}>
                    <Link to={`/exam/${exam.courseId}`}>{attemptsLeft > 0 ? "Start exam" : "No attempts left"} <ArrowRight className="size-4" /></Link>
                  </Button>
                ) : (
                  <Button asChild variant="outline"><Link to={`/courses/${course.slug}`}>Enrol in course</Link></Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
