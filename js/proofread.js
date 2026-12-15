// 교정 버튼 클릭 시 원문 ↔ 교정본 토글
export function initProofread(root) {
  root.querySelectorAll("button.fix[data-from][data-to]").forEach((btn) => {
    btn.textContent = btn.dataset.to;
    btn.setAttribute("aria-pressed", "false");
    btn.title = "누르면 원래 글로 되돌림";
    btn.addEventListener("click", () => {
      const off = btn.classList.toggle("off");
      btn.textContent = off ? btn.dataset.from : btn.dataset.to;
      btn.setAttribute("aria-pressed", String(off));
    });
  });
}
