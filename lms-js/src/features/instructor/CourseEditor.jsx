import { useRef, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { toast } from "sonner";
import {
  ChevronLeft, Save, Send, Plus, Trash2, ArrowUp, ArrowDown, X, GripVertical,
  Upload, Loader2, Image as ImageIcon, ExternalLink, CheckCircle2,
} from "lucide-react";
import { getCourse, saveCourse } from "@/lib/authoringStore";
import { publishToCatalog } from "@/lib/appData";
import { uploadFile } from "@/lib/storage";
import { slugify } from "@/lib/utils";
import { CATEGORIES } from "@/data/seed";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { lectureMeta } from "@/components/course/lectureMeta";

const LEVELS = ["Beginner", "Intermediate", "Advanced"];
const TYPES = ["video", "notes", "quiz", "coding"];
const STATUS_VARIANT = { published: "success", in_review: "warning", draft: "secondary", rejected: "destructive" };

function move(arr, i, dir) {
  const j = i + dir;
  if (j < 0 || j >= arr.length) return arr;
  const next = [...arr];
  [next[i], next[j]] = [next[j], next[i]];
  return next;
}

/** Upload a file to Firebase Storage and return its URL via onUploaded. */
function Uploader({ label, accept, path, onUploaded, small }) {
  const [pct, setPct] = useState(null);
  const inputRef = useRef();
  async function onChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    setPct(0);
    try {
      const safe = `${Date.now()}-${file.name.replace(/\s+/g, "_")}`;
      const url = await uploadFile(`${path}/${safe}`, file, setPct);
      onUploaded(url);
      toast.success(`${label} uploaded`);
    } catch (err) {
      toast.error("Upload failed", { description: err?.message });
    } finally {
      setPct(null);
      if (inputRef.current) inputRef.current.value = "";
    }
  }
  return (
    <Button type="button" variant="outline" size={small ? "sm" : "default"} onClick={() => inputRef.current?.click()} disabled={pct != null}>
      {pct != null ? <><Loader2 className="size-4 animate-spin" /> {pct}%</> : <><Upload className="size-4" /> Upload {label.toLowerCase()}</>}
      <input ref={inputRef} type="file" accept={accept} className="sr-only" onChange={onChange} />
    </Button>
  );
}

