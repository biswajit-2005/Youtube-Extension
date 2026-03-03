const allowedKeywords = [
  "lecture",
  "tutorial",
  "course",
  "math",
  "physics",
  "programming",
  "algorithm",
  "engineering",
];

function containsEducationalKeyword(title) {
  title = title.toLowerCase();
  return allowedKeywords.some((keyword) => title.includes(keyword));
}

function blockHomepage() {
  const home = document.querySelector("ytd-rich-grid-renderer");
  if (home) home.style.display = "none";
}

function blockSidebar() {
  const sidebar = document.querySelector(
    "ytd-watch-next-secondary-results-renderer",
  );
  if (sidebar) sidebar.style.display = "none";
}

function blockShorts() {
  // Hide shorts shelves in standard feeds
  const shorts = document.querySelectorAll("ytd-reel-shelf-renderer");
  shorts.forEach((s) => (s.style.display = "none"));

  // Make the Shorts sidebar buttons inactive
  const shortsSidebarButtons = document.querySelectorAll('a[title="Shorts"]');
  shortsSidebarButtons.forEach((btn) => {
    btn.style.pointerEvents = "none";
    btn.style.opacity = "0.4";
  });
}

function filterSearchResults() {
  const videos = document.querySelectorAll("ytd-video-renderer");

  videos.forEach((video) => {
    const titleElement = video.querySelector("#video-title");
    if (titleElement) {
      const title = titleElement.innerText;
      if (!containsEducationalKeyword(title)) {
        video.style.display = "none";
      }
    }
  });
}

function showOverlay() {
  if (document.getElementById("studyOverlay")) return;

  const overlay = document.createElement("div");
  overlay.id = "studyOverlay";
  overlay.innerHTML = `
        <div style="
            position:fixed;
            bottom:0;
            left:0;
            width:100%;
            height:50px;
            background:#111;
            color:white;
            display:flex;
            justify-content:center;
            align-items:center;
            font-size:16px;
            z-index:9999;">
            📚 Study Mode Active — Stay Focused
        </div>
    `;
  document.body.appendChild(overlay);
}

// Tracking handled by background worker

function applyStudyMode() {
  chrome.storage.local.get(["studyMode"], (result) => {
    if (!result.studyMode) return;

    if (window.location.pathname === "/") {
      blockHomepage();
    }

    blockSidebar();
    blockShorts();
    filterSearchResults();
    showOverlay();
  });
}

// Handle dynamic loading (YouTube is SPA)
const observer = new MutationObserver(() => {
  applyStudyMode();
});

observer.observe(document.body, {
  childList: true,
  subtree: true,
});

applyStudyMode();
