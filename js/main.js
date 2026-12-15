import { loadApps, loadReleases } from "./data.js";
import { formatDateDot, resolveRelease } from "./releases.js";
import { initProofread } from "./proofread.js";

document.querySelectorAll("[data-proofread]").forEach(initProofread);

function renderCard(tpl, app, rel) {
  const card = tpl.content.firstElementChild.cloneNode(true);
  const img = card.querySelector("img");
  img.src = app.icon;
  img.alt = `${app.name} 앱 아이콘`;
  const title = card.querySelector("h3 a");
  title.textContent = app.name;
  title.href = app.page;
  card.querySelector(".app-ver").textContent = `${rel.tag} - 업데이트 : ${formatDateDot(rel.date)}`;
  const platforms = card.querySelector(".platforms");
  (app.platforms ?? []).forEach((name) => {
    const li = document.createElement("li");
    li.textContent = name;
    platforms.append(li);
  });
  card.querySelector(".app-info p").textContent = app.summary;
  const tags = card.querySelector(".tags");
  app.tags.forEach((t) => {
    const li = document.createElement("li");
    li.textContent = t;
    tags.append(li);
  });
  const dl = card.querySelector("[data-dl]");
  dl.href = rel.dmg;
  dl.setAttribute("aria-label", `${app.name} ${rel.tag} 다운로드`);
  const more = card.querySelector("[data-more]");
  more.href = app.page;
  more.setAttribute("aria-label", `${app.name} 자세히 보기`);
  return card;
}

async function main() {
  const list = document.getElementById("app-list");
  const tpl = document.getElementById("app-card");
  let apps;
  try {
    apps = await loadApps();
  } catch {
    list.textContent = "앱 목록을 불러오지 못했어요. 새로고침해 주세요.";
    return;
  }
  document.getElementById("app-count").textContent = `${apps.length}개 공개 중`;
  // 앱 하나의 데이터 오류가 목록 전체를 막지 않게 카드별 처리
  await Promise.all(apps.map(async (app) => {
    let card;
    try {
      card = renderCard(tpl, app, resolveRelease(null, app.fallback));
      list.append(card);
      const releases = await loadReleases(app.repo);
      if (releases) card.replaceWith(renderCard(tpl, app, resolveRelease(releases, app.fallback)));
    } catch (e) {
      card?.remove();
      console.warn("앱 카드 렌더 실패:", app?.id, e);
    }
  }));
}

main();
