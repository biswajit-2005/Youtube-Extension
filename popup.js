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

  loadBookmarks(videoId, tabs[0].id);
});

// ----------------------------
// Load & Render
// ----------------------------
function loadBookmarks(videoId, tabId) {
  bookmarkList.innerHTML = "";

  chrome.storage.local.get(["bookmarks"], (result) => {
    const bookmarks = result.bookmarks || {};
    const times = bookmarks[videoId] || [];

    if (times.length === 0) {
      bookmarkList.innerText = "No bookmarks yet.";
      return;
    }

    times.forEach((time, index) => {
      const row = document.createElement("div");
      row.className = "bookmark-row";

      // Timestamp Button
      const timeBtn = document.createElement("button");
      timeBtn.className = "bookmark-time";
      timeBtn.innerText = formatTime(time);

      timeBtn.addEventListener("click", () => {
        chrome.tabs.sendMessage(tabId, {
          action: "jumpTo",
          time: time,
        });
      });

      // Delete Button
      const deleteBtn = document.createElement("button");
      deleteBtn.className = "delete-btn";
      deleteBtn.innerText = "X";

      deleteBtn.addEventListener("click", () => {
        deleteBookmark(videoId, index, tabId);
      });

      row.appendChild(timeBtn);
      row.appendChild(deleteBtn);

      bookmarkList.appendChild(row);
    });
  });
}

// ----------------------------
// Delete Bookmark
// ----------------------------
function deleteBookmark(videoId, index, tabId) {
  chrome.storage.local.get(["bookmarks"], (result) => {
    const bookmarks = result.bookmarks || {};

    if (!bookmarks[videoId]) return;

    bookmarks[videoId].splice(index, 1);

    chrome.storage.local.set({ bookmarks }, () => {
      loadBookmarks(videoId, tabId); // Refresh UI
    });
  });
}

// ----------------------------
// Time Formatter
// ----------------------------
function formatTime(time) {
  const minutes = Math.floor(time / 60);
  const seconds = Math.floor(time % 60);
  return `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;
}
