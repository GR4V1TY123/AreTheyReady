import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { batchApi, candidateApi } from "../api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, FileText, Layers, Mail, RefreshCcw, Send, Sparkles } from "lucide-react";

type TabKey = "overview" | "mail" | "score" | "notes";

interface Candidate {
  resume_id: string;
  name: string;
  status: "Pending" | "Accepted" | "Rejected";
  score: number | null;
  note: string | null;
  skills: string[];
  experience?: Array<{ claims?: string[] }>;
  questions?: unknown[];
  resume_url: string;
  createdAt: string;
}

interface Batch {
  batch_id: string;
  batchName: string;
  description: string;
  requiredSkills: string[];
  note: string | null;
  capacity: number;
}

type LadderQuestion = {
  topic: string;
  difficulty: "easy" | "medium" | "hard";
  question: string;
};

type DifficultyBuckets = Record<LadderQuestion["difficulty"], string[]>;
type LadderMap = Record<string, DifficultyBuckets>;

const statusVariant: Record<Candidate["status"], "default" | "success" | "destructive"> = {
  Pending: "default",
  Accepted: "success",
  Rejected: "destructive",
};

const tabs: Array<{ key: TabKey; label: string }> = [
  { key: "overview", label: "Overview" },
  { key: "mail", label: "Auto Mail" },
  { key: "score", label: "Score" },
  { key: "notes", label: "Notes" },
];

function normalizeQuestionnaire(payload: unknown): LadderMap {
  if (!payload || typeof payload !== "object") return {};
  const result: LadderMap = {};

  const addEntry = (entry: LadderQuestion) => {
    if (!result[entry.topic]) {
      result[entry.topic] = { easy: [], medium: [], hard: [] };
    }
    result[entry.topic][entry.difficulty].push(entry.question);
  };

  const raw = (payload as { questions?: unknown }).questions;

  if (Array.isArray(raw)) {
    raw.forEach((item) => {
      if (!item || typeof item !== "object") return;
      const q = item as { topic?: unknown; difficulty?: unknown; question?: unknown };
      if (typeof q.topic !== "string" || typeof q.question !== "string") return;
      const difficulty = q.difficulty === "easy" || q.difficulty === "hard" || q.difficulty === "medium" ? q.difficulty : "medium";
      addEntry({ topic: q.topic, difficulty, question: q.question });
    });
    return result;
  }

  if (!raw || typeof raw !== "object") return result;

  Object.entries(raw as Record<string, unknown>).forEach(([topic, list]) => {
    if (!Array.isArray(list)) return;
    list.forEach((item) => {
      if (!item || typeof item !== "object") return;
      const q = item as { difficulty?: unknown; question?: unknown };
      if (typeof q.question !== "string") return;
      const difficulty = q.difficulty === "easy" || q.difficulty === "hard" || q.difficulty === "medium" ? q.difficulty : "medium";
      addEntry({ topic, difficulty, question: q.question });
    });
  });

  return result;
}

