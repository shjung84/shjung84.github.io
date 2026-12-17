import { formatSize } from "./releases.js";

const DOWNLOAD_ICON = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v12"/><path d="M6 11l6 6 6-6"/><path d="M5 20h14"/></svg>';

function el(tag, attrs = {}, text) {
  const node = document.createElement(tag);
  Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, v));
  if (text != null) node.textContent = text;
  return node;
}

function downloadLabel(app, rel) {
  const meta = [app.detail?.fileType, formatSize(rel.size)].filter(Boolean).join(", ");
  return meta ? `다운로드 (${meta})` : "다운로드";
}

// 상세 페이지 공통 헤더: 아이콘, 태그, 제목, 소개, 다운로드
export function renderDetailHead(root, app, rel, base = "") {
  // 앱 색은 페이지 전체(main)에 적용
  const theme = app.theme ?? {};
  const scope = root.closest("main") ?? root;
  if (theme.bg) scope.style.setProperty("--head-bg", theme.bg);
  if (theme.accent) scope.style.setProperty("--head-accent", theme.accent);
  if (theme.line) scope.style.setProperty("--head-line", theme.line);

  const wrap = el("div", { class: "wrap" });

  wrap.append(el("img", { src: base + app.icon, alt: `${app.name} 앱 아이콘`, width: "136", height: "136" }));

  const copy = el("div", { class: "detail-head-copy" });
  const tags = el("ul", { class: "tags tags-light" });
  tags.append(el("li", { "data-ver": "" }, rel.tag));
  (app.detail?.badges ?? app.tags ?? []).forEach((t) => tags.append(el("li", {}, t)));
  copy.append(tags);

  const name = el("div", { class: "app-name" });
  name.append(el("h1", { class: "display" }, app.name));
  if (app.platforms?.length) {
    const platforms = el("ul", { class: "platforms", "aria-label": "지원 플랫폼" });
    app.platforms.forEach((p) => platforms.append(el("li", {}, p)));
    name.append(platforms);
  }
  copy.append(name);
  copy.append(el("p", {}, app.detail?.tagline ?? app.summary ?? ""));

  wrap.append(copy);

  // 다운로드 버튼은 헤더 오른쪽
  if (rel.dmg) {
    const row = el("div", { class: "row detail-head-actions" });
    const dl = el("a", { class: "btn btn-dark btn-dl", "data-dl": "", href: rel.dmg });
    dl.innerHTML = DOWNLOAD_ICON;
    dl.append(document.createTextNode(downloadLabel(app, rel)));
    row.append(dl);
    wrap.append(row);
  }

  root.replaceChildren(wrap);
}
