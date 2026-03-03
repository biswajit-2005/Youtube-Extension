// ============================
// FociiStudy Content Script
// ============================

let focusStyleId = "fociistudy-style";
let lastUrl = location.href;

// ----------------------------
// Inject CSS for blocking
// ----------------------------
function enableFocusMode() {
  if (document.getElementById(focusStyleId)) return;

  const style = document.createElement("style");
  style.id = focusStyleId;
  style.innerHTML = `
        /* Hide homepage recommendations */
        ytd-rich-grid-renderer {
            display: none !important;
        }

        /* Hide Shorts sections */
        ytd-reel-shelf-renderer,
        ytd-rich-section-renderer:has(ytd-reel-shelf-renderer) {
            display: none !important;
        }

        /* Hide right sidebar recommendations on video page */
        ytd-watch-next-secondary-results-renderer {
            display: none !important;
        }
    `;

  document.head.appendChild(style);
}

function disableFocusMode() {
  const style = document.getElementById(focusStyleId);
  if (style) style.remove();
}

// ----------------------------
// Bookmark Feature
// ----------------------------

function getVideoId() {
  return new URLSearchParams(window.location.search).get("v");
}

function isVideoPage() {
  return window.location.pathname === "/watch";
}

function formatTime(time) {
  const minutes = Math.floor(time / 60);
  const seconds = Math.floor(time % 60);
  return `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;
}

function addBookmarkButton() {
  if (!isVideoPage()) return;

  const controls = document.querySelector(".ytp-right-controls");
  if (!controls) return;

  if (document.getElementById("focii-bookmark-btn")) return;

  const button = document.createElement("button");
  button.id = "focii-bookmark-btn";
  button.innerText = "🔖";
  button.style.marginLeft = "10px";
  button.style.cursor = "pointer";
  button.style.background = "#ff4d4d";
  button.style.color = "white";
  button.style.border = "none";
  button.style.padding = "6px 10px";
  button.style.borderRadius = "4px";

  button.addEventListener("click", () => {
    const video = document.querySelector("video");
    if (!video) return;

    const currentTime = video.currentTime;
    const videoId = getVideoId();

    chrome.storage.local.get(["bookmarks"], (result) => {
      const bookmarks = result.bookmarks || {};

      if (!bookmarks[videoId]) {
        bookmarks[videoId] = [];
      }

      bookmarks[videoId].push(currentTime);

      chrome.storage.local.set({ bookmarks });
    });
  });

  controls.appendChild(button);
}

// ----------------------------
// Listen for popup message
// ----------------------------

chrome.runtime.onMessage.addListener((message) => {
  if (message.action === "jumpTo") {
    const video = document.querySelector("video");
    if (video) {
      video.currentTime = message.time;
      video.play();
    }
  }
});

// ----------------------------
// Initialize
// ----------------------------

function init() {
  chrome.storage.local.get(["isFocusMode"], (result) => {
    if (result.isFocusMode) {
      enableFocusMode();
    } else {
      disableFocusMode();
    }
  });

  addBookmarkButton();
}

// ----------------------------
// Handle SPA navigation
// ----------------------------

new MutationObserver(() => {
  if (location.href !== lastUrl) {
    lastUrl = location.href;
    setTimeout(init, 1000);
  }
}).observe(document, { subtree: true, childList: true });

init();
