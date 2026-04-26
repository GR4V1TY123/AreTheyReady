const BASE_URL = "http://localhost:3000/api";

async function apiFetch(path: string, options: RequestInit = {}) {
  const isFormData = options.body instanceof FormData;
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    credentials: "include",
    headers: isFormData
      ? (options.headers ?? {})
      : { "Content-Type": "application/json", ...options.headers },
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || "Something went wrong");
  return data;
}

export const authApi = {
  signUp: (body: { username: string; email: string; password: string }) =>
    apiFetch("/auth/signup", { method: "POST", body: JSON.stringify(body) }),

  login: (body: { email: string; password: string }) =>
    apiFetch("/auth/login", { method: "POST", body: JSON.stringify(body) }),

  me: () => apiFetch("/auth/me"),

  logout: () => apiFetch("/auth/logout", { method: "POST" }),
};

export const batchApi = {
  getAll: () => apiFetch("/batch"),

  getOne: (batch_id: string) => apiFetch(`/batch/${batch_id}`),

  create: (body: { name: string; description: string; capacity: number, note?: string, selectedSkills?: string[] }) =>
    apiFetch("/batch", { method: "POST", body: JSON.stringify(body) }),

  delete: (batch_id: string) =>
    apiFetch("/batch", {
      method: "DELETE",
      body: JSON.stringify({ batch_id }),
    }),

  uploadFiles: (batch_id: string, files: File[]) => {
    const form = new FormData();
    files.forEach((f) => form.append("files", f));
    return apiFetch(`/batch/${batch_id}`, { method: "POST", body: form });
  },
};

export const candidateApi = {
  getOne: (batch_id: string, candidate_id: string) =>
    apiFetch(`/candidate/${batch_id}/${candidate_id}`),

  delete: (batch_id: string, candidate_id: string) =>
    apiFetch(`/candidate/${batch_id}/${candidate_id}`, { method: "DELETE" }),

  update: (
    batch_id: string,
    candidate_id: string,
    body: {
      name?: string;
      phone?: string;
      status?: "Pending" | "Accepted" | "Rejected";
      score?: number;
      note?: string;
    },
  ) => apiFetch(`/candidate/${batch_id}/${candidate_id}`, { method: "PATCH", body: JSON.stringify(body) }),

  generateQuestionnaire: (body: {
    skills: string[];
    claims: string[];
    candidate: unknown;
    batch: unknown;
  }) =>
    apiFetch("/candidate/generate-questionnaire", {
      method: "POST",
      body: JSON.stringify(body),
    }),
};
