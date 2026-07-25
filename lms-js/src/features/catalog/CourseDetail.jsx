import { useParams, Link, useNavigate } from "react-router-dom";
import {
  Star, Users, Globe, CheckCircle2, PlayCircle,
  ChevronRight, ShieldCheck, Signal,
} from "lucide-react";
import { courseBySlug, categoryById } from "@/data/seed";
import { getCourseContent, courseTotals } from "@/data/courseContent";
import { CourseThumb } from "@/components/course/CourseThumb";
import { LectureTypeIcon, lectureMeta } from "@/components/course/lectureMeta";
import { NotFound } from "@/features/misc/NotFound";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/accordion";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useAuth } from "@/context/AuthContext";
import { isEnrolled, useLearningStore } from "@/lib/learningStore";
import { formatMoney, formatCompact, formatDuration, formatDate } from "@/lib/format";
import { initials } from "@/lib/utils";

export function CourseDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  useLearningStore(); // re-render on enrolment change
  const course = courseBySlug(slug);
  if (!course) return <NotFound />;

  const content = getCourseContent(course.id);
  const totals = courseTotals(content);
  const category = categoryById(course.categoryId);
  const enrolled = isEnrolled(user?.uid, course.id);

  return (
    <div>
      {/* Hero */}
      <div className="border-b border-border bg-sidebar text-sidebar-foreground">
        <div className="mx-auto grid max-w-content gap-8 px-4 py-12 sm:px-6 lg:grid-cols-[1.6fr_1fr]">
          <div>
            <nav className="flex items-center gap-1.5 text-sm text-white/50">
              <Link to="/courses" className="hover:text-white">Courses</Link>
              <ChevronRight className="size-3.5" />
              <Link to={`/courses?category=${category?.id}`} className="hover:text-white">{category?.name}</Link>
            </nav>
            <h1 className="mt-3 font-display text-3xl font-semibold tracking-tight text-white sm:text-4xl">{course.title}</h1>
            <p className="mt-3 max-w-2xl text-white/70">{course.subtitle}</p>
            <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-white/70">
              <span className="inline-flex items-center gap-1.5 text-gold">
                <Star className="size-4 fill-current" />
                <span className="font-medium tabular-nums">{course.rating}</span>
                <span className="text-white/50">({formatCompact(course.ratingCount)} ratings)</span>
              </span>
              <span className="inline-flex items-center gap-1.5"><Users className="size-4" /> {formatCompact(course.studentsEnrolled)} learners</span>
              <span className="inline-flex items-center gap-1.5"><Signal className="size-4" /> {course.level}</span>
              <span className="inline-flex items-center gap-1.5"><Globe className="size-4" /> {course.language}</span>
            </div>
            <p className="mt-4 text-sm text-white/60">Created by <span className="font-medium text-white">{course.instructor.name}</span> · {course.instructor.title}</p>
          </div>
        </div>
      </div>

      <div className="mx-auto grid max-w-content gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[1.6fr_1fr]">
        {/* Main */}
        <div className="space-y-10">
          {/* Outcomes */}
          <Card className="p-6">
            <h2 className="text-lg font-semibold tracking-tight">What you'll learn</h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {course.outcomes.map((o) => (
                <li key={o} className="flex items-start gap-2.5 text-sm">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-success" /> {o}
                </li>
              ))}
            </ul>
          </Card>

          {/* Curriculum */}
          <section>
            <div className="mb-4 flex items-end justify-between">
              <h2 className="text-lg font-semibold tracking-tight">Course content</h2>
              <p className="text-sm text-muted-foreground tabular-nums">
                {totals.sectionCount} sections · {totals.lectureCount} lectures · {formatDuration(totals.seconds)}
              </p>
            </div>
            <Card className="overflow-hidden">
              <Accordion type="multiple" defaultValue={["s1"]} className="divide-y divide-border">
                {content.sections.map((section) => (
                  <AccordionItem key={section.id} value={section.id} className="border-b-0 px-5">
                    <AccordionTrigger>
                      <span className="flex-1">
                        <span className="font-semibold">{section.title}</span>
                        <span className="ml-2 text-xs font-normal text-muted-foreground">{section.lectures.length} lectures</span>
                      </span>
                    </AccordionTrigger>
                    <AccordionContent>
                      <ul className="space-y-0.5">
                        {section.lectures.map((lecture) => {
                          const { label } = lectureMeta(lecture.type);
                          const openable = lecture.freePreview;
                          return (
                            <li key={lecture.id} className="flex items-center gap-3 rounded-md px-2 py-2 hover:bg-accent">
                              <LectureTypeIcon type={lecture.type} className="size-4 shrink-0 text-muted-foreground" />
                              <span className="flex-1 text-sm">{lecture.title}</span>
                              {lecture.freePreview && (
                                <Link to={`/learn/${course.slug}?lecture=${lecture.id}`}>
                                  <Badge variant="info" className="cursor-pointer">Preview</Badge>
                                </Link>
                              )}
                              <span className="hidden text-xs text-muted-foreground tabular-nums sm:inline">{label}</span>
                              <span className="w-14 text-right text-xs text-muted-foreground tabular-nums">
                                {openable ? <PlayCircle className="ml-auto size-4 text-primary" /> : formatDuration(lecture.duration)}
                              </span>
                            </li>
                          );
                        })}
                      </ul>
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </Card>
          </section>

          {/* Prerequisites */}
          <section>
            <h2 className="text-lg font-semibold tracking-tight">Requirements</h2>
            <ul className="mt-3 space-y-2">
              {content.prerequisites.map((p) => (
                <li key={p} className="flex items-start gap-2.5 text-sm text-muted-foreground">
                  <span className="mt-2 size-1.5 shrink-0 rounded-full bg-muted-foreground" /> {p}
                </li>
              ))}
            </ul>
          </section>

          {/* Instructor */}
          <section>
            <h2 className="text-lg font-semibold tracking-tight">Instructor</h2>
            <div className="mt-4 flex items-start gap-4">
              <Avatar className="size-14">
                <AvatarFallback className="bg-primary text-primary-foreground text-lg">{initials(course.instructor.name)}</AvatarFallback>
              </Avatar>
              <div>
                <p className="font-medium">{course.instructor.name}</p>
                <p className="text-sm text-muted-foreground">{course.instructor.title}</p>
                <p className="mt-2 max-w-prose text-sm leading-relaxed text-muted-foreground">
                  An NFSU faculty member with extensive field and courtroom experience, {course.instructor.name.split(" ").slice(-1)[0]} has trained investigators and examiners across law-enforcement and industry.
                </p>
              </div>
            </div>
          </section>

          {/* Reviews */}
          <section>
            <h2 className="text-lg font-semibold tracking-tight">Learner reviews</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {content.reviews.map((r) => (
                <Card key={r.name} className="p-4">
                  <div className="flex items-center gap-2">
                    <Avatar className="size-8"><AvatarFallback>{initials(r.name)}</AvatarFallback></Avatar>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{r.name}</p>
                      <div className="flex items-center gap-0.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} className={i < r.rating ? "size-3 fill-gold text-gold" : "size-3 text-muted"} />
                        ))}
                      </div>
                    </div>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{r.body}</p>
                </Card>
              ))}
            </div>
          </section>

          {/* FAQ */}
          <section>
            <h2 className="text-lg font-semibold tracking-tight">Frequently asked</h2>
            <Accordion type="single" collapsible className="mt-3">
              {content.faq.map((f, i) => (
                <AccordionItem key={i} value={`faq-${i}`}>
                  <AccordionTrigger>{f.q}</AccordionTrigger>
                  <AccordionContent className="text-muted-foreground">{f.a}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </section>
        </div>

        {/* Sticky purchase card */}
        <aside>
          <div className="lg:sticky lg:top-20">
            <Card className="overflow-hidden">
              <Link to={`/learn/${course.slug}`} className="relative block">
                <CourseThumb course={course} />
                <span className="absolute inset-0 flex items-center justify-center">
                  <span className="flex size-14 items-center justify-center rounded-full bg-background/90 shadow-lg">
                    <PlayCircle className="size-7 text-primary" />
                  </span>
                </span>
              </Link>
              <div className="p-5">
                {!enrolled && (
                  <div className="flex items-baseline gap-2">
                    <span className="font-display text-3xl font-semibold tracking-tight tabular-nums">{formatMoney(course.price)}</span>
                    {course.priceOriginal > course.price && (
                      <>
                        <span className="text-muted-foreground line-through tabular-nums">{formatMoney(course.priceOriginal)}</span>
                        <Badge variant="gold" className="ml-auto">
                          {Math.round((1 - course.price / course.priceOriginal) * 100)}% off
                        </Badge>
                      </>
                    )}
                  </div>
                )}

                <div className="mt-4">
                  {enrolled ? (
                    <Button className="w-full" size="lg" onClick={() => navigate(`/learn/${course.slug}`)}>
                      <PlayCircle className="size-4" /> Go to course
                    </Button>
                  ) : (
                    <Button className="w-full" size="lg" onClick={() => navigate(`/checkout/${course.slug}`)}>
                      Enrol now
                    </Button>
                  )}
                </div>
                <p className="mt-2 text-center text-xs text-muted-foreground">30-day refund policy</p>

                <Separator className="my-5" />
                <p className="text-sm font-medium">This course includes</p>
                <ul className="mt-3 space-y-2.5 text-sm text-muted-foreground">
                  {content.includes.map((inc) => (
                    <li key={inc.label} className="flex items-center gap-2.5">
                      <CheckCircle2 className="size-4 text-success" /> {inc.label}
                    </li>
                  ))}
                </ul>

                <div className="mt-5 flex items-center gap-2 rounded-md bg-gold-soft p-3 text-xs text-gold-soft-foreground">
                  <ShieldCheck className="size-4 shrink-0" />
                  Earn a verifiable NFSU certificate on passing the final exam.
                </div>
              </div>
            </Card>
          </div>
        </aside>
      </div>
    </div>
  );
}
