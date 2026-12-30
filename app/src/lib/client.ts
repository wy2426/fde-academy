let session: Promise<void> | undefined;
function ensureSession(): Promise<void> {
  session ??= fetch("/api/guest-session", { method: "POST", credentials: "same-origin", cache: "no-store" }).then(async response => {
    if (!response.ok) throw new Error(await response.text() || "Unable to start learner session.");
  }).catch(error => { session = undefined; throw error; });
  return session;
}
export async function api<T>(path: string, init?: RequestInit): Promise<T> {
  await ensureSession();
  const response = await fetch(path, {
    ...init, credentials: "same-origin", cache: "no-store",
    headers: { "content-type": "application/json", ...(init?.headers ?? {}) },
  });
  if (!response.ok) {
    if (response.status === 401) session = undefined;
    const text = await response.text();
    throw new Error(text || `HTTP ${response.status}`);
  }
  return await response.json() as T;
}
