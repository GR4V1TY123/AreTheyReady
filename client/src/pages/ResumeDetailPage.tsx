import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { batchApi, candidateApi } from "../api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  CircleGauge,
  FileText,
  Hash,
  Mail,
  NotebookPen,
  ScanSearch,
  Send,
  Sparkles,
  Star,
  Trash2,
  UserRound,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";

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

const tabs: Array<{ key: TabKey; label: string; icon: LucideIcon }> = [
  { key: "overview", label: "Overview", icon: Sparkles },
  { key: "mail", label: "Auto Mail", icon: Mail },
  { key: "score", label: "Score", icon: CircleGauge },
  { key: "notes", label: "Notes", icon: NotebookPen },
];

function getScoreTone(score: number | null): string {
  if (score === null) return "border-border/70 bg-secondary text-muted-foreground";
  if (score >= 80) return "border-emerald-300 bg-emerald-50 text-emerald-800";
  if (score >= 60) return "border-amber-300 bg-amber-50 text-amber-800";
  return "border-rose-300 bg-rose-50 text-rose-800";
}

function getDifficultyTone(level: "easy" | "medium" | "hard"): string {
  if (level === "easy") return "text-emerald-700";
  if (level === "medium") return "text-amber-700";
  return "text-rose-700";
}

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
  const { user, isAuthLoading } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<TabKey>("overview");
  const [candidate, setCandidate] = useState<Candidate | null>(null);
  const [batch, setBatch] = useState<Batch | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [zoom] = useState(1);
  const [scoreInput, setScoreInput] = useState("");
  const [noteInput, setNoteInput] = useState("");
  const [recipientEmail, setRecipientEmail] = useState("");
  const [mailBody, setMailBody] = useState("");
  const [tabMessage, setTabMessage] = useState("");

  const [savingScore, setSavingScore] = useState(false);
  const [savingNote, setSavingNote] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [ladderQuestions, setLadderQuestions] = useState<LadderMap>({});
  const [questionLoading, setQuestionLoading] = useState(false);
  const [questionError, setQuestionError] = useState("");

  useEffect(() => {
    if (isAuthLoading) return;
    if (!user) {
      navigate("/login");
      return;
    }
    if (batch_id && candidate_id) {
      void fetchCandidate();
    }
  }, [user, batch_id, candidate_id, isAuthLoading]);

  if (isAuthLoading) {
    return <div className="min-h-screen flex items-center justify-center text-muted-foreground">Checking session...</div>;
  }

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
    return `${base}#page=1&view=FitH&zoom=${Math.round(zoom * 100)}`;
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

  const flattenedClaims = useMemo(() => {
    if (!candidate?.experience) return [] as string[];
    return candidate.experience.flatMap((item) => item.claims ?? []).filter((claim) => typeof claim === "string" && claim.trim().length > 0);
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

  const handleDeleteCandidate = async () => {
    if (!batch_id || !candidate_id || deleting) return;
    const confirmed = window.confirm("Delete this candidate? This action cannot be undone.");
    if (!confirmed) return;

    setDeleting(true);
    setTabMessage("");
    try {
      await candidateApi.delete(batch_id, candidate_id);
      navigate(`/batch/${batch_id}`);
    } catch (err: unknown) {
      setTabMessage(err instanceof Error ? err.message : "Failed to delete candidate");
      setDeleting(false);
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
    <div className="app-shell bg-[radial-gradient(ellipse_at_top,rgba(20,33,61,0.08),transparent_52%),linear-gradient(to_bottom,rgba(255,255,255,0.45),transparent_25%)]">
      <main className="mx-auto grid w-full max-w-7xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[1fr_440px] lg:items-start lg:px-8">
        <section className="space-y-5">
          <Card className="surface-card rounded-2xl border-border/70 shadow-[0_10px_30px_rgba(20,33,61,0.12)]">
            <CardContent className="p-5 sm:p-6">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h1 className="text-2xl font-bold tracking-tight text-foreground">{candidate.name}</h1>
                  <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground">
                    <Hash className="size-3.5 text-primary/80" /> Resume ID: {candidate.resume_id}
                  </p>
                </div>
                <div className="flex items-center gap-2 rounded-lg">
                  <Badge variant={statusVariant[candidate.status]}>{candidate.status}</Badge>
                  <span className={`rounded-md border px-2 py-1 text-xs font-semibold ${getScoreTone(candidate.score)}`}>Score: {candidate.score ?? "N/A"}</span>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={handleDeleteCandidate}
                    disabled={deleting}
                  >
                    <Trash2 className="size-4" /> {deleting ? "Deleting..." : "Delete"}
                  </Button>
                </div>
              </div>
              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                <div className="metric-tile p-3.5">
                  <p className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wide text-muted-foreground"><ScanSearch className="size-3.5 text-primary" />Skill Coverage</p>
                  <p className={`text-xl font-semibold ${skillCoverage >= 80 ? "text-emerald-700" : skillCoverage >= 60 ? "text-amber-700" : "text-rose-700"}`}>{skillCoverage}%</p>
                </div>
                <div className="metric-tile p-3.5">
                  <p className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wide text-muted-foreground"><Star className="size-3.5 text-amber-600" />Extracted Skills</p>
                  <p className="text-xl font-semibold text-foreground">{candidate.skills.length}</p>
                </div>
                <div className="metric-tile p-3.5">
                  <p className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wide text-muted-foreground"><UserRound className="size-3.5 text-emerald-700" />Experience Claims</p>
                  <p className="text-xl font-semibold text-foreground">{claimsCount}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="flex flex-wrap gap-2 rounded-xl">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <Button
                  key={tab.key}
                  size="sm"
                  variant={activeTab === tab.key ? "default" : "outline"}
                  className={activeTab === tab.key ? "shadow-sm" : "bg-background/85 hover:bg-background"}
                  onClick={() => {
                    setActiveTab(tab.key);
                    setTabMessage("");
                  }}
                >
                  <Icon className={`size-4 ${activeTab === tab.key ? "text-primary-foreground" : "text-primary"}`} /> {tab.label}
                </Button>
              );
            })}
          </div>

          {activeTab === "overview" && (
            <Card className="surface-card rounded-2xl border-border/70">
              <CardHeader className="border-b border-border/60 bg-secondary/20 pb-4">
                <CardTitle className="text-base flex items-center gap-2"><Sparkles className="size-4" />Model Overview</CardTitle>
              </CardHeader>
              <CardContent className="space-y-5 p-5 sm:p-6">
                <div className="rounded-xl p-4">
                  <p className="mb-2 inline-flex items-center gap-1.5 text-sm font-semibold text-foreground"><Sparkles className="size-4 text-primary" />Required Skills</p>
                  <div className="flex flex-wrap gap-1.5">
                    {(batch.requiredSkills ?? []).map((skill) => {
                      const matched = candidate.skills.map((s) => s.toLowerCase()).includes(skill.toLowerCase());
                      return (
                        <span key={skill} className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${matched ? "border-green-500 bg-green-100 text-emerald-800" : "border-border/70 bg-white text-muted-foreground"}`}>
                          {skill}
                        </span>
                      );
                    })}
                    {(batch.requiredSkills ?? []).length === 0 && <span className="text-sm text-muted-foreground">No required skills configured.</span>}
                  </div>
                </div>

                <div className="rounded-xl p-4">
                  <p className="mb-2 inline-flex items-center gap-1.5 text-sm font-semibold text-foreground"><Star className="size-4 text-amber-600" />Extracted Candidate Skills</p>
                  <div className="flex flex-wrap gap-1.5">
                    {candidate.skills.map((skill) => (
                      <span key={skill} className="rounded-full border border-blue-600 px-2.5 py-1 text-xs text-muted-foreground font-semibold">{skill}</span>
                    ))}
                    {candidate.skills.length === 0 && <span className="text-sm text-muted-foreground">No extracted skills yet.</span>}
                  </div>
                </div>

                <div className="rounded-xl p-4">
                  <p className="mb-2 inline-flex items-center gap-1.5 text-sm font-semibold text-foreground"><UserRound className="size-4 text-emerald-700" />Experience Claims</p>
                  {flattenedClaims.length === 0 ? (
                    <span className="text-sm text-muted-foreground">No claims extracted yet.</span>
                  ) : (
                    <ul className="space-y-2">
                      {flattenedClaims.map((claim, idx) => (
                        <li key={`claim-${idx}`} className="rounded-md border border-border/60 bg-white px-3 py-2 text-sm text-foreground">
                          {claim}
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="rounded-xl border border-border/70 bg-gray-100 p-4 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <p className="inline-flex items-center gap-1.5 text-sm font-semibold text-foreground"><NotebookPen className="size-4 text-primary" />Interview Question Ladder</p>
                    <Button className="bg-primary text-primary-foreground hover:bg-primary/90" onClick={handleGenerateLadder} disabled={questionLoading || candidate.skills.length === 0}>
                    {questionLoading ? "Generating..." : "Generate Questions"}
                    </Button>
                  </div>
                  {questionError && <p className="mt-2 text-sm text-destructive">{questionError}</p>}

                  {Object.keys(ladderQuestions).length > 0 && (
                    <div className="mt-4 space-y-3">
                      {Object.entries(ladderQuestions).map(([topic, grouped]) => (
                        <div key={topic} className="rounded-xl border border-border/70 bg-white p-3 sm:p-4">
                          <p className="inline-flex items-center gap-1.5 font-semibold text-sm text-foreground"><Sparkles className="size-3.5 text-primary" />{topic}</p>
                          <div className="mt-3 grid gap-2 sm:grid-cols-3">
                            {(["easy", "medium", "hard"] as const).map((level) => (
                              <div key={level} className="rounded-lg border border-border/60 bg-white p-2.5">
                                <p className={`mb-1 text-[11px] font-semibold uppercase tracking-wide ${getDifficultyTone(level)}`}>{level}</p>
                                <ul className="space-y-1.5">
                                  {grouped[level].map((q, idx) => (
                                    <li key={`${topic}-${level}-${idx}`} className="rounded-md px-2 py-1.5 text-sm leading-6 text-foreground">{q}</li>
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
              <CardHeader className="border-b border-border/60 bg-secondary/20 pb-4"><CardTitle className="text-base flex items-center gap-2"><Mail className="size-4" />Auto Mail Sender</CardTitle></CardHeader>
              <CardContent className="space-y-3 p-5 sm:p-6">
                <Input placeholder="Recipient email" value={recipientEmail} onChange={(e) => setRecipientEmail(e.target.value)} />
                <textarea rows={9} value={mailBody} onChange={(e) => setMailBody(e.target.value)} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm" />
                <Button className="bg-sky-700 text-white hover:bg-sky-800" onClick={() => setTabMessage("Mail draft prepared. Connect mail provider to send.")}> <Send className="size-4" /> Prepare Mail </Button>
              </CardContent>
            </Card>
          )}

          {activeTab === "score" && (
            <Card className="surface-card rounded-2xl border-border/70">
              <CardHeader className="border-b border-border/60 bg-secondary/20 pb-4"><CardTitle className="text-base inline-flex items-center gap-1.5"><CircleGauge className="size-4 text-primary" />Score Assigner</CardTitle></CardHeader>
              <CardContent className="space-y-4 p-5 sm:p-6">
                <Input type="number" min={0} max={100} value={scoreInput} onChange={(e) => setScoreInput(e.target.value)} />
                <div className="flex flex-wrap gap-2">
                  <Button className="bg-primary text-primary-foreground hover:bg-primary/90" onClick={() => handleSaveScore()} disabled={savingScore}>{savingScore ? "Saving..." : "Save Score"}</Button>
                  <Button className="border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100" variant="outline" onClick={() => handleSaveScore("Accepted")} disabled={savingScore}>Save + Accept</Button>
                  <Button className="border-rose-300 bg-rose-50 text-rose-800 hover:bg-rose-100" variant="outline" onClick={() => handleSaveScore("Rejected")} disabled={savingScore}>Save + Reject</Button>
                  <Button className="border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100" variant="outline" onClick={() => handleSaveScore("Pending")} disabled={savingScore}>Save + Pending</Button>
                </div>
              </CardContent>
            </Card>
          )}

          {activeTab === "notes" && (
            <Card className="surface-card rounded-2xl border-border/70">
              <CardHeader className="border-b border-border/60 bg-secondary/20 pb-4"><CardTitle className="text-base inline-flex items-center gap-1.5"><NotebookPen className="size-4 text-primary" />Interviewer Notes</CardTitle></CardHeader>
              <CardContent className="space-y-3 p-5 sm:p-6">
                <textarea rows={9} value={noteInput} onChange={(e) => setNoteInput(e.target.value)} className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm" placeholder="Write interview notes..." />
                <Button className="bg-indigo-700 text-white hover:bg-indigo-800" onClick={handleSaveNote} disabled={savingNote}>{savingNote ? "Saving..." : "Save Note"}</Button>
              </CardContent>
            </Card>
          )}

          {tabMessage && <p className="rounded-lg border border-primary/30 bg-primary/10 px-3 py-2 text-sm font-medium text-primary">{tabMessage}</p>}
        </section>

        <aside className="lg:sticky lg:top-24 lg:h-[calc(100vh-7rem)]">
          <Card className="surface-card flex h-full flex-col overflow-hidden rounded-2xl border-border/70 shadow-[0_10px_30px_rgba(20,33,61,0.14)]">
            <CardHeader className="border-border/70 bg-secondary/20">
              <CardTitle className="flex  text-center items-center justify-between gap-2 text-base">
                <span className="inline-flex items-center gap-2"><FileText className="size-4" /> Resume</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="flex h-full flex-col gap-3">
              <div className="flex-1 overflow-hidden rounded-xl">
                <div className="mx-auto h-full max-w-3xl">
                  <div className="h-full min-h-[58vh] overflow-hidden rounded-lg bg-white sm:min-h-[64vh] lg:min-h-0 lg:aspect-[1/1.36] lg:h-full">
                    <iframe src={viewerUrl} title="Candidate Resume" className="h-full w-full" />
                  </div>
                </div>
              </div>
              <a href={candidate.resume_url} target="_blank" rel="noreferrer" className="text-center text-xs font-semibold text-primary hover:underline">Open in new tab</a>
            </CardContent>
          </Card>
        </aside>
      </main>
    </div>
  ); 
}
