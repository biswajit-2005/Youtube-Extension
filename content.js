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
      // SORT
      bookmarks[videoId].sort((a, b) => a - b);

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

function handleShortsRedirect() {
  if (!window.location.pathname.startsWith("/shorts")) return;

  chrome.storage.local.get(["isFocusMode"], (result) => {
    if (!result.isFocusMode) return;

    // Pause any playing video immediately
    const video = document.querySelector("video");
    if (video) {
      video.pause();
    }

    showToast("🚫 Shorts blocked. Focus Mode is ON.");

    // Redirect after short delay
    setTimeout(() => {
      window.location.replace("https://www.youtube.com/");
    }, 800);
  });
}

function showToast(message) {
  const existing = document.getElementById("focii-toast");
  if (existing) existing.remove();

  const toast = document.createElement("div");
  toast.id = "focii-toast";
  toast.innerText = message;

  toast.style.position = "fixed";
  toast.style.top = "50px";
  toast.style.left = "50%";
  toast.style.transform = "translateX(-50%)";
  toast.style.background = "#111";
  toast.style.color = "#fff";
  toast.style.padding = "12px 20px";
  toast.style.borderRadius = "8px";
  toast.style.fontSize = "14px";
  toast.style.zIndex = "999999";
  toast.style.boxShadow = "0 4px 12px rgba(0,0,0,0.3)";
  toast.style.opacity = "0";
  toast.style.transition = "opacity 0.3s ease";

  document.body.appendChild(toast);

  // Fade in
  setTimeout(() => {
    toast.style.opacity = "1";
  }, 10);

  // Fade out
  setTimeout(() => {
    toast.style.opacity = "0";
  }, 6000);

  // Remove
  setTimeout(() => {
    toast.remove();
  }, 6000);
}

// ----------------------------
// Show message on homepage
// ----------------------------
function showHomeFocusMessage() {
  // Only run on homepage
  if (window.location.pathname !== "/") return;

  // Prevent duplicate
  if (document.getElementById("focii-home-message")) return;

  const container = document.createElement("div");
  container.id = "focii-home-message";

  container.style.position = "fixed";
  container.style.top = "50%";
  container.style.left = "50%";
  container.style.transform = "translate(-50%, -50%)";
  container.style.textAlign = "center";
  container.style.fontFamily = "Arial, sans-serif";
  container.style.zIndex = "99999";

  container.innerHTML = `
        <h1 style="font-size:42px; color:#ffffff; margin-bottom:10px;">
            🔰Study++ is Running
        </h1>
        <p style="font-size:22px; color:#555;">
            Search with intention. Learn without distraction. Built for intentional learning.
        </p>
    `;

  document.body.appendChild(container);
}

//remove home message
function removeHomeFocusMessage() {
  const message = document.getElementById("focii-home-message");
  if (message) message.remove();
}
// ----------------------------
// Initialize
// ----------------------------

function init() {
  chrome.storage.local.get(["isFocusMode"], (result) => {
    if (result.isFocusMode) {
      enableFocusMode();
      handleShortsRedirect();
      if (window.location.pathname === "/") {
        showHomeFocusMessage();
      } else {
        removeHomeFocusMessage();
      }
    } else {
      disableFocusMode();
      removeHomeFocusMessage();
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
