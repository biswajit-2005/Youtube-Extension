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
  button.style.background = "#efefef"; // initial red
  button.style.color = "white";
  button.style.border = "none";
  button.style.padding = "6px 10px";
  button.style.borderRadius = "4px";
  button.style.position = "relative";
  button.style.transition = "background 0.3s ease";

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

    // 🔥 UI ANIMATION PART
    animateBookmarkButton(button);
  });

  controls.appendChild(button);
}
function animateBookmarkButton(button) {
  // Turn green
  button.style.background = "#85e088";

  // Create +1 element
  const plusOne = document.createElement("span");
  plusOne.innerText = "+1";
  plusOne.style.position = "absolute";
  plusOne.style.top = "-20px";
  plusOne.style.left = "50%";
  plusOne.style.transform = "translateX(-50%)";
  plusOne.style.color = "#4CAF50";
  plusOne.style.fontWeight = "bold";
  plusOne.style.fontSize = "14px";
  plusOne.style.opacity = "1";
  plusOne.style.transition = "all 0.5s ease";

  button.appendChild(plusOne);

  // Trigger floating animation
  setTimeout(() => {
    plusOne.style.top = "-35px";
    plusOne.style.opacity = "0";
  }, 10);

  // Remove +1 after animation
  setTimeout(() => {
    plusOne.remove();
  }, 500);

  // Revert button back to red
  setTimeout(() => {
    button.style.background = "#efefef";
  }, 1000);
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
