export async function loadApps(base = "") {
  const res = await fetch(base + "apps.json");
  if (!res.ok) throw new Error("apps.json " + res.status);
  return res.json();
}

// GitHub 릴리스 목록, 실패 시 null
export async function loadReleases(repo) {
  const key = "rel:" + repo;
  try {
    const cached = sessionStorage.getItem(key);
    if (cached) return JSON.parse(cached);
  } catch {}
  try {
    const res = await fetch(`https://api.github.com/repos/${repo}/releases?per_page=10`);
    if (!res.ok) return null;
    const data = await res.json();
    if (!Array.isArray(data)) return null;
    try { sessionStorage.setItem(key, JSON.stringify(data)); } catch {}
    return data;
  } catch {
    return null;
  }
}
