import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { batchApi } from "../api";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Upload, MousePointerClick } from "lucide-react";

interface Resume {
  resume_id: string;
  name: string;
  status: "Pending" | "Accepted" | "Rejected";
  score: number | null;
  note: string | null;
  skills: string[];
  resume_url: string;
  createdAt: string;
}

interface Batch {
  batch_id: string;
  batchName: string;
  description: string;
  capacity: number;
  completed: boolean;
  createdAt: string;
  resumes: Resume[];
}

const getResumeCardTone = (status: Resume["status"]) => {
  if (status === "Accepted") {
    return {
      borderClass: "border-green-500 hover:border-green-900",
      overlayClass: "bg-green-500",
    };
  }
  if (status === "Rejected") {
    return {
      borderClass: "border-red-500 hover:border-red-900",
      overlayClass: "bg-red-500",
    };
  }
  return {
    borderClass: "border-blue-300/80 hover:border-blue-900",
    overlayClass: "bg-blue-500",
  };
};

export default function BatchDetailPage() {
  const { batch_id } = useParams<{ batch_id: string }>();
  const { user, isAuthLoading } = useAuth();
  const navigate = useNavigate();

  const [batch, setBatch] = useState<Batch | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [uploadSuccess, setUploadSuccess] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isAuthLoading) return;
    if (!user) {
      navigate("/login");
      return;
    }
    if (batch_id) {
      void fetchBatch();
    }
  }, [user, batch_id, isAuthLoading]);

  if (isAuthLoading) {
    return <div className="min-h-screen flex items-center justify-center text-muted-foreground">Checking session...</div>;
  }

  const fetchBatch = async () => {
    if (!batch_id) return;
    setLoading(true);
    setError("");
    try {
      const data = await batchApi.getOne(batch_id);
      setBatch(data.batch);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load batch");
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (files: FileList | null) => {
    if (!files || files.length === 0 || !batch_id) return;
    const fileArray = Array.from(files);

    if (fileArray.length > 15) {
      setUploadError("You can upload at most 15 files at a time.");
      return;
    }

    const nonPdf = fileArray.find((file) => file.type !== "application/pdf");
    if (nonPdf) {
      setUploadError("Only PDF files are accepted.");
      return;
    }

    setUploadError("");
    setUploadSuccess("");
    setUploading(true);

    try {
      await batchApi.uploadFiles(batch_id, fileArray);
      setUploadSuccess(`${fileArray.length} file(s) uploaded.`);
      await fetchBatch();
    } catch (err: unknown) {
      setUploadError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-muted-foreground">Loading batch...</div>;
  }

  if (error || !batch) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <p className="text-destructive">{error || "Batch not found"}</p>
        <Button variant="outline" onClick={() => navigate("/dashboard")}>Back to Dashboard</Button>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <main className="mr-auto ml-0 grid w-full max-w-7xl gap-6 px-4 py-8 sm:px-6 lg:grid-cols-[320px_minmax(0,1fr)] lg:px-8">
        <aside className="space-y-10 lg:sticky lg:top-24 lg:self-start">
          <section className="surface-card rounded-xl p-6">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h1 className="text-3xl font-bold text-foreground">{batch.batchName}</h1>
                <p className="mt-2 text-sm leading-6 text-muted-foreground">{batch.description}</p>
                <p className="mt-3 text-sm text-muted-foreground">Created {new Date(batch.createdAt).toLocaleDateString()}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={batch.completed ? "success" : "warning"}>{batch.completed ? "Completed" : "Active"}</Badge>
                <div className="rounded-lg border border-border/70 bg-secondary px-3 py-2 text-sm font-medium text-foreground">
                  {batch.resumes.length}/{batch.capacity}
                </div>
              </div>
            </div>
          </section>

          <Card className="surface-card rounded-xl border-border/70">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Upload className="size-4" /> Upload Resumes
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div
                className="cursor-pointer rounded-xl border-2 border-dashed border-border/70 bg-secondary/30 p-8 text-center hover:border-primary/60"
                onClick={() => fileInputRef.current?.click()}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  handleUpload(e.dataTransfer.files);
                }}
              >
                <Upload className="mx-auto mb-2 size-8 text-primary" />
                <p className="text-sm font-medium">{uploading ? "Uploading..." : "Click or drag and drop PDF files here"}</p>
                <p className="mt-1 text-xs text-muted-foreground">Maximum 15 files per upload</p>
              </div>
              <input ref={fileInputRef} type="file" accept="application/pdf" multiple className="hidden" onChange={(e) => handleUpload(e.target.files)} />
              {uploadError && <p className="rounded-lg border border-destructive/30 bg-destructive/10 px-3 py-2 text-sm text-destructive">{uploadError}</p>}
              {uploadSuccess && <p className="rounded-lg border border-primary/30 bg-primary/10 px-3 py-2 text-sm text-primary">{uploadSuccess}</p>}
            </CardContent>
          </Card>
        </aside>

        <section>
          <h2 className="mb-3 text-xl font-semibold">Candidate Resumes ({batch.resumes.length})</h2>
          {batch.resumes.length === 0 ? (
            <div className="surface-card rounded-2xl p-10 text-center text-muted-foreground">No resumes uploaded yet.</div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {batch.resumes.map((resume) => (
                (() => {
                  const tone = getResumeCardTone(resume.status);
                  return (
                <button
                  key={resume.resume_id}
                  type="button"
                  title={resume.name}
                  onClick={() => navigate(`/batch/${batch.batch_id}/candidate/${resume.resume_id}`)}
                  className={`surface-card group relative overflow-hidden rounded-xl text-left transition-transform duration-150 hover:-translate-y-0.5 hover:cursor-pointer ${tone.borderClass}`}
                >
                  <div className={`pointer-events-none absolute inset-0 ${tone.overlayClass}`} />
                  <div className="relative aspect-210/297 bg-secondary/20">
                    <iframe
                      src={`${resume.resume_url}#toolbar=0&navpanes=0&zoom=page-width`}
                      title={resume.name}
                      className="pointer-events-none h-full w-full"
                    />
                    <div className="pointer-events-none absolute inset-0 flex flex-col justify-between bg-[rgba(17,13,22,0.75)] p-3 text-white opacity-0 transition-opacity duration-150 group-hover:opacity-100">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <Badge variant={resume.status === "Accepted" ? "success" : resume.status === "Rejected" ? "destructive" : "default"}>
                            {resume.status}
                          </Badge>
                          <span className="rounded-md bg-white/20 px-2 py-0.5 text-xs">{resume.score ?? "N/A"}/100</span>
                        </div>
                        {resume.note && <p className="line-clamp-2 text-xs text-white/90">{resume.note}</p>}
                        <p className="text-[11px] text-white/75">Uploaded {new Date(resume.createdAt).toLocaleDateString()}</p>
                      </div>
                      <div className="flex items-center gap-1 text-xs font-medium text-white">
                        <MousePointerClick className="size-3.5" />
                        Click to open candidate page
                      </div>
                    </div>
                  </div>

                  <div className="relative z-10 flex items-center justify-between border-t border-border/70 bg-card/90 px-3 py-2">
                    <p className="truncate text-sm font-semibold text-foreground">{resume.name}</p>
                    <span className="text-xs text-muted-foreground">View</span>
                  </div>
                </button>
                  );
                })()
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
