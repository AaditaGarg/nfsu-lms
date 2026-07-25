import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { toast } from "sonner";
import { ChevronLeft, Check, X, Eye, Rocket, Medal, Trophy } from "lucide-react";
import {
  useEvents, getEvent, setSelection, releaseProblem, scoreSubmission, declareResults,
} from "@/lib/eventStore";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export function AdminEventDetail() {
  const { id } = useParams();
  useEvents();
  const event = getEvent(id);
  const [viewing, setViewing] = useState(null);

  if (!event) return <div className="py-16 text-center text-muted-foreground">Event not found. <Link to="/admin/events" className="text-primary underline">Back</Link></div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Button asChild variant="ghost" size="icon"><Link to="/admin/events" aria-label="Back"><ChevronLeft className="size-5" /></Link></Button>
        <div>
          <div className="flex items-center gap-2"><h1 className="font-display text-xl font-semibold tracking-tight">{event.title}</h1><Badge variant="info">{event.status}</Badge></div>
          <p className="text-sm text-muted-foreground">{event.registrations.length} registrations</p>
        </div>
      </div>

      <Tabs defaultValue="registrations">
        <TabsList>
          <TabsTrigger value="registrations">Registrations</TabsTrigger>
          <TabsTrigger value="problem">Problem</TabsTrigger>
          <TabsTrigger value="results">Judging &amp; Results</TabsTrigger>
        </TabsList>

        {/* Registrations & selection */}
        <TabsContent value="registrations">
          <Card>
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border text-left text-xs uppercase tracking-wider text-muted-foreground">
                      <th className="px-5 py-3 font-medium">Team</th>
                      <th className="px-5 py-3 font-medium">Members</th>
                      <th className="px-5 py-3 font-medium">Screening</th>
                      <th className="px-5 py-3 text-right font-medium">Decision</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {event.registrations.map((r) => (
                      <tr key={r.id} className="hover:bg-accent/40">
                        <td className="px-5 py-3 font-medium">{r.teamName}</td>
                        <td className="px-5 py-3 text-muted-foreground">{(r.members || []).join(", ")}</td>
                        <td className="px-5 py-3"><Button variant="ghost" size="sm" onClick={() => setViewing(r)}><Eye className="size-4" /> View</Button></td>
                        <td className="px-5 py-3">
                          <div className="flex justify-end gap-1">
                            {r.selected === null ? (
                              <>
                                <Button size="sm" onClick={() => setSelection(event.id, r.id, true)}><Check className="size-4" /> Select</Button>
                                <Button variant="ghost" size="icon" onClick={() => setSelection(event.id, r.id, false)} aria-label="Reject"><X className="size-4 text-destructive" /></Button>
                              </>
                            ) : r.selected ? (
                              <Badge variant="success">Selected</Badge>
                            ) : (
                              <Badge variant="secondary">Rejected</Badge>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Problem release */}
        <TabsContent value="problem">
          <Card>
            <CardContent className="p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium">Release to selected teams</p>
                <Switch checked={event.problemStatement.released} onCheckedChange={(v) => { releaseProblem(event.id, v); toast.success(v ? "Problem released" : "Problem hidden"); }} />
              </div>
              <div className="mt-4 rounded-lg border border-border p-4">
                <p className="flex items-center gap-2 font-semibold"><Rocket className="size-4 text-primary" /> {event.problemStatement.title}</p>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{event.problemStatement.body || "No problem statement text yet."}</p>
                <p className="mt-3 text-xs text-muted-foreground">{event.problemStatement.released ? "Visible to selected teams." : "Hidden until released."}</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Judging & results */}
        <TabsContent value="results">
          <div className="space-y-4">
            <Card>
              <CardContent className="p-0">
                <div className="flex items-center justify-between border-b border-border px-5 py-3">
                  <h2 className="text-sm font-semibold">Submissions from selected teams</h2>
                  <Button size="sm" onClick={() => { declareResults(event.id); toast.success("Results declared"); }}><Medal className="size-4" /> Declare results</Button>
                </div>
                <table className="w-full text-sm">
                  <tbody className="divide-y divide-border">
                    {event.registrations.filter((r) => r.selected).map((r) => (
                      <tr key={r.id} className="hover:bg-accent/40">
                        <td className="px-5 py-3 font-medium">{r.teamName}</td>
                        <td className="px-5 py-3 text-muted-foreground">
                          {r.submission?.link ? <a href={r.submission.link} className="text-primary underline" target="_blank" rel="noreferrer">Submission</a> : <span className="text-xs">No submission</span>}
                        </td>
                        <td className="px-5 py-3">
                          <div className="flex items-center justify-end gap-2">
                            <span className="text-xs text-muted-foreground">Score</span>
                            <Input type="number" defaultValue={r.submission?.score ?? ""} onBlur={(e) => scoreSubmission(event.id, r.id, Number(e.target.value))} className="w-20" disabled={!r.submission} />
                          </div>
                        </td>
                      </tr>
                    ))}
                    {event.registrations.filter((r) => r.selected).length === 0 && (
                      <tr><td className="px-5 py-6 text-center text-sm text-muted-foreground">No teams selected yet.</td></tr>
                    )}
                  </tbody>
                </table>
              </CardContent>
            </Card>

            {event.results.length > 0 && (
              <Card>
                <CardContent className="p-5">
                  <p className="mb-3 flex items-center gap-2 font-semibold"><Trophy className="size-4 text-gold" /> Final leaderboard</p>
                  <ol className="space-y-1.5">
                    {event.results.map((r) => (
                      <li key={r.rank} className="flex items-center gap-3 rounded-md border border-border px-3 py-2 text-sm">
                        <span className="flex size-6 items-center justify-center rounded-full bg-secondary text-xs font-semibold">{r.rank}</span>
                        <span className="flex-1">{r.name}</span>
                        <span className="font-medium tabular-nums">{r.score}</span>
                      </li>
                    ))}
                  </ol>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>
      </Tabs>

      {/* Screening view */}
      <Dialog open={Boolean(viewing)} onOpenChange={(o) => !o && setViewing(null)}>
        <DialogContent>
          <DialogHeader><DialogTitle>Screening - {viewing?.teamName}</DialogTitle></DialogHeader>
          {viewing && (
            <div className="space-y-3">
              <p className="text-sm text-muted-foreground">Members: {(viewing.members || []).join(", ")}</p>
              {event.screeningQuestions.map((q) => (
                <div key={q.id}>
                  <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">{q.label}</p>
                  <p className="mt-0.5 text-sm">{viewing.answers?.[q.id] || <span className="text-muted-foreground">-</span>}</p>
                </div>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
