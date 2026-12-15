import { test } from "node:test";
import assert from "node:assert/strict";
import { formatDate, escapeHtml, parseChanges, pickDmg, resolveRelease, formatSize, formatDateDot } from "../js/releases.js";

const fb = { tag: "v1.3", date: "2026-12-15", dmg: "F" };

test("formatDate 형식", () => {
  assert.equal(formatDate("2026-12-15T05:40:28Z"), "2026. 12. 15.");
});

test("escapeHtml", () => {
  assert.equal(escapeHtml('<a href="x">&</a>'), "&lt;a href=&quot;x&quot;&gt;&amp;&lt;/a&gt;");
});

test("parseChanges 변경 사항 구역만 추출", () => {
  const body = "## 변경 사항\n- 아이콘 **맞** 으로\n- `x` 표시\n\n## 설치\n- 무시";
  assert.deepEqual(parseChanges(body), ["아이콘 맞 으로", "x 표시"]);
});

test("parseChanges 구역 없음", () => {
  assert.deepEqual(parseChanges("본문만"), []);
  assert.deepEqual(parseChanges(""), []);
  assert.deepEqual(parseChanges(null), []);
});

test("parseChanges 이스케이프", () => {
  assert.deepEqual(parseChanges("## 변경 사항\n- <b>a</b>"), ["&lt;b&gt;a&lt;/b&gt;"]);
});

test("parseChanges CRLF", () => {
  assert.deepEqual(parseChanges("## 변경 사항\r\n- 하나\r\n- 둘\r\n"), ["하나", "둘"]);
});

test("pickDmg", () => {
  assert.equal(pickDmg({ assets: [{ name: "SpellFix.dmg", browser_download_url: "U" }] }, "F"), "U");
  assert.equal(pickDmg({ assets: [] }, "F"), "F");
  assert.equal(pickDmg(undefined, "F"), "F");
});

test("resolveRelease 실패 시 대체값", () => {
  assert.deepEqual(resolveRelease(null, fb), { tag: "v1.3", date: "2026-12-15", dmg: "F", size: null, live: false });
  assert.deepEqual(resolveRelease([], fb), { tag: "v1.3", date: "2026-12-15", dmg: "F", size: null, live: false });
});

test("resolveRelease 최신 릴리스 사용", () => {
  const r = resolveRelease([{ tag_name: "v1.4", published_at: "2027-01-02T00:00:00Z", assets: [] }], fb);
  assert.equal(r.tag, "v1.4");
  assert.equal(r.date, "2027-01-02T00:00:00Z");
  assert.equal(r.dmg, "F");
  assert.equal(r.live, true);
});

test("resolveRelease 프리릴리스·초안 제외", () => {
  const rels = [
    { tag_name: "v2.0-beta", prerelease: true, published_at: "2027-02-01T00:00:00Z", assets: [] },
    { tag_name: "v2.0-draft", draft: true, published_at: "2027-02-02T00:00:00Z", assets: [] },
    { tag_name: "v1.4", published_at: "2027-01-02T00:00:00Z", assets: [] },
  ];
  assert.equal(resolveRelease(rels, fb).tag, "v1.4");
  assert.equal(resolveRelease([rels[0]], fb).live, false);
});

test("formatSize MB 소수 한 자리", () => {
  assert.equal(formatSize(623360), "0.6MB");
  assert.equal(formatSize(15 * 1024 * 1024), "15MB");
  assert.equal(formatSize(1572864), "1.5MB");
  assert.equal(formatSize(null), "");
});

test("resolveRelease 용량 포함", () => {
  const r = resolveRelease([{ tag_name: "v1.4", published_at: "x", assets: [{ name: "A.dmg", browser_download_url: "U", size: 2097152 }] }], { ...fb, size: 1 });
  assert.equal(r.size, 2097152);
  assert.equal(resolveRelease(null, { ...fb, size: 623360 }).size, 623360);
});

test("formatDateDot 점 구분 두 자리", () => {
  assert.equal(formatDateDot("2026-12-15T05:40:28Z"), "2026.12.15");
  assert.equal(formatDateDot("2027-01-05T03:00:00Z"), "2027.01.05");
});

test("parseChanges 새 기능·바뀐 것·기능 섹션, ### 제목도 인식", () => {
  const body = "## 새 기능\n- A\n  - 하위\n\n## 바뀐 것\n- **B**\n\n## 알아둘 것\n- 제외";
  assert.deepEqual(parseChanges(body), ["A", "B"]);
  assert.deepEqual(parseChanges("## CleanMac 0.4.1\n\n### 바뀐 것\n- C\n\n### 알아둘 것\n- D"), ["C"]);
  assert.deepEqual(parseChanges("첫 공개 버전.\n\n## 기능\n- E\n\n## 설치\n- F"), ["E"]);
});
