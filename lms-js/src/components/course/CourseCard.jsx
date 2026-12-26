import { Link } from "react-router-dom";
import { PlayCircle } from "lucide-react";
import { CourseThumb } from "./CourseThumb";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { formatMoney } from "@/lib/format";
import { programMeta } from "@/data/seed";
import { programFor } from "@/data/programs";

export function CourseCard({ course, enrollment }) {
  const enrolled = Boolean(enrollment);
  const meta = programMeta(course);
  const program = programFor(course);
  return (
    <Card className="group flex h-full flex-col overflow-hidden transition-shadow hover:shadow-md">
      <Link to={`/courses/${course.slug}`} className="block">
        <CourseThumb course={course} />
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-2 flex items-center gap-2">
          <Badge variant={course.official ? "default" : "secondary"}>{meta.type}</Badge>
          <span className="text-xs text-muted-foreground">{course.level}</span>
        </div>

        <h3 className="font-medium leading-snug tracking-tight line-clamp-2">
          <Link to={`/courses/${course.slug}`} className="hover:text-primary">
            {course.title}
          </Link>
        </h3>
        <p className="mt-1 line-clamp-1 text-sm text-muted-foreground">{course.instructor.name}</p>

        {enrolled ? (
          <div className="mt-4">
            <div className="mb-1.5 flex items-center justify-between text-xs">
              <span className="text-muted-foreground">
                {enrollment.completedLectures}/{enrollment.totalLectures} lectures
              </span>
              <span className="font-medium tabular-nums">{enrollment.progress}%</span>
            </div>
            <Progress value={enrollment.progress} tone={enrollment.progress === 100 ? "success" : "primary"} />
            <p className="mt-2 truncate text-xs text-muted-foreground">
              {enrollment.progress === 100 ? "Completed" : `Up next - ${enrollment.lastLecture}`}
            </p>
          </div>
        ) : (
          <div className="mt-auto pt-4">
            <p className="text-xs text-muted-foreground">
              {meta.mode} · {meta.duration}
            </p>
            <p className="mt-2 font-semibold tabular-nums">{program.free ? "Free" : formatMoney(program.fee)}</p>
          </div>
        )}
      </div>

      {enrolled && (
        <div className="p-4 pt-0">
          <Button asChild className="w-full" variant={enrollment.progress === 100 ? "outline" : "default"}>
            <Link to={`/learn/${course.slug}`}>
              <PlayCircle className="size-4" />
              {enrollment.progress === 100 ? "Review course" : "Continue"}
            </Link>
          </Button>
        </div>
      )}
    </Card>
  );
}
