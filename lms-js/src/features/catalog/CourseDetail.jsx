import { useParams, Link } from "react-router-dom";
import { Check, ChevronRight, MapPin, ExternalLink } from "lucide-react";
import { courseBySlug, categoryById, programMeta } from "@/data/seed";
import { getCourseContent, courseTotals } from "@/data/courseContent";
import { programFor } from "@/data/programs";
import { PUNE_CAMPUS } from "@/data/institution";
import { coursePhoto } from "@/data/photos";
import { LectureTypeIcon } from "@/components/course/lectureMeta";
import { NotFound } from "@/features/misc/NotFound";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ApplyAction } from "@/components/application/ApplyAction";
import { formatDuration, formatMoney } from "@/lib/format";

function Section({ id, title, children }) {
  return (
    <section id={id} className="scroll-mt-24 border-t border-border pt-8 first:border-t-0 first:pt-0">
      <h2 className="font-display text-2xl font-semibold tracking-tight">{title}</h2>
      <div className="mt-4">{children}</div>
    </section>
  );
}

export function CourseDetail() {
  const { slug } = useParams();
  const course = courseBySlug(slug);
  if (!course) return <NotFound />;

  const content = getCourseContent(course.id);
  const totals = courseTotals(content);
  const category = categoryById(course.categoryId);
  const meta = programMeta(course);
  const program = programFor(course);
  const photo = coursePhoto(course);

  const facts = [
    { k: "Duration", v: meta.duration },
    { k: "Mode", v: meta.mode },
    { k: "Level", v: course.level },
    { k: "Fee", v: program.free ? "Free" : `${formatMoney(program.fee)}${course.official ? "*" : ""}` },
  ];

  return (
    <div className="pb-24 lg:pb-0">
      {/* Header */}
      <header className="border-b border-border bg-secondary/40">
        <div className="mx-auto max-w-content px-4 py-8 sm:px-6 lg:py-12">
          <nav className="flex flex-wrap items-center gap-1 text-sm text-muted-foreground" aria-label="Breadcrumb">
            <Link to="/courses" className="hover:text-foreground">Programmes</Link>
            <ChevronRight className="size-3.5" />
            <Link to={`/courses?category=${category?.id}`} className="hover:text-foreground">{category?.name}</Link>
          </nav>
          <div className="mt-5 grid gap-8 lg:grid-cols-[1.25fr_1fr] lg:items-center">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant={course.official ? "default" : "secondary"}>{meta.type}</Badge>
                {course.department && <span className="text-sm text-muted-foreground">{course.department}</span>}
              </div>
              <h1 className="mt-3 font-display text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">{course.title}</h1>
              <p className="mt-3 max-w-2xl text-lg text-muted-foreground">{course.subtitle}</p>
            </div>
            {photo && (
              <figure>
                <img src={photo.src} alt="" className="aspect-[16/10] w-full rounded-xl object-cover shadow-sm" />
                {photo.by && (
                  <figcaption className="mt-2 text-right text-[11px] text-muted-foreground">
                    Photo: <a href={photo.url} target="_blank" rel="noreferrer" className="hover:underline">{photo.by} / Unsplash</a>
                  </figcaption>
                )}
              </figure>
            )}
          </div>
          <dl className="mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-border bg-border sm:grid-cols-4">
            {facts.map((f) => (
              <div key={f.k} className="bg-card px-4 py-3">
                <dt className="text-xs text-muted-foreground">{f.k}</dt>
                <dd className="mt-0.5 text-sm font-medium">{f.v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </header>

      <div className="mx-auto grid max-w-content gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[1.6fr_1fr]">
        <div className="min-w-0 space-y-10">
          <Section id="learn" title="What you'll learn">
            <ul className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
              {course.outcomes.map((o) => (
                <li key={o} className="flex items-start gap-2.5 text-sm">
                  <Check className="mt-0.5 size-4 shrink-0 text-primary" /> {o}
                </li>
              ))}
            </ul>
          </Section>

          <Section id="eligibility" title="Who can apply">
            <ul className="space-y-2">
              {program.eligibility.map((e) => (
                <li key={e} className="flex items-start gap-2.5 text-sm">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-foreground/60" /> {e}
                </li>
              ))}
            </ul>
            <p className="mt-4 text-sm text-muted-foreground">
              Admission is by application. Decisions usually take {program.reviewTime}.
            </p>
          </Section>

          <Section id="curriculum" title="Curriculum">
            <p className="-mt-2 mb-4 text-sm text-muted-foreground tabular-nums">
              {totals.sectionCount} modules · {totals.lectureCount} lessons
            </p>
            <Card className="overflow-hidden">
              <Accordion type="multiple" defaultValue={[content.sections[0]?.id]} className="divide-y divide-border">
                {content.sections.map((section, i) => (
                  <AccordionItem key={section.id} value={section.id} className="border-b-0 px-5">
                    <AccordionTrigger className="hover:no-underline">
                      <span className="flex flex-1 items-baseline gap-3 text-left">
                        <span className="w-6 shrink-0 text-xs text-muted-foreground tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                        <span className="font-medium">{section.title}</span>
                        <span className="ml-auto pr-3 text-xs font-normal text-muted-foreground">{section.lectures.length} lessons</span>
                      </span>
                    </AccordionTrigger>
                    <AccordionContent>
                      <ul className="pb-1 pl-9">
                        {section.lectures.map((lecture) => (
                          <li key={lecture.id} className="flex items-center gap-3 py-1.5 text-sm">
                            <LectureTypeIcon type={lecture.type} className="size-4 shrink-0 text-muted-foreground" />
                            <span className="flex-1">{lecture.title}</span>
                            {lecture.freePreview ? (
                              <Link to={`/learn/${course.slug}?lecture=${lecture.id}`} className="text-xs font-medium text-primary hover:underline">Preview</Link>
                            ) : (
                              <span className="text-xs text-muted-foreground tabular-nums">{formatDuration(lecture.duration)}</span>
                            )}
                          </li>
                        ))}
                      </ul>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </Card>
          </Section>

          <Section id="faculty" title="Taught by">
            <p className="font-medium">{course.instructor.name}</p>
            <p className="text-sm text-muted-foreground">{course.instructor.title}</p>
          </Section>

          {course.official && (
            <Section id="campus" title="Where you'll study">
              <div className="flex items-start gap-3 text-sm">
                <MapPin className="mt-0.5 size-4 shrink-0 text-primary" />
                <div>
                  <p className="font-medium">{PUNE_CAMPUS.name}</p>
                  <p className="text-muted-foreground">{PUNE_CAMPUS.address.join(", ")}</p>
                  <a href={PUNE_CAMPUS.website} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-1 font-medium text-primary hover:underline">
                    Official programme page <ExternalLink className="size-3.5" />
                  </a>
                </div>
              </div>
            </Section>
          )}

          {content.faq?.length > 0 && (
            <Section id="faq" title="Questions">
              <Accordion type="single" collapsible>
                {content.faq.map((f, i) => (
                  <AccordionItem key={i} value={`faq-${i}`}>
                    <AccordionTrigger className="text-left">{f.q}</AccordionTrigger>
                    <AccordionContent className="text-muted-foreground">{f.a}</AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </Section>
          )}

          {course.official && (
            <p className="text-xs text-muted-foreground">
              *Programme name, duration and department are from pune.nfsu.ac.in. Fee, curriculum and eligibility shown here are indicative for this prototype.
            </p>
          )}
        </div>

        <aside>
          <div className="lg:sticky lg:top-20">
            <Card className="overflow-hidden">
              <div className="p-5">
                <ApplyAction course={course} />
              </div>
            </Card>
          </div>
        </aside>
      </div>
    </div>
  );
}
