// =================================================================
// ===== CORE UI ELEMENTS & STATE VARIABLES
// =================================================================

// Core App Elements
const body = document.querySelector("body");
const screenEl = document.getElementById("screen");
const iconsContainer = document.getElementById("icons");

// Reusable Window Elements
const windowContainer = document.getElementById("window-container");
const windowTitle = document.getElementById("window-title");
const windowContent = document.getElementById("window-content");
const titlebar = document.getElementById("window");

// Window Action Buttons
const closeBtn = document.getElementById("close");
const miniBtn = document.getElementById("mini");
const maxBtn = document.getElementById("max");

// Desktop Icons
const thisPcIcon = document.getElementById("1");
const braveIcon = document.getElementById("3");

// Taskbar Icons
const taskbarIcons = {
  thisPC: document.getElementById("thispc"),
  brave: document.getElementById("brave"),
};

// Global State for Window Management
let currentOpenApp = null;
let isMaximized = false;
let prevState = {};
let dragging = null;
let activeResize = null;
const MIN_W = 250;
const MIN_H = 150;

// =================================================================
// ===== REUSABLE WINDOW MANAGEMENT SYSTEM
// =================================================================

// Define the properties for each "application"
const appData = {
  thisPC: {
    title: "This PC",
    html: `
      <div style="padding: 20px; color: white; font-family: sans-serif;">
        <h3>Drives & Devices</h3>
        <p>💿 Local Disk (C:)</p>
        <p>📀 Data (D:)</p>
      </div>
    `,
    taskbarIcon: taskbarIcons.thisPC,
    contentClass: "this-pc",
  },
  brave: {
    title: "Brave Browser",
    html: '<div class="gcse-search" data-linktarget="_self"></div>',
    taskbarIcon: taskbarIcons.brave,
    contentClass: "brave",
  },
};

/**
 * Opens or switches to a window for a specific application.
 * @param {string} appName - The key for the app in the appData object ('thisPC' or 'brave').
 */
function openWindow(appName) {
  if (!appData[appName]) return;

  if (currentOpenApp && appData[currentOpenApp]) {
    appData[currentOpenApp].taskbarIcon.style.display = "none";
  }

  currentOpenApp = appName;
  const app = appData[appName];

  windowTitle.textContent = app.title;
  windowContent.innerHTML = app.html;
  windowContent.className = app.contentClass || "";

  windowContainer.style.display = "block";
  app.taskbarIcon.style.display = "block";
  app.taskbarIcon.style.borderBottom = "none";

  // Important: remove CSS transform and lock position in pixels
  requestAnimationFrame(() => {
    ensurePixelPosition(); // removes translate(-50%, -50%)

    if (appName === "brave" && window.google?.search?.cse?.element) {
      // render CSE after the window is in its final place
      google.search.cse.element.go();
    }
  });
}

/**
 * Closes the currently active window.
 */
function closeWindow() {
  if (!currentOpenApp) return;
  windowContainer.style.display = "none";
  appData[currentOpenApp].taskbarIcon.style.display = "none";
  currentOpenApp = null;
}

/**
 * Minimizes the currently active window.
 */
function minimizeWindow() {
  if (!currentOpenApp) return;
  windowContainer.style.display = "none";
  appData[currentOpenApp].taskbarIcon.style.borderBottom = "3px solid gray";
}

/**
 * Restores a minimized window from the taskbar.
 * @param {string} appName - The app to restore.
 */
function restoreWindow(appName) {
  if (currentOpenApp !== appName) {
    openWindow(appName);
  } else if (windowContainer.style.display === "none") {
    windowContainer.style.display = "block";
    appData[appName].taskbarIcon.style.borderBottom = "none";
    requestAnimationFrame(ensurePixelPosition);
  }
}

function ensurePixelPosition() {
  const cs = getComputedStyle(windowContainer);
  if (cs.transform !== "none") {
    const rect = windowContainer.getBoundingClientRect();
    const parentRect = screenEl.getBoundingClientRect();
    windowContainer.style.transform = "none";
    windowContainer.style.left = `${rect.left - parentRect.left}px`;
    windowContainer.style.top = `${rect.top - parentRect.top}px`;
    windowContainer.style.width = `${rect.width}px`;
    windowContainer.style.height = `${rect.height}px`;
  }
}

