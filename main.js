// Point every download button at the newest .dmg on GitHub Releases.
// If the API call fails or no .dmg exists yet, the buttons keep linking to the releases page.
const REPO = "Central-Control-Center/worktree-service-release";

function formatSize(bytes) {
  return bytes >= 1048576 ? `${(bytes / 1048576).toFixed(1)}MB` : `${Math.round(bytes / 1024)}KB`;
}

async function wireDownload() {
  try {
    const res = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, {
      headers: { Accept: "application/vnd.github+json" },
    });
    if (!res.ok) return;
    const release = await res.json();
    const dmg = (release.assets || []).find((a) => a.name.endsWith(".dmg"));
    if (!dmg) return;
    document.querySelectorAll("[data-download]").forEach((a) => {
      a.href = dmg.browser_download_url;
    });
    const version = (release.tag_name || "").replace(/^v/, "");
    document.querySelectorAll("[data-meta]").forEach((el) => {
      el.textContent = `v${version} · macOS · Apple Silicon · ${formatSize(dmg.size)} · 무료`;
    });
    document.querySelectorAll("[data-footer-ver]").forEach((el) => {
      el.textContent = `v${version} · macOS 13 이상 · Apple Silicon`;
    });
    // CLI 설치 명령도 최신 릴리스의 wt-clean 파일로 맞춰요.
    const tgz = (release.assets || []).find((a) => /^wt-clean-.*\.tgz$/.test(a.name));
    if (tgz) {
      const cmd = `npm i -g ${tgz.browser_download_url}`;
      document.querySelectorAll("[data-copy]").forEach((b) => { if (b.dataset.copy.startsWith("npm i -g")) b.dataset.copy = cmd; });
      document.querySelectorAll("[data-cli]").forEach((el) => (el.textContent = `$ ${cmd}`));
    }
  } catch {
    /* offline or rate-limited: keep the releases page link */
  }
}

function osNote() {
  const ua = navigator.userAgent;
  const isMac = /Macintosh|Mac OS X/.test(ua) && !/iPhone|iPad/.test(ua);
  if (!isMac) document.querySelectorAll("[data-os-note]").forEach((el) => (el.hidden = false));
}

// 클립보드 API가 막힌 곳(앱 안의 웹뷰, 권한 거부 등)에서도 복사되게 예전 방식으로 한 번 더 시도해요.
function legacyCopy(text) {
  const ta = document.createElement("textarea");
  ta.value = text;
  ta.setAttribute("readonly", "");
  ta.style.cssText = "position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;";
  document.body.append(ta);
  ta.select();
  ta.setSelectionRange(0, text.length);
  let ok = false;
  try { ok = document.execCommand("copy"); } catch { ok = false; }
  ta.remove();
  return ok;
}

function copyButtons() {
  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const text = btn.dataset.copy;
      let ok = false;
      if (navigator.clipboard && window.isSecureContext) {
        try { await navigator.clipboard.writeText(text); ok = true; } catch { ok = false; }
      }
      if (!ok) ok = legacyCopy(text);
      if (ok) {
        btn.textContent = "복사됨";
      } else {
        // 그래도 안 되면 명령어를 선택해 둬서 ⌘C로 바로 복사할 수 있게 해요.
        const target = btn.parentElement.querySelector("[data-cli]");
        if (target) { const r = document.createRange(); r.selectNodeContents(target); const sel = getSelection(); sel.removeAllRanges(); sel.addRange(r); }
        btn.textContent = "⌘C로 복사하세요";
      }
      setTimeout(() => (btn.textContent = "복사"), 2000);
    });
  });
}

// FAQ: 펼치고 접을 때 높이를 ease-out 0.3초로 움직여요 (Figma 프로토타입과 같은 값).
function faqAccordion() {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.querySelectorAll(".faq-item").forEach((d) => {
    const summary = d.querySelector("summary"), answer = d.querySelector(".answer");
    summary.addEventListener("click", (e) => {
      if (reduce) return;
      e.preventDefault();
      if (d.open) {
        const h = answer.scrollHeight;
        answer.animate([{ height: `${h}px` }, { height: "0px" }], { duration: 300, easing: "ease-out" }).onfinish = () => (d.open = false);
      } else {
        d.open = true;
        const h = answer.scrollHeight;
        answer.animate([{ height: "0px" }, { height: `${h}px` }], { duration: 300, easing: "ease-out" });
      }
    });
  });
}

wireDownload();
faqAccordion();
osNote();
copyButtons();
