const key = "nexora-store-name";

// The guest can sign in in this tab. A signed-in buyer's draft belongs only to that account.
export function saveStoreName(name: string, userId?: string) {
  try {
    sessionStorage.setItem(key, JSON.stringify({ name: name.trim(), userId, savedAt: Date.now() }));
  } catch {
    // Storage is optional. The seller application still accepts a name directly.
  }
}

export function takeStoreName(userId: string) {
  try {
    const saved = sessionStorage.getItem(key);
    if (!saved) return;
    sessionStorage.removeItem(key);
    const draft = JSON.parse(saved);
    if (draft.userId && draft.userId !== userId) return;
    if (Date.now() - draft.savedAt > 30 * 60 * 1000) return;
    if (typeof draft.name === "string" && draft.name.length <= 80) return draft.name;
  } catch {
    // Ignore unavailable or invalid drafts.
  }
}