// Attach event listeners for opening, closing, and restoring
thisPcIcon.addEventListener("dblclick", () => openWindow("thisPC"));
braveIcon.addEventListener("dblclick", () => openWindow("brave"));

closeBtn.addEventListener("click", closeWindow);
miniBtn.addEventListener("click", minimizeWindow);

taskbarIcons.thisPC.addEventListener("click", () => restoreWindow("thisPC"));
taskbarIcons.brave.addEventListener("click", () => restoreWindow("brave"));

// =================================================================
// ===== WINDOW DRAG, RESIZE & MAXIMIZE LOGIC
// =================================================================

// Helper to convert % positioning to px for smooth interaction
function ensurePixelPosition() {
  if (
    !windowContainer.style.transform ||
    windowContainer.style.transform !== "none"
  ) {
    const rect = windowContainer.getBoundingClientRect();
    const parentRect = screenEl.getBoundingClientRect();
    windowContainer.style.transform = "none";
    windowContainer.style.left = `${rect.left - parentRect.left}px`;
    windowContainer.style.top = `${rect.top - parentRect.top}px`;
    windowContainer.style.width = `${rect.width}px`;
    windowContainer.style.height = `${rect.height}px`;
  }
}

// Maximize Button
maxBtn.addEventListener("click", () => {
  if (!isMaximized) {
    ensurePixelPosition();
    prevState = {
      top: windowContainer.style.top,
      left: windowContainer.style.left,
      width: windowContainer.style.width,
      height: windowContainer.style.height,
    };
    windowContainer.style.top = "0";
    windowContainer.style.left = "0";
    windowContainer.style.width = "100%";
    windowContainer.style.height = "calc(100% - 33px)";
    isMaximized = true;
  } else {
    windowContainer.style.top = prevState.top;
    windowContainer.style.left = prevState.left;
    windowContainer.style.width = prevState.width;
    windowContainer.style.height = prevState.height;
    isMaximized = false;
  }
});

// Dragging Logic
titlebar.addEventListener("pointerdown", (e) => {
  if (e.pointerType === "mouse" && e.button !== 0) return;
  if (e.target.closest("#mmc-image") || isMaximized) return;

  e.preventDefault();
  ensurePixelPosition();

  const rect = windowContainer.getBoundingClientRect();
  const parentRect = screenEl.getBoundingClientRect();
  dragging = {
    pointerId: e.pointerId,
    startX: e.clientX,
    startY: e.clientY,
    startLeft: rect.left - parentRect.left,
    startTop: rect.top - parentRect.top,
  };
  titlebar.setPointerCapture?.(e.pointerId);
});

// Resizing Logic
windowContainer.addEventListener("pointerdown", (e) => {
  const handle = e.target.closest(".handle");
  if (!handle) return;
  e.preventDefault();
  ensurePixelPosition();

  const rect = windowContainer.getBoundingClientRect();
  const parentRect = screenEl.getBoundingClientRect();
  activeResize = {
    dir: handle.dataset.dir,
    pointerId: e.pointerId,
    startX: e.clientX,
    startY: e.clientY,
    left: rect.left - parentRect.left,
    top: rect.top - parentRect.top,
    width: rect.width,
    height: rect.height,
    parentW: parentRect.width,
    parentH: parentRect.height,
  };
  handle.setPointerCapture?.(e.pointerId);
});

