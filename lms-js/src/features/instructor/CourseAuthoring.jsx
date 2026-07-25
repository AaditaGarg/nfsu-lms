import { Link, useNavigate } from "react-router-dom";
import { Plus, PencilLine, Trash2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuthoring, createCourse, deleteCourse } from "@/lib/authoringStore";
import { categoryById } from "@/data/seed";
import { formatMoney } from "@/lib/format";

const STATUS_VARIANT = { published: "success", in_review: "warning", draft: "secondary", rejected: "destructive" };

export function CourseAuthoring() {
  const { courses } = useAuthoring();
  const navigate = useNavigate();

  function newCourse() {
    const c = createCourse();
    navigate(`/instructor/courses/${c.id}`);
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">My Courses</h1>
          <p className="mt-1 text-muted-foreground">Author, edit and submit your courses for approval.</p>
        </div>
        <Button onClick={newCourse}><Plus className="size-4" /> New course</Button>
      </header>

      <div className="space-y-3">
        {courses.map((c) => {
          const cat = categoryById(c.categoryId);
          const lectures = c.sections.reduce((s, sec) => s + sec.lectures.length, 0);
          return (
            <Card key={c.id}>
              <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium">{c.title}</p>
                    <Badge variant={STATUS_VARIANT[c.status]}>{c.status.replace("_", " ")}</Badge>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">{cat?.name} · {c.level} · {lectures} lectures · {formatMoney(c.price)}</p>
                </div>
                <div className="flex gap-2">
                  <Button asChild variant="outline" size="sm"><Link to={`/instructor/courses/${c.id}`}><PencilLine className="size-4" /> Edit</Link></Button>
                  {c.status !== "published" && (
                    <Button variant="ghost" size="icon" onClick={() => deleteCourse(c.id)} aria-label="Delete"><Trash2 className="size-4 text-destructive" /></Button>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
