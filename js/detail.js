import { loadApps, loadReleases } from "./data.js";
import { escapeHtml, formatDate, isStable, parseChanges, resolveRelease } from "./releases.js";
import { initProofread } from "./proofread.js";
import { renderDetailHead } from "./detail-head.js";

const BASE = "../";

// 업데이트 기록은 ?log=1 로 한 번 열면 이 브라우저에서만 표시, ?log=0 으로 해제
function logVisible() {
  const flag = new URLSearchParams(location.search).get("log");
  if (flag === "1") localStorage.setItem("showLog", "1");
  if (flag === "0") localStorage.removeItem("showLog");
  return localStorage.getItem("showLog") === "1";
}

const logSection = document.querySelector("[data-log-section]");
if (logSection && logVisible()) logSection.hidden = false;

document.querySelectorAll("[data-proofread]").forEach(initProofread);

function logItem(r, isFirst) {
  const items = parseChanges(r.body);
  const body = items.length
    ? `<ul>${items.map((t) => `<li>${t}</li>`).join("")}</ul>`
    : isFirst
      ? "첫 공개."
      : `<a href="${escapeHtml(r.html_url)}">릴리스 노트 보기</a>`;
  return `<li><div class="log-ver"><b>${escapeHtml(r.tag_name)}</b><span>${formatDate(r.published_at)}</span></div><div class="log-body">${body}</div></li>`;
}

// 헤더는 apps.json 대체값으로 먼저 그리고 API 응답 후 갱신, API 실패 시 업데이트 기록은 HTML 기본값 유지
async function main() {
  const head = document.querySelector("[data-app]");
  const apps = await loadApps(BASE).catch(() => null);
  const app = apps?.find((a) => a.id === head.dataset.app);
  if (!app) return;

  renderDetailHead(head, app, resolveRelease(null, app.fallback), BASE);

  const all = await loadReleases(app.repo);
  const releases = (all || []).filter(isStable);
  if (!releases.length) return;
  renderDetailHead(head, app, resolveRelease(releases, app.fallback), BASE);

  const log = document.querySelector("[data-log]");
  if (log && !logSection?.hidden) {
    log.innerHTML = releases
      .map((r, i, arr) => logItem(r, i === arr.length - 1 && all.length < 10))
      .join("");
  }
}

main();
