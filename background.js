chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.set({
    studyMode: false,
    studyTime: 0,
  });
});

let pomodoroInterval = null;
let pomodoroTimeLeft = 1500; // 25 minutes
let pomodoroActive = false;

// We use chrome.alarms for robust background execution
chrome.alarms.create("studyTimeAlarm", { periodInMinutes: 1 });

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === "studyTimeAlarm") {
    // Check if study mode is enabled
    chrome.storage.local.get(["studyMode", "studyTime"], (result) => {
      if (result.studyMode) {
        let time = result.studyTime || 0;
        chrome.storage.local.set({ studyTime: time + 1 });
      }
    });
  }
});

// Pomodoro Timer Management
function startPomodoro() {
  if (pomodoroActive) return;
  pomodoroActive = true;
  chrome.alarms.create("pomodoroTick", { periodInMinutes: 1 / 60 }); // Ticks every second
}

function resetPomodoro() {
  pomodoroActive = false;
  pomodoroTimeLeft = 1500;
  chrome.alarms.clear("pomodoroTick");
}

function handlePomodoroTick() {
  if (!pomodoroActive) return;
  pomodoroTimeLeft--;

  if (pomodoroTimeLeft <= 0) {
    resetPomodoro();
    // Notify the user it's break time
    chrome.notifications.create({
      type: "basic",
      iconUrl: "icons/icon128.png", // Assuming icon exists, modify if needed
      title: "Pomodoro Complete",
      message: "Break Time! You've studied for 25 minutes."
    });
  }
}

chrome.alarms.onAlarm.addListener((alarm) => {
  if (alarm.name === "pomodoroTick") {
    handlePomodoroTick();
  }
});

// Listener for popup messages
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "start_pomodoro") {
    startPomodoro();
    sendResponse({ status: "started" });
  } else if (request.action === "reset_pomodoro") {
    resetPomodoro();
    sendResponse({ status: "reset" });
  } else if (request.action === "get_pomodoro_status") {
    sendResponse({
      timeLeft: pomodoroTimeLeft,
      isActive: pomodoroActive
    });
  }
  return true; // Keep message channel open for async response
});
