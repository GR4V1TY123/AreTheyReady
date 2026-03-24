import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { batchApi, candidateApi } from "../api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, FileText, Layers, Mail, Minus, Plus, RefreshCcw, Send, Sparkles } from "lucide-react";

type TabKey = "detail" | "mail" | "score" | "note";

interface Candidate {
  resume_id: string;
  name: string;
  status: "Pending" | "Accepted" | "Rejected";
  score: number | null;
  note: string | null;
  skills: string[];
  experience?: Array<{
    role?: string;
    claims?: string[];
    company?: string;
    duration?: string;
  }>;
  questions?: unknown[];
  resume_url: string;
  batch_id?: string;
  createdAt: string;
}

interface Batch {
  batch_id: string;
  batchName: string;
  description: string;
  completed: boolean;
  requiredSkills: string[];
  note: string | null;
  capacity: number;
  graph: unknown;
  user_id: string;
  createdAt: string;
}

type LadderQuestion = {
  topic: string;
  difficulty: "easy" | "medium" | "hard";
  question: string;
};

type DifficultyBuckets = Record<LadderQuestion["difficulty"], string[]>;
type LadderMap = Record<string, DifficultyBuckets>;

const defaultBuckets = (): DifficultyBuckets => ({
  easy: [],
  medium: [],
  hard: [],
});

const statusVariant: Record<Candidate["status"], "default" | "success" | "destructive"> = {
  Pending: "default",
  Accepted: "success",
  Rejected: "destructive",
};

const tabs: Array<{ key: TabKey; label: string }> = [
  { key: "detail", label: "Detail" },
  { key: "mail", label: "Auto Mail Sender" },
  { key: "score", label: "Score Assigner" },
  { key: "note", label: "Note" },
];

function normalizeQuestionnaire(payload: unknown): LadderMap {
  if (!payload || typeof payload !== "object") return {};
  const candidate = payload as { questions?: unknown };
  const raw = candidate.questions;

  const result: LadderMap = {};

  const addEntry = (entry: LadderQuestion) => {
    if (!result[entry.topic]) {
      result[entry.topic] = defaultBuckets();
    }
    result[entry.topic][entry.difficulty].push(entry.question);
  };

  if (Array.isArray(raw)) {
    raw
      .map((item) => {
        if (!item || typeof item !== "object") return null;
        const maybe = item as { topic?: unknown; difficulty?: unknown; question?: unknown };
        if (typeof maybe.topic !== "string" || typeof maybe.question !== "string") return null;

        const difficulty =
          maybe.difficulty === "easy" || maybe.difficulty === "medium" || maybe.difficulty === "hard"
            ? maybe.difficulty
            : "medium";

        return { topic: maybe.topic, difficulty, question: maybe.question };
      })
      .filter((item): item is LadderQuestion => Boolean(item))
      .forEach(addEntry);

    return result;
  }

  if (!raw || typeof raw !== "object") return {};

  for (const [topic, value] of Object.entries(raw as Record<string, unknown>)) {
    if (!Array.isArray(value)) continue;
    value
      .map((item) => {
        if (!item || typeof item !== "object") return null;
        const maybe = item as { difficulty?: unknown; question?: unknown };
        if (typeof maybe.question !== "string") return null;

        const difficulty =
          maybe.difficulty === "easy" || maybe.difficulty === "medium" || maybe.difficulty === "hard"
            ? maybe.difficulty
            : "medium";

        return { topic, difficulty, question: maybe.question };
      })
      .filter((item): item is LadderQuestion => Boolean(item))
      .forEach(addEntry);
  }

  return result;
}

