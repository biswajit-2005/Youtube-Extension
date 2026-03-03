const toggleBtn = document.getElementById("toggleBtn");
const timerDisplay = document.getElementById("timer");
const totalTimeDisplay = document.getElementById("totalTime");

let timer;
let timeLeft = 1500; // 25 minutes

// Load study mode state
chrome.storage.local.get(["studyMode"], (result) => {
  const isOn = result.studyMode || false;
  toggleBtn.textContent = isOn ? "Turn OFF" : "Turn ON";
});

// Toggle button
toggleBtn.addEventListener("click", () => {
  chrome.storage.local.get(["studyMode"], (result) => {
    const newState = !result.studyMode;
    chrome.storage.local.set({ studyMode: newState }, () => {
      toggleBtn.textContent = newState ? "Turn OFF" : "Turn ON";
    });
  });
});

// Pomodoro Start
document.getElementById("startTimer").addEventListener("click", () => {
  chrome.runtime.sendMessage({ action: "start_pomodoro" });
});

// Reset
document.getElementById("resetTimer").addEventListener("click", () => {
  chrome.runtime.sendMessage({ action: "reset_pomodoro" });
  timerDisplay.textContent = "25:00";
});

function fetchTimerState() {
  chrome.runtime.sendMessage({ action: "get_pomodoro_status" }, (response) => {
    if (response) {
      const minutes = Math.floor(response.timeLeft / 60);
      const seconds = response.timeLeft % 60;
      timerDisplay.textContent = `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;
    }
  });
}

// Optional setInterval just to update the popup visual while open without leaking
setInterval(fetchTimerState, 1000);

// Show total study time
chrome.storage.local.get(["studyTime"], (result) => {
  totalTimeDisplay.textContent = (result.studyTime || 0) + " min";
});
