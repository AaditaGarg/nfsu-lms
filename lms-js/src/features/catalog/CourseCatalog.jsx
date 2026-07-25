import { useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Search, SlidersHorizontal } from "lucide-react";
import { CourseCard } from "@/components/course/CourseCard";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { COURSES, CATEGORIES } from "@/data/seed";
import { cn } from "@/components/ui/utils";

export function CourseCatalog() {
  const [params, setParams] = useSearchParams();
  const activeCategory = params.get("category") || "all";
  const [query, setQuery] = useState("");

  const results = useMemo(() => {
    return COURSES.filter((c) => {
      const matchCat = activeCategory === "all" || c.categoryId === activeCategory;
      const matchQuery =
        !query ||
        c.title.toLowerCase().includes(query.toLowerCase()) ||
        c.subtitle.toLowerCase().includes(query.toLowerCase()) ||
        c.instructor.name.toLowerCase().includes(query.toLowerCase());
      return matchCat && matchQuery;
    });
  }, [activeCategory, query]);

  function setCategory(id) {
    if (id === "all") {
      params.delete("category");
    } else {
      params.set("category", id);
    }
    setParams(params, { replace: true });
  }

  return (
    <div>
      <div className="border-b border-border bg-card">
        <div className="mx-auto max-w-content px-4 py-10 sm:px-6">
          <p className="rule-gold text-xs font-semibold uppercase tracking-wider text-muted-foreground">Catalog</p>
          <h1 className="mt-4 font-display text-3xl font-semibold tracking-tight sm:text-4xl">Courses</h1>
          <p className="mt-2 max-w-2xl text-muted-foreground">
            Professional programmes in forensic science, digital forensics, cyber security and law - each with a verifiable certificate.
          </p>
          <div className="relative mt-6 max-w-md">
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search courses, topics or instructors"
              className="pl-9"
              aria-label="Search courses"
            />
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-content px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 inline-flex items-center gap-1.5 text-sm text-muted-foreground">
            <SlidersHorizontal className="size-4" /> Filter
          </span>
          <CategoryChip label="All" active={activeCategory === "all"} onClick={() => setCategory("all")} />
          {CATEGORIES.map((c) => (
            <CategoryChip key={c.id} label={c.name} active={activeCategory === c.id} onClick={() => setCategory(c.id)} />
          ))}
        </div>

        <p className="mt-6 text-sm text-muted-foreground">{results.length} course{results.length === 1 ? "" : "s"}</p>

        {results.length > 0 ? (
          <div className="mt-4 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {results.map((course) => (
              <CourseCard key={course.id} course={course} />
            ))}
          </div>
        ) : (
          <div className="mt-10 rounded-lg border border-dashed border-border py-16 text-center">
            <p className="font-medium">No courses match your search</p>
            <p className="mt-1 text-sm text-muted-foreground">Try a different keyword or category.</p>
          </div>
        )}
      </div>
    </div>
  );
}

function CategoryChip({ label, active, onClick }) {
  return (
    <button onClick={onClick}>
      <Badge
        variant={active ? "default" : "outline"}
        className={cn("cursor-pointer px-3 py-1", !active && "hover:border-primary/40 hover:text-primary")}
      >
        {label}
      </Badge>
    </button>
  );
}