// Universal Pointer Move Handler
window.addEventListener("pointermove", (e) => {
  if (dragging?.pointerId === e.pointerId) {
    const dx = e.clientX - dragging.startX;
    const dy = e.clientY - dragging.startY;
    windowContainer.style.left = `${dragging.startLeft + dx}px`;
    windowContainer.style.top = `${dragging.startTop + dy}px`;
  } else if (activeResize?.pointerId === e.pointerId) {
    const dx = e.clientX - activeResize.startX;
    const dy = e.clientY - activeResize.startY;
    let { left, top, width, height } = activeResize;
    const d = activeResize.dir;

    if (d.includes("e")) width = Math.max(MIN_W, activeResize.width + dx);
    if (d.includes("s")) height = Math.max(MIN_H, activeResize.height + dy);
    if (d.includes("w")) {
      const newLeft = activeResize.left + dx;
      width = activeResize.width - dx;
      if (width >= MIN_W) left = newLeft;
    }
    if (d.includes("n")) {
      const newTop = activeResize.top + dy;
      height = activeResize.height - dy;
      if (height >= MIN_H) top = newTop;
    }

    windowContainer.style.left = `${left}px`;
    windowContainer.style.top = `${top}px`;
    windowContainer.style.width = `${width}px`;
    windowContainer.style.height = `${height}px`;
  }
});

// Universal Pointer Up/Cancel Handler
function endInteractions(e) {
  if (dragging?.pointerId === e.pointerId) dragging = null;
  if (activeResize?.pointerId === e.pointerId) activeResize = null;
}
window.addEventListener("pointerup", endInteractions);
window.addEventListener("pointercancel", endInteractions);

// =================================================================
// ===== DESKTOP FEATURES (WALLPAPER, ICONS, CONTEXT MENUS)
// =================================================================

// --- Wallpaper Changer ---
(function initWallpapers() {
  const imagePaths = [
    "window 11 light.jpg",
    "sarah-dorweiler-x2Tmfd1-SgA-unsplash.jpg",
    "sean-oulashin-KMn4VEeEPR8-unsplash.jpg",
    "ian-dooley-DuBNA1QMpPA-unsplash.jpg",
    "urban-vintage-78A265wPiO4-unsplash.jpg",
  ];
  let currentIndex = parseInt(localStorage.getItem("backgroundIndex") || "0");
  body.style.backgroundImage = `url("${imagePaths[currentIndex]}")`;
  body.style.opacity = 1;
  document.getElementById("ChangeWallpaper").addEventListener("click", () => {
    currentIndex = (currentIndex + 1) % imagePaths.length;
    body.style.backgroundImage = `url("${imagePaths[currentIndex]}")`;
    localStorage.setItem("backgroundIndex", currentIndex);
    hideAllCtxMenus();
  });
})();

// --- Right-Click Context Menus ---
const ctxMenu = document.getElementById("RightMenu");
const folderMenu = document.getElementById("FolderMenu");
const fileMenu = document.getElementById("FileMenu");
let targetFolder = null;
let targetFile = null;

function hideAllCtxMenus() {
  document
    .querySelectorAll(".ClickMenu")
    .forEach((menu) => menu.classList.remove("show"));
}

function showCtxMenu(menu, e) {
  hideAllCtxMenus();
  e.preventDefault();
  e.stopPropagation();
  menu.style.left = `${Math.min(
    e.clientX,
    window.innerWidth - menu.offsetWidth - 4
  )}px`;
  menu.style.top = `${Math.min(
    e.clientY,
    window.innerHeight - menu.offsetHeight - 4
  )}px`;
  menu.classList.add("show");
}

screenEl.addEventListener("contextmenu", (e) => {
  if (!e.target.closest("#icons .image-div") && !e.target.closest("#menu")) {
    showCtxMenu(ctxMenu, e);
  }
});

iconsContainer.addEventListener("contextmenu", (e) => {
  const folderEl = e.target.closest(".user-folder");
  const fileEl = e.target.closest(".user-file");
  if (folderEl) {
    targetFolder = folderEl;
    showCtxMenu(folderMenu, e);
  } else if (fileEl) {
    targetFile = fileEl;
    showCtxMenu(fileMenu, e);
  }
});

document.addEventListener("pointerdown", (e) => {
  if (!e.target.closest(".ClickMenu")) hideAllCtxMenus();
});

document
  .getElementById("Refresh")
  .addEventListener("click", () => window.location.reload());

// --- File & Folder Creation/Deletion ---
let folderNames = JSON.parse(localStorage.getItem("folderNames") || "[]");
let fileNames = JSON.parse(localStorage.getItem("fileNames") || "[]");

