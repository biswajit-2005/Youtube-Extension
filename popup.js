const toggle = document.getElementById("toggle");
const bookmarkList = document.getElementById("bookmarkList");

// ----------------------------
// Load Toggle State
// ----------------------------

chrome.storage.local.get(["isFocusMode"], (result) => {
  toggle.checked = result.isFocusMode || false;
});

toggle.addEventListener("change", () => {
  chrome.storage.local.set({ isFocusMode: toggle.checked });
});

// ----------------------------
// Load Bookmarks
// ----------------------------

chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
  const url = new URL(tabs[0].url);
  const videoId = url.searchParams.get("v");

  if (!videoId) {
    bookmarkList.innerText = "Open a YouTube video to see bookmarks.";
    return;
  }

  chrome.storage.local.get(["bookmarks"], (result) => {
    const bookmarks = result.bookmarks || {};
    const times = bookmarks[videoId] || [];

    if (times.length === 0) {
      bookmarkList.innerText = "No bookmarks yet.";
      return;
    }

    times.forEach((time) => {
      const btn = document.createElement("button");
      btn.className = "bookmark-btn";
      btn.innerText = formatTime(time);

      btn.addEventListener("click", () => {
        chrome.tabs.sendMessage(tabs[0].id, {
          action: "jumpTo",
          time: time,
        });
      });

      bookmarkList.appendChild(btn);
    });
  });
});

// ----------------------------
// Time Formatter
// ----------------------------

function formatTime(time) {
  const minutes = Math.floor(time / 60);
  const seconds = Math.floor(time % 60);
  return `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;
}
