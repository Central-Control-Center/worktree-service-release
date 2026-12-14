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

wireDownload();
osNote();
copyButtons();
