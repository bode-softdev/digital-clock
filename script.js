const clockElement = document.getElementById("clock");
const dateElement = document.getElementById("date");

const timeFormatter = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
  hourCycle: "h23"
});

const dateFormatter = new Intl.DateTimeFormat("id-ID", {
  weekday: "long",
  month: "long",
  day: "2-digit",
  year: "numeric"
});

// Chrome keeps outerWidth in default pixels while innerWidth follows zoom.
// Their ratio gives a usable zoom factor, so CSS can divide cqw font sizes
// by --zoom and keep text proportional above 100% (also after reload).
const rootElement = document.documentElement;

function syncZoom() {
  const zoom = window.innerWidth > 0 ? window.outerWidth / window.innerWidth : 1;
  rootElement.style.setProperty("--zoom", Math.max(0.5, zoom).toFixed(3));
}

function updateClock() {
  const now = new Date();
  const parts = timeFormatter.formatToParts(now);
  const getPart = (type) => parts.find((part) => part.type === type)?.value ?? "";

  clockElement.textContent = `${getPart("hour")}:${getPart("minute")}:${getPart("second")}`;
  dateElement.textContent = dateFormatter.format(now);
}

const contextMenu = document.getElementById("context-menu");
const refreshItem = document.getElementById("refresh-item");

function hideContextMenu() {
  contextMenu.hidden = true;
}

document.addEventListener("contextmenu", (event) => {
  event.preventDefault();
  contextMenu.hidden = false;

  const padding = 8;
  const { width, height } = contextMenu.getBoundingClientRect();
  const left = Math.min(event.clientX, window.innerWidth - width - padding);
  const top = Math.min(event.clientY, window.innerHeight - height - padding);

  contextMenu.style.left = `${Math.max(padding, left)}px`;
  contextMenu.style.top = `${Math.max(padding, top)}px`;
  refreshItem.focus();
});

document.addEventListener("pointerdown", (event) => {
  if (!contextMenu.contains(event.target)) hideContextMenu();
});

refreshItem.addEventListener("click", () => location.reload());

// Block text selection, copy, drag and common DevTools shortcuts.
document.addEventListener("selectstart", (event) => event.preventDefault());
document.addEventListener("copy", (event) => event.preventDefault());
document.addEventListener("cut", (event) => event.preventDefault());
document.addEventListener("dragstart", (event) => event.preventDefault());

document.addEventListener("keydown", (event) => {
  const key = event.key.toLowerCase();
  const ctrl = event.ctrlKey || event.metaKey;

  if (event.key === "Escape") hideContextMenu();

  if (
    event.key === "F12" ||
    (ctrl && event.shiftKey && ["i", "j", "c"].includes(key)) ||
    (ctrl && key === "u")
  ) {
    event.preventDefault();
    event.stopPropagation();
  }
});

// Best-effort DevTools detection. Normalize by devicePixelRatio so browser
// zoom (Ctrl + / Ctrl -) and OS display scaling do not trigger a false positive.
let devtoolsDetected = false;
function checkDevtools() {
  const threshold = 160;
  const scale = window.devicePixelRatio || 1;
  const widthDiff = window.outerWidth / scale - window.innerWidth;
  const heightDiff = window.outerHeight / scale - window.innerHeight;
  const opened = widthDiff > threshold || heightDiff > threshold;

  if (opened && !devtoolsDetected) {
    devtoolsDetected = true;
    document.body.innerHTML = '<p class="blocked">DevTools terdeteksi. Akses dibatasi.</p>';
  }
}

// Render immediately, then refresh once per second.
updateClock();
syncZoom();
setInterval(updateClock, 1000);
setInterval(syncZoom, 500);
setInterval(checkDevtools, 1000);
