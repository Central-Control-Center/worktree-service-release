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

function copyButtons() {
  document.querySelectorAll("[data-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(btn.dataset.copy);
        btn.textContent = "복사됨";
        setTimeout(() => (btn.textContent = "복사"), 1500);
      } catch {
        btn.textContent = "복사 실패";
      }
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
