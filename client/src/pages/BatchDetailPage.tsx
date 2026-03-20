import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { batchApi } from "../api";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ArrowLeft, Upload, FileText, Layers } from "lucide-react";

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

const statusVariant: Record<Resume["status"], "default" | "success" | "destructive"> = {
  Pending: "default",
  Accepted: "success",
  Rejected: "destructive",
};

export default function BatchDetailPage() {
  const { batch_id } = useParams<{ batch_id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [batch, setBatch] = useState<Batch | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [uploadSuccess, setUploadSuccess] = useState("");
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }
    if (batch_id) fetchBatch();
  }, [user, batch_id]);

  const fetchBatch = async () => {
    setLoading(true);
    setError("");
    try {
      const data = await batchApi.getOne(batch_id!);
      setBatch(data.batch);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to load batch");
    } finally {
      setLoading(false);
    }
  };

  const handleUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const fileArray = Array.from(files);
    if (fileArray.length > 15) {
      setUploadError("You can upload at most 15 files at a time.");
      return;
    }
    const nonPdf = fileArray.find((f) => f.type !== "application/pdf");
    if (nonPdf) {
      setUploadError("Only PDF files are accepted.");
      return;
    }
    setUploadError("");
    setUploadSuccess("");
    setUploading(true);
    try {
      await batchApi.uploadFiles(batch_id!, fileArray);
      setUploadSuccess(`${fileArray.length} file(s) queued for processing.`);
      await fetchBatch();
    } catch (err: unknown) {
      setUploadError(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-muted-foreground">
        Loading batch…
      </div>
    );
  }

  if (error || !batch) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <p className="text-destructive">{error || "Batch not found"}</p>
        <Button variant="outline" onClick={() => navigate("/dashboard")}>
          Back to Dashboard
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center gap-3">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate("/dashboard")}
          >
            <ArrowLeft className="size-4" />
            Back
          </Button>
          <div className="flex items-center gap-2">
            <Layers className="size-5" />
            <span className="font-semibold text-lg">AreTheyReady</span>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8 space-y-6">
        {/* Batch Info */}
        <div>
          <div className="flex items-center gap-3 mb-1">
            <h1 className="text-2xl font-bold">{batch.batchName}</h1>
            <span
              className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                batch.completed
                  ? "bg-green-100 text-green-700"
                  : "bg-yellow-100 text-yellow-700"
              }`}
            >
              {batch.completed ? "Completed" : "Active"}
            </span>
          </div>
          <p className="text-muted-foreground text-sm">{batch.description}</p>
          <p className="text-sm mt-1">
            Capacity:{" "}
            <span className="font-medium">{batch.resumes.length}</span> /{" "}
            <span className="font-medium">{batch.capacity}</span>
          </p>
        </div>

        {/* Upload Section */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Upload className="size-4" />
              Upload Resumes
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Upload PDF resumes (up to 15 files at once). They will be parsed and scored automatically.
            </p>
            <div
              className="border-2 border-dashed rounded-lg p-8 text-center cursor-pointer hover:border-primary transition-colors"
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleUpload(e.dataTransfer.files);
              }}
            >
              <Upload className="mx-auto size-8 text-muted-foreground mb-2" />
              <p className="text-sm font-medium">
                {uploading ? "Uploading…" : "Click or drag & drop PDFs here"}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                PDF only · max 15 files
              </p>
            </div>
            <input
              ref={fileInputRef}
              type="file"
              accept="application/pdf"
              multiple
              className="hidden"
              onChange={(e) => handleUpload(e.target.files)}
            />
            {uploadError && (
              <p className="text-sm text-destructive">{uploadError}</p>
            )}
            {uploadSuccess && (
              <p className="text-sm text-green-600">{uploadSuccess}</p>
            )}
          </CardContent>
        </Card>

        {/* Resumes List */}
        <div>
          <h2 className="text-lg font-semibold mb-3">
            Resumes ({batch.resumes.length})
          </h2>

          {batch.resumes.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground border rounded-lg">
              <FileText className="mx-auto size-10 mb-3 opacity-30" />
              <p>No resumes uploaded yet.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {batch.resumes.map((resume) => (
                <Card key={resume.resume_id}>
                  <CardContent className="py-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <FileText className="size-4 shrink-0 text-muted-foreground" />
                          <span className="font-medium text-sm truncate">
                            {resume.name}
                          </span>
                        </div>
                        {resume.note && (
                          <p className="text-xs text-muted-foreground mt-1">{resume.note}</p>
                        )}
                        {resume.skills.length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-2">
                            {resume.skills.slice(0, 6).map((skill) => (
                              <span
                                key={skill}
                                className="text-xs bg-secondary text-secondary-foreground px-2 py-0.5 rounded-full"
                              >
                                {skill}
                              </span>
                            ))}
                            {resume.skills.length > 6 && (
                              <span className="text-xs text-muted-foreground">
                                +{resume.skills.length - 6} more
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                      <div className="flex flex-col items-end gap-2 shrink-0">
                        <Badge variant={statusVariant[resume.status]}>
                          {resume.status}
                        </Badge>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            navigate(`/batch/${batch.batch_id}/candidate/${resume.resume_id}`)
                          }
                        >
                          View Profile
                        </Button>
                        {resume.score !== null && (
                          <span className="text-sm font-semibold">
                            {resume.score}
                            <span className="text-muted-foreground font-normal text-xs">
                              /100
                            </span>
                          </span>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
