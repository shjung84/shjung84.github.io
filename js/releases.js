export function formatDate(iso) {
  const d = new Date(iso);
  return `${d.getFullYear()}. ${d.getMonth() + 1}. ${d.getDate()}.`;
}

export function formatDateDot(iso) {
  const d = new Date(iso);
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}.${p(d.getMonth() + 1)}.${p(d.getDate())}`;
}

const ESC ={ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };

export function escapeHtml(s) {
  return String(s).replace(/[&<>"]/g, (c) => ESC[c]);
}

const CHANGE_HEADINGS = ["변경 사항", "새 기능", "바뀐 것", "고친 것", "기능"];

// 릴리스 본문의 변경 구역 목록 추출
export function parseChanges(body) {
  if (!body) return [];
  return body
    .replace(/\r\n/g, "\n")
    .split(/^#{2,}\s+/m)
    .filter((sec) => CHANGE_HEADINGS.some((h) => sec.startsWith(h)))
    .flatMap((sec) => sec.split("\n"))
    .filter((l) => l.startsWith("- "))
    .map((l) => escapeHtml(l.slice(2).replace(/\*\*(.+?)\*\*/g, "$1").replace(/`(.+?)`/g, "$1")).trim());
}

function dmgAsset(release) {
  return release?.assets?.find((a) => a.name.toLowerCase().endsWith(".dmg"));
}

export function pickDmg(release, fallbackUrl) {
  return dmgAsset(release)?.browser_download_url || fallbackUrl;
}

// 바이트 → "0.6MB" 형식, 정수면 소수점 생략
export function formatSize(bytes) {
  if (!bytes) return "";
  const mb = Math.round((bytes / 1048576) * 10) / 10;
  return `${mb}MB`;
}

export function isStable(r) {
  return !r.draft && !r.prerelease;
}

// 정식 릴리스가 없으면 apps.json 대체값 사용
export function resolveRelease(releases, fallback) {
  const top = releases?.find(isStable);
  const size = fallback.size ?? null;
  if (!top) return { tag: fallback.tag, date: fallback.date, dmg: fallback.dmg, size, live: false };
  const asset = dmgAsset(top);
  return { tag: top.tag_name, date: top.published_at, dmg: asset?.browser_download_url || fallback.dmg, size: asset?.size ?? size, live: true };
}