export function CourseEditor() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { profile } = useAuth();
  const original = getCourse(id);
  const [course, setCourse] = useState(original);
  const [saving, setSaving] = useState(false);

  if (!course) {
    return (
      <div className="flex min-h-[50vh] flex-col items-center justify-center gap-3">
        <p className="text-lg font-medium">Course not found</p>
        <Button asChild><Link to="/instructor/courses">Back to courses</Link></Button>
      </div>
    );
  }

  const set = (patch) => setCourse((c) => ({ ...c, ...patch }));
  const setSections = (sections) => set({ sections });
  const slug = course.slug || slugify(course.title || course.id);

  async function save(nextStatus) {
    setSaving(true);
    const updated = { ...course, slug, ...(nextStatus ? { status: nextStatus } : {}) };
    saveCourse(updated);
    setCourse(updated);
    try {
      await publishToCatalog(updated, profile?.displayName);
      toast.success(nextStatus === "in_review" ? "Submitted & live in the catalog" : "Saved & live in the catalog");
    } catch (err) {
      toast.error("Saved locally, but publishing to catalog failed", { description: err?.message });
    } finally {
      setSaving(false);
    }
    if (nextStatus === "in_review") navigate("/instructor/courses");
  }

  // ---- Outcomes ----
  const setOutcome = (i, v) => set({ outcomes: course.outcomes.map((o, idx) => (idx === i ? v : o)) });
  const addOutcome = () => set({ outcomes: [...course.outcomes, ""] });
  const removeOutcome = (i) => set({ outcomes: course.outcomes.filter((_, idx) => idx !== i) });

  // ---- Sections / lectures ----
  const addSection = () => setSections([...course.sections, { id: `s${Date.now()}`, title: "New section", lectures: [] }]);
  const updateSection = (si, patch) => setSections(course.sections.map((s, i) => (i === si ? { ...s, ...patch } : s)));
  const removeSection = (si) => setSections(course.sections.filter((_, i) => i !== si));
  const moveSection = (si, dir) => setSections(move(course.sections, si, dir));

  const addLecture = (si) => updateSection(si, { lectures: [...course.sections[si].lectures, { id: `l${Date.now()}`, title: "New lecture", type: "video", duration: 300, freePreview: false }] });
  const updateLecture = (si, li, patch) =>
    updateSection(si, { lectures: course.sections[si].lectures.map((l, i) => (i === li ? { ...l, ...patch } : l)) });
  const removeLecture = (si, li) => updateSection(si, { lectures: course.sections[si].lectures.filter((_, i) => i !== li) });
  const moveLecture = (si, li, dir) => updateSection(si, { lectures: move(course.sections[si].lectures, li, dir) });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Button asChild variant="ghost" size="icon"><Link to="/instructor/courses" aria-label="Back"><ChevronLeft className="size-5" /></Link></Button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display text-xl font-semibold tracking-tight">{course.title || "Untitled course"}</h1>
              <Badge variant={STATUS_VARIANT[course.status]}>{course.status.replace("_", " ")}</Badge>
            </div>
            <p className="text-sm text-muted-foreground">{course.sections.reduce((s, sec) => s + sec.lectures.length, 0)} lectures</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="ghost"><Link to={`/courses/${slug}`}><ExternalLink className="size-4" /> View in catalog</Link></Button>
          <Button variant="outline" onClick={() => save()} disabled={saving}>{saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />} Save</Button>
          {course.status !== "published" && (
            <Button onClick={() => save("in_review")} disabled={saving}><Send className="size-4" /> Submit for review</Button>
          )}
        </div>
      </div>

      <Tabs defaultValue="details">
        <TabsList>
          <TabsTrigger value="details">Details</TabsTrigger>
          <TabsTrigger value="curriculum">Curriculum</TabsTrigger>
        </TabsList>

        {/* Details */}
        <TabsContent value="details">
          <div className="grid gap-6 lg:grid-cols-2">
            <Card>
              <CardContent className="space-y-4 p-5">
                <Field label="Course title">
                  <Input value={course.title} onChange={(e) => set({ title: e.target.value })} placeholder="e.g. Digital Forensics & Incident Response" />
                </Field>
                <Field label="Subtitle">
                  <Textarea value={course.subtitle} onChange={(e) => set({ subtitle: e.target.value })} rows={2} placeholder="A short, compelling summary." />
                </Field>

                {/* Cover image */}
                <Field label="Cover image">
                  <div className="flex items-center gap-3">
                    <div className="h-16 w-28 shrink-0 overflow-hidden rounded-md border border-border bg-muted">
                      {course.image ? (
                        <img src={course.image} alt="" className="size-full object-cover" />
                      ) : (
                        <div className="grid size-full place-items-center text-muted-foreground"><ImageIcon className="size-5" /></div>
                      )}
                    </div>
                    <div className="flex-1 space-y-2">
                      <Uploader label="Image" accept="image/*" path={`courses/${course.id}/images`} onUploaded={(url) => set({ image: url })} small />
                      <Input value={course.image || ""} onChange={(e) => set({ image: e.target.value })} placeholder="…or paste an image URL" className="text-xs" />
                    </div>
                  </div>
                </Field>

                <div className="grid grid-cols-2 gap-3">
                  <Field label="Category">
                    <Select value={course.categoryId} onValueChange={(v) => set({ categoryId: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {CATEGORIES.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </Field>
                  <Field label="Level">
                    <Select value={course.level} onValueChange={(v) => set({ level: v })}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {LEVELS.map((l) => <SelectItem key={l} value={l}>{l}</SelectItem>)}
                      </SelectContent>
                    </Select>
                  </Field>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Language">
                    <Input value={course.language} onChange={(e) => set({ language: e.target.value })} />
                  </Field>
                  <Field label="Price (₹)">
                    <Input type="number" value={course.price} onChange={(e) => set({ price: Number(e.target.value) })} />
                  </Field>
                </div>
                <p className="text-xs text-muted-foreground">Saving publishes the course to the catalog so learners can find and enrol.</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-5">
                <div className="mb-3 flex items-center justify-between">
                  <p className="text-sm font-medium">What learners will learn</p>
                  <Button variant="outline" size="sm" onClick={addOutcome}><Plus className="size-4" /> Add</Button>
                </div>
                <div className="space-y-2">
                  {course.outcomes.length === 0 && <p className="text-sm text-muted-foreground">No outcomes yet.</p>}
                  {course.outcomes.map((o, i) => (
                    <div key={i} className="flex items-center gap-2">
                      <Input value={o} onChange={(e) => setOutcome(i, e.target.value)} placeholder="Learning outcome" />
                      <Button variant="ghost" size="icon" onClick={() => removeOutcome(i)} aria-label="Remove"><X className="size-4" /></Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Curriculum */}
        <TabsContent value="curriculum">
          <div className="space-y-4">
            {course.sections.map((section, si) => (
              <Card key={section.id}>
                <CardContent className="p-4">
                  <div className="flex items-center gap-2">
                    <GripVertical className="size-4 text-muted-foreground" />
                    <Input value={section.title} onChange={(e) => updateSection(si, { title: e.target.value })} className="font-medium" />
                    <Button variant="ghost" size="icon" onClick={() => moveSection(si, -1)} aria-label="Move up"><ArrowUp className="size-4" /></Button>
                    <Button variant="ghost" size="icon" onClick={() => moveSection(si, 1)} aria-label="Move down"><ArrowDown className="size-4" /></Button>
                    <Button variant="ghost" size="icon" onClick={() => removeSection(si)} aria-label="Delete section"><Trash2 className="size-4 text-destructive" /></Button>
                  </div>

                  <div className="mt-3 space-y-3 pl-6">
                    {section.lectures.map((lecture, li) => {
                      const { icon: Icon } = lectureMeta(lecture.type);
                      return (
                        <div key={lecture.id} className="rounded-md border border-border p-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <Icon className="size-4 shrink-0 text-muted-foreground" />
                            <Input value={lecture.title} onChange={(e) => updateLecture(si, li, { title: e.target.value })} className="min-w-40 flex-1" />
                            <Select value={lecture.type} onValueChange={(v) => updateLecture(si, li, { type: v })}>
                              <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
                              <SelectContent>
                                {TYPES.map((t) => <SelectItem key={t} value={t}>{lectureMeta(t).label}</SelectItem>)}
                              </SelectContent>
                            </Select>
                            <Input type="number" value={lecture.duration} onChange={(e) => updateLecture(si, li, { duration: Number(e.target.value) })} className="w-20" title="Duration (s)" />
                            <label className="flex items-center gap-1.5 text-xs text-muted-foreground">
                              <Switch checked={lecture.freePreview} onCheckedChange={(v) => updateLecture(si, li, { freePreview: v })} /> Preview
                            </label>
                            <Button variant="ghost" size="icon" onClick={() => moveLecture(si, li, -1)} aria-label="Up"><ArrowUp className="size-4" /></Button>
                            <Button variant="ghost" size="icon" onClick={() => moveLecture(si, li, 1)} aria-label="Down"><ArrowDown className="size-4" /></Button>
                            <Button variant="ghost" size="icon" onClick={() => removeLecture(si, li)} aria-label="Remove"><X className="size-4" /></Button>
                          </div>

                          {lecture.type === "video" && (
                            <div className="mt-2 flex flex-wrap items-center gap-2 border-t border-border pt-2">
                              <Uploader label="Video" accept="video/*" path={`courses/${course.id}/videos`} onUploaded={(url) => updateLecture(si, li, { video: { url } })} small />
                              <Input value={lecture.video?.url || ""} onChange={(e) => updateLecture(si, li, { video: { url: e.target.value } })} placeholder="…or paste a video URL (Firebase Storage / HLS)" className="min-w-48 flex-1 text-xs" />
                              {lecture.video?.url && <Badge variant="success"><CheckCircle2 className="size-3.5" /> video set</Badge>}
                            </div>
                          )}
                        </div>
                      );
                    })}
                    <Button variant="ghost" size="sm" onClick={() => addLecture(si)}><Plus className="size-4" /> Add lecture</Button>
                  </div>
                </CardContent>
              </Card>
            ))}
            <Button variant="outline" onClick={addSection}><Plus className="size-4" /> Add section</Button>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      {children}
    </div>
  );
}
