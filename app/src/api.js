import { API_URL } from "./config";

// Small fetch helper with a timeout so a missing backend never hangs the UI.
async function request(path, options = {}) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 6000);
  try {
    const res = await fetch(`${API_URL}${path}`, {
      ...options,
      signal: controller.signal,
      headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    });
    if (!res.ok) throw new Error(`Request failed (${res.status})`);
    return await res.json();
  } finally {
    clearTimeout(timeout);
  }
}

export function fetchLeaderboard(limit = 10) {
  return request(`/leaderboard?limit=${limit}`);
}

export function submitScore(name, score) {
  return request("/scores", {
    method: "POST",
    body: JSON.stringify({ name, score }),
  });
}