function createDesktopItem(type, name, focus = false) {
  const div = document.createElement("div");
  div.className = `image-div user-${type}`;

  const img = document.createElement("img");
  img.src = type === "folder" ? "open-folder.png" : "word.png";
  img.alt = type;

  const label = document.createElement("p");
  label.className = `${type}-name`;
  label.contentEditable = "true";
  label.spellcheck = false;
  label.textContent = name;

  label.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      label.blur();
    }
  });
  label.addEventListener("blur", syncDesktopItems);

  div.append(img, label);
  iconsContainer.appendChild(div);

  if (focus) {
    setTimeout(() => {
      label.focus();
      const sel = window.getSelection();
      const range = document.createRange();
      range.selectNodeContents(label);
      sel.removeAllRanges();
      sel.addRange(range);
    }, 0);
  }
}

function syncDesktopItems() {
  folderNames = [
    ...iconsContainer.querySelectorAll(".user-folder .folder-name"),
  ].map((p) => p.textContent.trim() || "New Folder");
  fileNames = [...iconsContainer.querySelectorAll(".user-file .file-name")].map(
    (p) => p.textContent.trim() || "New File"
  );
  localStorage.setItem("folderNames", JSON.stringify(folderNames));
  localStorage.setItem("fileNames", JSON.stringify(fileNames));
}

document.getElementById("Createfolder").addEventListener("click", () => {
  createDesktopItem("folder", "New Folder", true);
  syncDesktopItems();
  hideAllCtxMenus();
});

document.getElementById("CreateFile").addEventListener("click", () => {
  createDesktopItem("file", "New File", true);
  syncDesktopItems();
  hideAllCtxMenus();
});

document.getElementById("FolderDelete").addEventListener("click", () => {
  if (targetFolder) {
    targetFolder.remove();
    syncDesktopItems();
    hideAllCtxMenus();
    document.getElementById("2").src = "icons8-recycle-bin-50.png";
  }
});

document.getElementById("FileDelete").addEventListener("click", () => {
  if (targetFile) {
    targetFile.remove();
    syncDesktopItems();
    hideAllCtxMenus();
    document.getElementById("2").src = "icons8-recycle-bin-50.png";
  }
});

// Rebuild user-created items on load
folderNames.forEach((name) => createDesktopItem("folder", name));
fileNames.forEach((name) => createDesktopItem("file", name));

// =================================================================
// ===== WIDGETS, CLOCK & DATE
// =================================================================

// --- Widget Panel ---
(function initWidgetPanel() {
  const upBtn = document.getElementById("up");
  const widget = document.getElementById("widget");
  const toggles = document.querySelectorAll("#middle img");
  const brightnessSlider = document.getElementById("brightness");
  const brightnessOverlay = document.getElementById("brightnessOverlay");

  upBtn.addEventListener("click", () => widget.classList.toggle("show"));

  toggles.forEach((img, index) => {
    const key = `toggle-${index}`;
    if (localStorage.getItem(key) === "true") img.classList.add("active");
    img.addEventListener("click", () => {
      img.classList.toggle("active");
      localStorage.setItem(key, img.classList.contains("active"));
    });
  });

  const savedBrightness = localStorage.getItem("brightness") || "100";
  brightnessSlider.value = savedBrightness;
  brightnessOverlay.style.opacity = 1 - savedBrightness / 100;

  brightnessSlider.addEventListener("input", (e) => {
    const value = e.target.value;
    brightnessOverlay.style.opacity = 1 - value / 100;
    localStorage.setItem("brightness", value);
  });
})();

// --- Clock and Date ---
(function initClock() {
  const hrs = document.getElementById("hrs");
  const min = document.getElementById("min");
  const sec = document.getElementById("sec");
  const dateEl = document.getElementById("date");
  const dateOptions = {
    weekday: "long",
    year: "numeric",
    month: "short",
    day: "numeric",
  };

  function updateTime() {
    const now = new Date();
    hrs.textContent = String(now.getHours()).padStart(2, "0");
    min.textContent = String(now.getMinutes()).padStart(2, "0");
    sec.textContent = String(now.getSeconds()).padStart(2, "0");
    dateEl.textContent = now.toLocaleDateString("en-IN", dateOptions);
  }

  updateTime();
  setInterval(updateTime, 1000);
})();
