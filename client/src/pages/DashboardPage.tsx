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
import { Layers, Plus, Trash2, LogOut } from "lucide-react";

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
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Layers className="size-5" />
            <span className="font-semibold text-lg">AreTheyReady</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-muted-foreground">
              {user?.username}
            </span>
            <Button variant="outline" size="sm" onClick={handleLogout}>
              <LogOut className="size-4" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      {/* Main */}
      <main className="max-w-5xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold">Batches</h1>
          <Button onClick={() => setShowModal(true)}>
            <Plus className="size-4" />
            New Batch
          </Button>
        </div>

        {loadingBatches && (
          <p className="text-muted-foreground text-sm">Loading batches…</p>
        )}
        {fetchError && (
          <p className="text-sm text-destructive">{fetchError}</p>
        )}

        {!loadingBatches && batches.length === 0 && !fetchError && (
          <div className="text-center py-16 text-muted-foreground">
            <Layers className="mx-auto size-10 mb-3 opacity-30" />
            <p>No batches yet. Create your first batch to get started.</p>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {batches.map((batch) => (
            <Card
              key={batch.batch_id}
              className="cursor-pointer hover:border-primary transition-colors"
              onClick={() => navigate(`/batch/${batch.batch_id}`)}
            >
              <CardHeader className="pb-2">
                <div className="flex items-start justify-between">
                  <CardTitle className="text-base leading-snug">
                    {batch.batchName}
                  </CardTitle>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                      batch.completed
                        ? "bg-green-100 text-green-700"
                        : "bg-yellow-100 text-yellow-700"
                    }`}
                  >
                    {batch.completed ? "Done" : "Active"}
                  </span>
                </div>
                <CardDescription className="line-clamp-2">
                  {batch.description}
                </CardDescription>
              </CardHeader>
              <CardContent className="pb-2">
                <p className="text-sm text-muted-foreground">
                  Capacity: <span className="text-foreground font-medium">{batch.capacity}</span>
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  Created {new Date(batch.createdAt).toLocaleDateString()}
                </p>
              </CardContent>
              <CardFooter className="pt-2">
                <Button
                  variant="ghost"
                  size="sm"
                  className="ml-auto text-destructive hover:text-destructive hover:bg-destructive/10"
                  disabled={deletingId === batch.batch_id}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDelete(batch.batch_id);
                  }}
                >
                  <Trash2 className="size-4" />
                  {deletingId === batch.batch_id ? "Deleting…" : "Delete"}
                </Button>
              </CardFooter>
            </Card>
          ))}
        </div>
      </main>

      {/* Create Batch Modal */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4"
          onClick={() => setShowModal(false)}
        >
          <div
            className="bg-card rounded-xl border shadow-lg w-full max-w-md p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-lg font-semibold mb-4">Create New Batch</h2>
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
                <div className="grid grid-cols-2 gap-x-3 gap-y-2 rounded-md border p-3 max-h-48 overflow-y-auto">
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
                <p className="text-sm text-destructive">{createError}</p>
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
                  {creating ? "Creating…" : "Create"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
