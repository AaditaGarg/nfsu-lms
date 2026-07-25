import { Link } from "react-router-dom";
import { Star, Users, Clock, PlayCircle, Award } from "lucide-react";
import { CourseThumb } from "./CourseThumb";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import { formatMoney, formatCompact } from "@/lib/format";

export function CourseCard({ course, enrollment }) {
  const enrolled = Boolean(enrollment);
  return (
    <Card className="group flex flex-col overflow-hidden transition-base hover:-translate-y-0.5 hover:shadow-md">
      <Link to={`/courses/${course.slug}`} className="block">
        <CourseThumb course={course} />
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="mb-2 flex items-center gap-2">
          <Badge variant="secondary">{course.level}</Badge>
          {course.hasCertificate && (
            <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
              <Award className="size-3.5 text-gold" /> Certificate
            </span>
          )}
        </div>

        <h3 className="font-medium leading-snug tracking-tight line-clamp-2">
          <Link to={`/courses/${course.slug}`} className="hover:text-primary">
            {course.title}
          </Link>
        </h3>
        <p className="mt-1 text-sm text-muted-foreground">{course.instructor.name}</p>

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
          <>
            <div className="mt-3 flex items-center gap-3 text-xs text-muted-foreground">
              <span className="inline-flex items-center gap-1 text-foreground">
                <Star className="size-3.5 fill-gold text-gold" />
                <span className="font-medium tabular-nums">{course.rating}</span>
                <span className="text-muted-foreground">({formatCompact(course.ratingCount)})</span>
              </span>
              <span className="inline-flex items-center gap-1">
                <Users className="size-3.5" /> {formatCompact(course.studentsEnrolled)}
              </span>
              <span className="inline-flex items-center gap-1">
                <Clock className="size-3.5" /> {course.durationHours}h
              </span>
            </div>
            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-lg font-semibold tracking-tight tabular-nums">{formatMoney(course.price)}</span>
              {course.priceOriginal > course.price && (
                <span className="text-sm text-muted-foreground line-through tabular-nums">{formatMoney(course.priceOriginal)}</span>
              )}
            </div>
          </>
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
