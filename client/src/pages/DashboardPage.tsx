import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { batchApi } from "../api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Layers, Plus, Trash2, LogOut, BarChart3, CalendarDays } from "lucide-react";

const SKILL_OPTIONS = [
  "Node.js",
  "React",
  "TypeScript",
  "JavaScript",
  "Express.js",
  "Next.js",
  "FastAPI",
  "Flask",
  "Django",
  "Python",
  "SQL",
  "MongoDB",
  "Redis",
  "Docker",
  "Kubernetes",
  "AWS",
  "Azure",
  "Git",
  "System Design",
  "REST APIs",
  "GraphQL",
  "CI/CD",
] as const;

interface Batch {
  batch_id: string;
  batchName: string;
  description: string;
  capacity: number;
  completed: boolean;
  createdAt: string;
  resumes?: unknown[];
}

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [batches, setBatches] = useState<Batch[]>([]);
  const [loadingBatches, setLoadingBatches] = useState(true);
  const [fetchError, setFetchError] = useState("");

  // Create batch modal state
  const [showModal, setShowModal] = useState(false);
  const [batchName, setBatchName] = useState("");
  const [description, setDescription] = useState("");
  const [note, setNote] = useState("");
  const [capacity, setCapacity] = useState("");
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [createError, setCreateError] = useState("");
  const [creating, setCreating] = useState(false);

  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }
    fetchBatches();
  }, [user]);

  const fetchBatches = async () => {
    setLoadingBatches(true);
    setFetchError("");
    try {
      const data = await batchApi.getAll();
      setBatches(data.batches ?? []);
    } catch (err: unknown) {
      setFetchError(err instanceof Error ? err.message : "Failed to load batches");
    } finally {
      setLoadingBatches(false);
    }
  };

  const handleCreateBatch = async (e: FormEvent) => {
    
    e.preventDefault();
    setCreateError("");
    setCreating(true);
    try {
      await batchApi.create({
        name: batchName,
        description,
        note,
        capacity: Number(capacity),
        selectedSkills,
      });
      setBatchName("");
      setDescription("");
      setNote("");
      setCapacity("");
      setSelectedSkills([]);
      setShowModal(false);
      await fetchBatches();
    } catch (err: unknown) {
      setCreateError(err instanceof Error ? err.message : "Failed to create batch");
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (batch_id: string) => {
    if (!confirm("Delete this batch? This cannot be undone.")) return;
    setDeletingId(batch_id);
    try {
      await batchApi.delete(batch_id);
      setBatches((prev) => prev.filter((b) => b.batch_id !== batch_id));
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : "Failed to delete batch");
    } finally {
      setDeletingId(null);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate("/login");
  };

  const toggleSkill = (skill: string, checked: boolean) => {
    setSelectedSkills((prev) => {
      if (checked) {
        if (prev.includes(skill)) return prev;
        return [...prev, skill];
      }
      return prev.filter((s) => s !== skill);
    });
  };

  return (
    <div className="app-shell">
      <header className="sticky top-0 z-20 border-b bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="grid size-10 place-items-center rounded-xl bg-primary text-primary-foreground soft-glow">
              <Layers className="size-5" />
            </div>
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-muted-foreground">AreTheyReady</p>
              <p className="text-sm text-foreground/85">Batch Workspace</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-medium text-foreground">{user?.username}</p>
              <p className="text-xs text-muted-foreground">Recruitment Manager</p>
            </div>
            <Button variant="outline" size="sm" onClick={handleLogout}>
              <LogOut className="size-4" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <section className="surface-card rounded-3xl p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-foreground">Your Hiring Batches</h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
                Centralize candidate uploads, screening progress, and review decisions across every open role.
              </p>
            </div>
            <Button onClick={() => setShowModal(true)}>
              <Plus className="size-4" />
              New Batch
            </Button>
          </div>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <div className="metric-tile">
              <p className="text-xs uppercase tracking-wide text-muted-foreground">Total Batches</p>
              <p className="mt-1 text-2xl font-bold text-foreground">{batches.length}</p>
            </div>
            <div className="metric-tile">
              <p className="text-xs uppercase tracking-wide text-muted-foreground">Active</p>
              <p className="mt-1 text-2xl font-bold text-foreground">{batches.filter((b) => !b.completed).length}</p>
            </div>
            <div className="metric-tile">
              <p className="text-xs uppercase tracking-wide text-muted-foreground">Completed</p>
              <p className="mt-1 text-2xl font-bold text-foreground">{batches.filter((b) => b.completed).length}</p>
            </div>
            <div className="metric-tile">
              <p className="text-xs uppercase tracking-wide text-muted-foreground">Total Capacity</p>
              <p className="mt-1 text-2xl font-bold text-foreground">{batches.reduce((sum, b) => sum + b.capacity, 0)}</p>
            </div>
          </div>
        </section>

        {loadingBatches && <p className="mt-5 text-sm text-muted-foreground">Loading batches...</p>}
        {fetchError && <p className="mt-5 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-2 text-sm text-destructive">{fetchError}</p>}

        {!loadingBatches && batches.length === 0 && !fetchError && (
          <div className="surface-card mt-6 rounded-2xl py-14 text-center text-muted-foreground">
            <Layers className="mx-auto mb-3 size-10 opacity-35" />
            <p>No batches yet. Create your first batch to get started.</p>
          </div>
        )}

        <section className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {batches.map((batch) => (
            <Card
              key={batch.batch_id}
              className="surface-card cursor-pointer rounded-2xl border-border/70 transition-transform duration-200 hover:-translate-y-1 hover:border-primary/60"
              onClick={() => navigate(`/batch/${batch.batch_id}`)}
            >
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between gap-2">
                  <CardTitle className="line-clamp-1 text-lg leading-snug">{batch.batchName}</CardTitle>
                  <span
                    className={`rounded-full px-2 py-0.5 text-xs font-medium ${
                      batch.completed
                        ? "bg-[rgba(121,94,161,0.18)] text-(--color-midnight-violet-700)"
                        : "bg-[rgba(233,156,22,0.2)] text-(--color-honey-bronze-800)"
                    }`}
                  >
                    {batch.completed ? "Completed" : "Active"}
                  </span>
                </div>
                <CardDescription className="line-clamp-2 text-sm leading-6">{batch.description}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-2 pb-2">
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div className="rounded-lg border border-border/70 bg-secondary/50 p-2">
                    <p className="text-xs text-muted-foreground">Capacity</p>
                    <p className="font-semibold text-foreground">{batch.capacity}</p>
                  </div>
                  <div className="rounded-lg border border-border/70 bg-secondary/50 p-2">
                    <p className="text-xs text-muted-foreground">Candidates</p>
                    <p className="font-semibold text-foreground">{batch.resumes?.length ?? 0}</p>
                  </div>
                </div>
                <p className="flex items-center gap-1 text-xs text-muted-foreground">
                  <CalendarDays className="size-3.5" />
                  Created {new Date(batch.createdAt).toLocaleDateString()}
                </p>
              </CardContent>
              <CardFooter className="pt-3">
                <div className="mr-auto flex items-center gap-1 text-xs text-muted-foreground">
                  <BarChart3 className="size-3.5" />
                  {batch.completed ? "Closed workflow" : "In progress"}
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                  disabled={deletingId === batch.batch_id}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDelete(batch.batch_id);
                  }}
                >
                  <Trash2 className="size-4" />
                  {deletingId === batch.batch_id ? "Deleting..." : "Delete"}
                </Button>
              </CardFooter>
            </Card>
          ))}
        </section>
      </main>

      {/* Create Batch Modal */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(17,13,22,0.58)] px-4"
          onClick={() => setShowModal(false)}
        >
          <div
            className="surface-card w-full max-w-lg rounded-2xl p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="mb-4 text-xl font-semibold">Create New Batch</h2>
            <form onSubmit={handleCreateBatch} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="batchName">Batch Name</Label>
                <Input
                  id="batchName"
                  placeholder="e.g. Frontend Engineers Q1"
                  value={batchName}
                  onChange={(e) => setBatchName(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="batchDesc">Description</Label>
                <Input
                  id="batchDesc"
                  placeholder="Brief description of this batch"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="capacity">Capacity</Label>
                <Input
                  id="capacity"
                  type="number"
                  min={1}
                  max={1000}
                  placeholder="e.g. 50"
                  value={capacity}
                  onChange={(e) => setCapacity(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="batchNote">Note</Label>
                <Input
                  id="batchNote"
                  placeholder="Optional notes for interviewers"
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Required Skills</Label>
                <p className="text-xs text-muted-foreground">
                  Select all skills interviewers should evaluate for this batch.
                </p>
                <div className="grid max-h-48 grid-cols-2 gap-x-3 gap-y-2 rounded-lg border border-border/80 bg-secondary/40 p-3 overflow-y-auto">
                  {SKILL_OPTIONS.map((skill) => {
                    const checked = selectedSkills.includes(skill);
                    const checkboxId = `skill-${skill.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;

                    return (
                      <label
                        key={skill}
                        htmlFor={checkboxId}
                        className="flex items-center gap-2 text-sm cursor-pointer"
                      >
                        <input
                          id={checkboxId}
                          type="checkbox"
                          checked={checked}
                          onChange={(e) => toggleSkill(skill, e.target.checked)}
                          className="size-4 rounded border-input accent-primary"
                        />
                        <span>{skill}</span>
                      </label>
                    );
                  })}
                </div>
                <p className="text-xs text-muted-foreground">
                  Selected: {selectedSkills.length}
                </p>
              </div>
              {createError && (
                <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">{createError}</p>
              )}
              <div className="flex gap-2 justify-end pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setShowModal(false);
                    setNote("");
                    setSelectedSkills([]);
                  }}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={creating}>
                  {creating ? "Creating..." : "Create"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