export default function ResumeDetailPage() {
  const { batch_id, candidate_id } = useParams<{ batch_id: string; candidate_id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState<TabKey>("detail");
  const [candidate, setCandidate] = useState<Candidate | null>(null);
  const [batch, setBatch] = useState<Batch | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [zoom, setZoom] = useState(1.1);
  const [scoreInput, setScoreInput] = useState("");
  const [noteInput, setNoteInput] = useState("");
  const [recipientEmail, setRecipientEmail] = useState("");
  const [mailBody, setMailBody] = useState("");

  const [savingScore, setSavingScore] = useState(false);
  const [savingNote, setSavingNote] = useState(false);
  const [tabMessage, setTabMessage] = useState("");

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
      setBatch(batchRes.batch as Batch);
      setCandidate(fetched);
      setScoreInput(fetched.score === null ? "" : String(fetched.score));
      setNoteInput(fetched.note ?? "");
      setMailBody(`Hi ${fetched.name},\n\nThank you for interviewing with us. Here is your update regarding this process.\n\nRegards,\nHiring Team`);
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

  const handleGenerateLadder = async () => {
    if (!candidate || !batch) return;
    setQuestionLoading(true);
    setQuestionError("");
    setTabMessage("");
    try {
      const normalizedCandidateSkills = (candidate.skills ?? []).map((skill) => skill.toLowerCase());
      const normalizedRequiredSkills = (batch.requiredSkills ?? []).map((skill) => skill.toLowerCase());
      const skills = Array.from(new Set([...normalizedRequiredSkills, ...normalizedCandidateSkills]));

      const claims = (candidate.experience ?? [])
        .flatMap((entry) => entry.claims ?? [])
        .filter((claim): claim is string => typeof claim === "string" && claim.trim().length > 0);

      const data = await candidateApi.generateQuestionnaire({
        skills,
        claims,
        candidate,
        batch,
      });
      const normalized = normalizeQuestionnaire(data.questionnaire);
      if (Object.keys(normalized).length === 0) {
        setQuestionError("No questions were generated. Try again.");
      }
      setLadderQuestions(normalized);
    } catch (err: unknown) {
      setQuestionError(err instanceof Error ? err.message : "Failed to generate ladder questions");
    } finally {
      setQuestionLoading(false);
    }
  };

  const handleSaveScore = async (status?: Candidate["status"]) => {
    if (!candidate || !batch_id || !candidate_id) return;
    const parsedScore = Number(scoreInput);
    if (!Number.isFinite(parsedScore) || parsedScore < 0 || parsedScore > 100) {
      setTabMessage("Score must be between 0 and 100.");
      return;
    }

    setSavingScore(true);
    setTabMessage("");
    try {
      await candidateApi.update(batch_id, candidate_id, {
        score: parsedScore,
        status,
      });
      setTabMessage("Score updated successfully.");
      await fetchCandidate();
    } catch (err: unknown) {
      setTabMessage(err instanceof Error ? err.message : "Failed to update score");
    } finally {
      setSavingScore(false);
    }
  };

  const handleSaveNote = async () => {
    if (!candidate || !batch_id || !candidate_id) return;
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
    return (
      <div className="min-h-screen flex items-center justify-center text-muted-foreground">
        Loading candidate profile...
      </div>
    );
  }

  if (error || !candidate) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <p className="text-destructive">{error || "Candidate not found"}</p>
        <Button variant="outline" onClick={() => navigate(-1)}>
          Go Back
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={() => navigate(`/batch/${batch_id}`)}>
            <ArrowLeft className="size-4" />
            Back
          </Button>
          <div className="flex items-center gap-2">
            <Layers className="size-5" />
            <span className="font-semibold text-lg">Candidate Profile</span>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8 space-y-6">
        <Card className="overflow-hidden">
          <CardHeader className="border-b bg-secondary/30">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <CardTitle className="text-2xl">{candidate.name}</CardTitle>
                <p className="text-sm text-muted-foreground mt-1">
                  Uploaded {new Date(candidate.createdAt).toLocaleString()}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={statusVariant[candidate.status]}>{candidate.status}</Badge>
                <Badge variant="default">Score: {candidate.score ?? "N/A"}</Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b p-3">
              <div className="flex items-center gap-2">
                <Button size="sm" variant="outline" onClick={() => setZoom((z) => Math.max(0.5, z - 0.1))}>
                  <Minus className="size-4" />
                </Button>
                <Button size="sm" variant="outline" onClick={() => setZoom(1)}>
                  <RefreshCcw className="size-4" />
                </Button>
                <Button size="sm" variant="outline" onClick={() => setZoom((z) => Math.min(2.5, z + 0.1))}>
                  <Plus className="size-4" />
                </Button>
                <span className="text-sm text-muted-foreground">Zoom: {Math.round(zoom * 100)}%</span>
              </div>
              <Button asChild size="sm" variant="secondary">
                <a href={candidate.resume_url} target="_blank" rel="noreferrer">
                  <FileText className="size-4" />
                  Open Resume
                </a>
              </Button>
            </div>
            <div className="h-[60vh] bg-muted/20">
              <iframe
                src={viewerUrl}
                title="Candidate Resume"
                className="h-full w-full"
              />
            </div>
          </CardContent>
        </Card>

        <div className="flex flex-wrap gap-2 border-b pb-3">
          {tabs.map((tab) => (
            <Button
              key={tab.key}
              size="sm"
              variant={activeTab === tab.key ? "default" : "outline"}
              onClick={() => {
                setTabMessage("");
                setActiveTab(tab.key);
              }}
            >
              {tab.label}
            </Button>
          ))}
        </div>

        {activeTab === "detail" && (
          <div className="space-y-5">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Candidate Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm">
                  <span className="text-muted-foreground">Resume ID:</span> {candidate.resume_id}
                </p>
                <p className="text-sm">
                  <span className="text-muted-foreground">Status:</span> {candidate.status}
                </p>
                <p className="text-sm">
                  <span className="text-muted-foreground">Current Score:</span> {candidate.score ?? "N/A"}
                </p>
                <p className="text-sm text-muted-foreground">Skills</p>
                <div className="flex flex-wrap gap-2">
                  {candidate.skills.length > 0 ? (
                    candidate.skills.map((skill) => (
                      <span key={skill} className="text-xs bg-secondary px-2.5 py-1 rounded-full">
                        {skill}
                      </span>
                    ))
                  ) : (
                    <span className="text-sm text-muted-foreground">No extracted skills yet.</span>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base flex items-center gap-2">
                  <Sparkles className="size-4" />
                  Generate Ladder Questions
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  Generate easy, medium, and hard interview questions from extracted candidate skills.
                </p>
                <Button onClick={handleGenerateLadder} disabled={questionLoading || candidate.skills.length === 0 || !batch}>
                  {questionLoading ? "Generating..." : "Generate Questions"}
                </Button>
                {questionError && <p className="text-sm text-destructive">{questionError}</p>}

                {Object.keys(ladderQuestions).length > 0 && (
                  <div className="space-y-4 pt-2">
                    {Object.entries(ladderQuestions).map(([topic, groupedQuestions]) => (
                      <div key={topic} className="rounded-md border p-3">
                        <h3 className="font-semibold text-sm mb-2">{topic}</h3>
                        <div className="space-y-3">
                          {(["easy", "medium", "hard"] as const).map((difficulty) => {
                            const questions = groupedQuestions[difficulty];
                            if (!questions.length) return null;

                            return (
                              <div key={`${topic}-${difficulty}`} className="rounded-md border bg-secondary/20 p-3">
                                <p className="uppercase text-[11px] tracking-wide text-muted-foreground mb-2">
                                  {difficulty}
                                </p>
                                <ul className="space-y-2">
                                  {questions.map((question, idx) => (
                                    <li
                                      key={`${topic}-${difficulty}-${idx}`}
                                      className="flex flex-wrap items-start justify-between gap-2 text-sm"
                                    >
                                      <span className="flex-1">{question}</span>
                                      <Button type="button" size="sm" variant="outline">
                                        Begin Ladder
                                      </Button>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {activeTab === "mail" && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Mail className="size-4" />
                Auto Mail Sender
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Input
                placeholder="Recipient email"
                value={recipientEmail}
                onChange={(e) => setRecipientEmail(e.target.value)}
              />
              <textarea
                value={mailBody}
                onChange={(e) => setMailBody(e.target.value)}
                rows={8}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                placeholder="Compose automated interview email..."
              />
              <Button
                type="button"
                onClick={() => setTabMessage("Mail draft prepared. Connect your mail provider to send automatically.")}
              >
                <Send className="size-4" />
                Prepare Auto Mail
              </Button>
            </CardContent>
          </Card>
        )}

        {activeTab === "score" && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Score Assigner</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Set score from 0 to 100.</p>
                <Input
                  type="number"
                  min={0}
                  max={100}
                  value={scoreInput}
                  onChange={(e) => setScoreInput(e.target.value)}
                />
              </div>
              <div className="flex flex-wrap gap-2">
                <Button onClick={() => handleSaveScore()} disabled={savingScore}>
                  {savingScore ? "Saving..." : "Save Score"}
                </Button>
                <Button variant="outline" onClick={() => handleSaveScore("Accepted")} disabled={savingScore}>
                  Save + Mark Accepted
                </Button>
                <Button variant="outline" onClick={() => handleSaveScore("Rejected")} disabled={savingScore}>
                  Save + Mark Rejected
                </Button>
                <Button variant="outline" onClick={() => handleSaveScore("Pending")} disabled={savingScore}>
                  Save + Mark Pending
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {activeTab === "note" && (
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Interviewer Notes</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <textarea
                rows={8}
                value={noteInput}
                onChange={(e) => setNoteInput(e.target.value)}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                placeholder="Write interview notes here..."
              />
              <Button onClick={handleSaveNote} disabled={savingNote}>
                {savingNote ? "Saving..." : "Save Note"}
              </Button>
            </CardContent>
          </Card>
        )}

        {tabMessage && <p className="text-sm text-muted-foreground">{tabMessage}</p>}
      </main>
    </div>
  );
}