export default function ResumeDetailPage() {
  const { batch_id, candidate_id } = useParams<{ batch_id: string; candidate_id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<TabKey>("overview");
  const [candidate, setCandidate] = useState<Candidate | null>(null);
  const [batch, setBatch] = useState<Batch | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [zoom, setZoom] = useState(1);
  const [scoreInput, setScoreInput] = useState("");
  const [noteInput, setNoteInput] = useState("");
  const [recipientEmail, setRecipientEmail] = useState("");
  const [mailBody, setMailBody] = useState("");
  const [tabMessage, setTabMessage] = useState("");

  const [savingScore, setSavingScore] = useState(false);
  const [savingNote, setSavingNote] = useState(false);
  const [ladderQuestions, setLadderQuestions] = useState<LadderMap>({});
  const [questionLoading, setQuestionLoading] = useState(false);
  const [questionError, setQuestionError] = useState("");

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }
    if (batch_id && candidate_id) {
      void fetchCandidate();
    }
  }, [user, batch_id, candidate_id]);

  const fetchCandidate = async () => {
    if (!batch_id || !candidate_id) return;
    setLoading(true);
    setError("");
    try {
      const [candidateRes, batchRes] = await Promise.all([
        candidateApi.getOne(batch_id, candidate_id),
        batchApi.getOne(batch_id),
      ]);
      const fetched = candidateRes.candidate as Candidate;
      setCandidate(fetched);
      setBatch(batchRes.batch as Batch);
      setScoreInput(fetched.score === null ? "" : String(fetched.score));
      setNoteInput(fetched.note ?? "");
      setMailBody(`Hi ${fetched.name},\n\nThanks for your time in our process. Here is your update.\n\nRegards,\nHiring Team`);
      setRecipientEmail("");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load candidate");
    } finally {
      setLoading(false);
    }
  };

  const viewerUrl = useMemo(() => {
    if (!candidate?.resume_url) return "";
    const base = candidate.resume_url.split("#")[0];
    return `${base}#toolbar=1&navpanes=0&zoom=${Math.round(zoom * 100)}`;
  }, [candidate?.resume_url, zoom]);

  const skillCoverage = useMemo(() => {
    if (!candidate || !batch) return 0;
    const candidateSkills = new Set((candidate.skills ?? []).map((skill) => skill.toLowerCase()));
    const requiredSkills = (batch.requiredSkills ?? []).map((skill) => skill.toLowerCase());
    if (requiredSkills.length === 0) return 100;
    const matchCount = requiredSkills.filter((skill) => candidateSkills.has(skill)).length;
    return Math.round((matchCount / requiredSkills.length) * 100);
  }, [candidate, batch]);

  const claimsCount = useMemo(() => {
    if (!candidate?.experience) return 0;
    return candidate.experience.reduce((sum, item) => sum + (item.claims?.length ?? 0), 0);
  }, [candidate]);

  const handleGenerateLadder = async () => {
    if (!candidate || !batch) return;
    setQuestionLoading(true);
    setQuestionError("");
    try {
      const skills = Array.from(new Set([...(batch.requiredSkills ?? []), ...(candidate.skills ?? [])]));
      const claims = (candidate.experience ?? []).flatMap((exp) => exp.claims ?? []);
      const data = await candidateApi.generateQuestionnaire({ skills, claims, candidate, batch });
      setLadderQuestions(normalizeQuestionnaire(data.questionnaire));
    } catch (err: unknown) {
      setQuestionError(err instanceof Error ? err.message : "Failed to generate questions");
    } finally {
      setQuestionLoading(false);
    }
  };

  const handleSaveScore = async (status?: Candidate["status"]) => {
    if (!batch_id || !candidate_id) return;
    const parsed = Number(scoreInput);
    if (!Number.isFinite(parsed) || parsed < 0 || parsed > 100) {
      setTabMessage("Score must be between 0 and 100.");
      return;
    }
    setSavingScore(true);
    setTabMessage("");
    try {
      await candidateApi.update(batch_id, candidate_id, { score: parsed, status });
      setTabMessage("Score updated.");
      await fetchCandidate();
    } catch (err: unknown) {
      setTabMessage(err instanceof Error ? err.message : "Failed to update score");
    } finally {
      setSavingScore(false);
    }
  };

  const handleSaveNote = async () => {
    if (!batch_id || !candidate_id) return;
    setSavingNote(true);
    setTabMessage("");
    try {
      await candidateApi.update(batch_id, candidate_id, { note: noteInput });
      setTabMessage("Note saved.");
      await fetchCandidate();
    } catch (err: unknown) {
      setTabMessage(err instanceof Error ? err.message : "Failed to save note");
    } finally {
      setSavingNote(false);
    }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-muted-foreground">Loading candidate...</div>;
  }

  if (error || !candidate || !batch) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <p className="text-destructive">{error || "Candidate not found"}</p>
        <Button variant="outline" onClick={() => navigate(-1)}>Go Back</Button>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <header className="sticky top-0 z-30 border-b bg-background">
        <div className="mx-auto flex w-full max-w-7xl items-center gap-3 px-4 py-4 sm:px-6 lg:px-8">
          <Button variant="ghost" size="sm" onClick={() => navigate(`/batch/${batch_id}`)}>
            <ArrowLeft className="size-4" /> Back
          </Button>
          <div className="flex items-center gap-2">
            <div className="grid size-9 place-items-center rounded-xl bg-primary text-primary-foreground">
              <Layers className="size-5" />
            </div>
            <span className="text-sm font-semibold uppercase tracking-[0.2em] text-muted-foreground">Candidate Workspace</span>
          </div>
        </div>
      </header>

      <main className="mx-auto grid w-full max-w-7xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[1fr_430px] lg:px-8">
        <section className="space-y-4">
          <Card className="surface-card rounded-2xl border-border/70">
            <CardContent className="p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h1 className="text-2xl font-bold text-foreground">{candidate.name}</h1>
                  <p className="mt-1 text-sm text-muted-foreground">Resume ID: {candidate.resume_id}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={statusVariant[candidate.status]}>{candidate.status}</Badge>
                  <span className="rounded-md border border-border/70 bg-secondary px-2 py-1 text-xs text-foreground">Score: {candidate.score ?? "N/A"}</span>
                </div>
              </div>
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <div className="metric-tile p-3">
                  <p className="text-xs uppercase tracking-wide text-muted-foreground">Skill Coverage</p>
                  <p className="text-xl font-semibold text-foreground">{skillCoverage}%</p>
                </div>
                <div className="metric-tile p-3">
                  <p className="text-xs uppercase tracking-wide text-muted-foreground">Extracted Skills</p>
                  <p className="text-xl font-semibold text-foreground">{candidate.skills.length}</p>
                </div>
                <div className="metric-tile p-3">
                  <p className="text-xs uppercase tracking-wide text-muted-foreground">Experience Claims</p>
                  <p className="text-xl font-semibold text-foreground">{claimsCount}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex flex-wrap gap-2 border-b border-border/70 pb-3">
            {tabs.map((tab) => (
              <Button
                key={tab.key}
                size="sm"
                variant={activeTab === tab.key ? "default" : "outline"}
                onClick={() => {
                  setActiveTab(tab.key);
                  setTabMessage("");
                }}
              >
                {tab.label}
              </Button>
            ))}
          </div>

          {activeTab === "overview" && (
            <Card className="surface-card rounded-2xl border-border/70">
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2"><Sparkles className="size-4" />Model Overview</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="mb-2 text-sm font-semibold text-foreground">Required Skills</p>
                  <div className="flex flex-wrap gap-1.5">
                    {(batch.requiredSkills ?? []).map((skill) => {
                      const matched = candidate.skills.map((s) => s.toLowerCase()).includes(skill.toLowerCase());
                      return (
                        <span key={skill} className={`rounded-full border px-2 py-0.5 text-xs ${matched ? "border-primary/40 bg-primary/10 text-primary" : "border-border/70 bg-secondary/60 text-muted-foreground"}`}>
                          {skill}
                        </span>
                      );
                    })}
                    {(batch.requiredSkills ?? []).length === 0 && <span className="text-sm text-muted-foreground">No required skills configured.</span>}
                  </div>
                </div>

                <div>
                  <p className="mb-2 text-sm font-semibold text-foreground">Extracted Candidate Skills</p>
                  <div className="flex flex-wrap gap-1.5">
                    {candidate.skills.map((skill) => (
                      <span key={skill} className="rounded-full border border-border/70 bg-secondary/60 px-2 py-0.5 text-xs text-foreground">{skill}</span>
                    ))}
                    {candidate.skills.length === 0 && <span className="text-sm text-muted-foreground">No extracted skills yet.</span>}
                  </div>
                </div>

                <div className="rounded-xl border border-border/70 bg-secondary/20 p-4">
                  <p className="mb-2 text-sm font-semibold text-foreground">Interview Question Ladder</p>
                  <Button onClick={handleGenerateLadder} disabled={questionLoading || candidate.skills.length === 0}>
                    {questionLoading ? "Generating..." : "Generate Questions"}
                  </Button>
                  {questionError && <p className="mt-2 text-sm text-destructive">{questionError}</p>}

                  {Object.keys(ladderQuestions).length > 0 && (
                    <div className="mt-3 space-y-3">
                      {Object.entries(ladderQuestions).map(([topic, grouped]) => (
                        <div key={topic} className="rounded-lg border border-border/70 bg-background p-3">
                          <p className="font-semibold text-sm text-foreground">{topic}</p>
                          <div className="mt-2 grid gap-2 sm:grid-cols-3">
                            {(["easy", "medium", "hard"] as const).map((level) => (
                              <div key={level} className="rounded-md border border-border/60 p-2">
                                <p className="mb-1 text-[11px] uppercase tracking-wide text-muted-foreground">{level}</p>
                                <ul className="space-y-1">
                                  {grouped[level].map((q, idx) => (
                                    <li key={`${topic}-${level}-${idx}`} className="text-xs leading-5 text-foreground">{q}</li>
                                  ))}
                                  {grouped[level].length === 0 && <li className="text-xs text-muted-foreground">No questions</li>}
                                </ul>
                              </div>
                            ))}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === "mail" && (
            <Card className="surface-card rounded-2xl border-border/70">
              <CardHeader><CardTitle className="text-base flex items-center gap-2"><Mail className="size-4" />Auto Mail Sender</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                <Input placeholder="Recipient email" value={recipientEmail} onChange={(e) => setRecipientEmail(e.target.value)} />
                <textarea rows={9} value={mailBody} onChange={(e) => setMailBody(e.target.value)} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm" />
                <Button onClick={() => setTabMessage("Mail draft prepared. Connect mail provider to send.")}> <Send className="size-4" /> Prepare Mail </Button>
              </CardContent>
            </Card>
          )}

          {activeTab === "score" && (
            <Card className="surface-card rounded-2xl border-border/70">
              <CardHeader><CardTitle className="text-base">Score Assigner</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <Input type="number" min={0} max={100} value={scoreInput} onChange={(e) => setScoreInput(e.target.value)} />
                <div className="flex flex-wrap gap-2">
                  <Button onClick={() => handleSaveScore()} disabled={savingScore}>{savingScore ? "Saving..." : "Save Score"}</Button>
                  <Button variant="outline" onClick={() => handleSaveScore("Accepted")} disabled={savingScore}>Save + Accept</Button>
                  <Button variant="outline" onClick={() => handleSaveScore("Rejected")} disabled={savingScore}>Save + Reject</Button>
                  <Button variant="outline" onClick={() => handleSaveScore("Pending")} disabled={savingScore}>Save + Pending</Button>
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === "notes" && (
            <Card className="surface-card rounded-2xl border-border/70">
              <CardHeader><CardTitle className="text-base">Interviewer Notes</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                <textarea rows={9} value={noteInput} onChange={(e) => setNoteInput(e.target.value)} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm" placeholder="Write interview notes..." />
                <Button onClick={handleSaveNote} disabled={savingNote}>{savingNote ? "Saving..." : "Save Note"}</Button>
              </CardContent>
            </Card>
          )}

          {tabMessage && <p className="rounded-lg border border-primary/30 bg-primary/10 px-3 py-2 text-sm text-primary">{tabMessage}</p>}
        </section>

        <aside className="lg:sticky lg:top-24 lg:h-[calc(100vh-7rem)]">
          <Card className="surface-card flex h-full flex-col overflow-hidden rounded-2xl border-border/70">
            <CardHeader className="border-b border-border/70 bg-secondary/20">
              <CardTitle className="flex items-center justify-between gap-2 text-base">
                <span className="inline-flex items-center gap-2"><FileText className="size-4" /> Resume</span>
                <Button size="sm" variant="outline" onClick={() => setZoom(1)}><RefreshCcw className="size-4" /></Button>
              </CardTitle>
            </CardHeader>
            <CardContent className="flex h-full flex-col gap-3 p-3">
              <div className="flex items-center gap-2 rounded-lg border border-border/70 bg-background p-2 text-xs text-muted-foreground">
                <span>Zoom</span>
                <input type="range" min={50} max={180} value={Math.round(zoom * 100)} onChange={(e) => setZoom(Number(e.target.value) / 100)} className="w-full" />
                <span>{Math.round(zoom * 100)}%</span>
              </div>
              <div className="min-h-[60vh] flex-1 overflow-hidden rounded-xl border border-border/80 bg-secondary/20">
                <iframe src={viewerUrl} title="Candidate Resume" className="h-full w-full" />
              </div>
              <a href={candidate.resume_url} target="_blank" rel="noreferrer" className="text-center text-xs font-medium text-primary hover:underline">Open in new tab</a>
            </CardContent>
          </Card>
        </aside>
      </main>
    </div>
  );
}
