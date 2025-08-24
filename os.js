// =================================================================
// ===== CORE UI ELEMENTS
// =================================================================

const body = document.querySelector("body");
const screenEl = document.getElementById("screen");
const iconsContainer = document.getElementById("icons");

// Desktop Icons
const thisPcIcon = document.getElementById("1");
const braveIcon = document.getElementById("3");
const defaultFolderIcon = document.getElementById("4"); // built-in Folder
const defaultFileIcon = document.getElementById("5");   // built-in File
const VisualStudio = document.getElementById("6");

// Taskbar Icons
const taskbarIcons = {
  thisPC: document.getElementById("thispc"),
  brave: document.getElementById("brave"),
  folder: document.getElementById("folder"),
  file: document.getElementById("file"),
  vscode: document.getElementById("vscode"),
};

// =================================================================
// ===== DESKTOP FEATURES (WALLPAPER, CONTEXT MENUS, CLOCK, WIDGET)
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
const view = document.getElementById("view");
const Sortby = document.getElementById("Sortby");
const ctxMenu = document.getElementById("RightMenu");
const folderMenu = document.getElementById("FolderMenu");
const fileMenu = document.getElementById("FileMenu");
let targetFolder = null;
let targetFile = null;

function hideAllCtxMenus() {
  document.querySelectorAll(".ClickMenu").forEach((menu) => menu.classList.remove("show"));
}
function showCtxMenu(menu, e) {
  hideAllCtxMenus();
  e.preventDefault();
  e.stopPropagation();
  menu.style.left = `${Math.min(e.clientX, window.innerWidth - menu.offsetWidth - 4)}px`;
  menu.style.top = `${Math.min(e.clientY, window.innerHeight - menu.offsetHeight - 4)}px`;
  menu.classList.add("show");
}
const screenContextGuard = (e) => !e.target.closest("#icons .image-div") && !e.target.closest("#menu");

screenEl.addEventListener("contextmenu", (e) => { if (screenContextGuard(e)) showCtxMenu(ctxMenu, e); });

iconsContainer.addEventListener("contextmenu", (e) => {
  const folderEl = e.target.closest(".user-folder");
  const fileEl = e.target.closest(".user-file");
  if (folderEl) { targetFolder = folderEl; showCtxMenu(folderMenu, e); }
  else if (fileEl) { targetFile = fileEl; showCtxMenu(fileMenu, e); }
});

document.addEventListener("pointerdown", (e) => { if (!e.target.closest(".ClickMenu")) hideAllCtxMenus(); });

view.addEventListener("click", () => hideAllCtxMenus());
Sortby.addEventListener("click", () => hideAllCtxMenus());
document.getElementById("Refresh").addEventListener("click", () => location.reload());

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
  const dateOptions = { weekday: "long", year: "numeric", month: "short", day: "numeric" };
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

// =================================================================
// ===== DESKTOP FILES (GLOBAL NOTEPADS)
// =================================================================

const FILES_KEY = "os.files"; // [{id,name}]
const DEFAULT_FILE_ID = "default-file";
function genId() { return "f_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); }
function contentKey(id) { return "os.fileContent." + id; }
function getFiles() { try { return JSON.parse(localStorage.getItem(FILES_KEY) || "[]"); } catch { return []; } }
function setFiles(arr) { localStorage.setItem(FILES_KEY, JSON.stringify(arr)); }
function getFileName(id) {
  if (id === DEFAULT_FILE_ID) return "File";
  const list = getFiles(); const f = list.find((x) => x.id === id);
  return f ? f.name : "Untitled";
}
function saveFileContent(id, text) { localStorage.setItem(contentKey(id), text); }
function loadFileContent(id) { return localStorage.getItem(contentKey(id)) || ""; }

function createFileIcon({ id, name }, focus = false) {
  const div = document.createElement("div");
  div.className = "image-div user-file";
  div.dataset.fileId = id;
  const img = document.createElement("img");
  img.src = "word.png"; img.alt = "file";
  const label = document.createElement("p");
  label.className = "file-name";
  label.contentEditable = "true";
  label.spellcheck = false;
  label.textContent = name;

  label.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); label.blur(); } });
  label.addEventListener("blur", () => {
    const newName = (label.textContent || "").trim() || "New File";
    const list = getFiles();
    const idx = list.findIndex((x) => x.id === id);
    if (idx >= 0) { list[idx].name = newName; setFiles(list); }
    const inst = fileWindows.get(id);
    if (inst) inst.setTitle(newName + " - Notepad");
  });

  div.addEventListener("dblclick", (e) => { e.preventDefault(); e.stopPropagation(); openFileWindow(id); });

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
  return div;
}

function createNewFile() {
  const id = genId();
  const name = "New File";
  const list = getFiles();
  list.push({ id, name });
  setFiles(list);
  createFileIcon({ id, name }, true);
}

function deleteUserFile(fileEl) {
  const id = fileEl?.dataset?.fileId;
  if (!id) return;
  fileEl.remove();
  const inst = fileWindows.get(id);
  if (inst) { inst.close(); fileWindows.delete(id); }
  const list = getFiles().filter((x) => x.id !== id);
  setFiles(list);
  localStorage.removeItem(contentKey(id));
  document.getElementById("2").src = "icons8-recycle-bin-50.png";
  refreshTaskbarFileState();
}

function buildFilesFromStorage() { getFiles().forEach((f) => createFileIcon(f)); }

// =================================================================
// ===== FOLDERS (PER-FOLDER STORAGE + WINDOWS)
// =================================================================

const FOLDERS_KEY = "os.folders"; // [{id,name}]
const DEFAULT_FOLDER_ID = "default-folder";
function folderFilesKey(folderId) { return `os.folderFiles.${folderId}`; } // [{id,name}]
function folderFileContentKey(folderId, fileId) { return `os.folderFileContent.${folderId}.${fileId}`; }

function getFolders() { try { return JSON.parse(localStorage.getItem(FOLDERS_KEY) || "[]"); } catch { return []; } }
function setFolders(arr) { localStorage.setItem(FOLDERS_KEY, JSON.stringify(arr)); }
function getFolderName(folderId) {
  if (folderId === DEFAULT_FOLDER_ID) return "Folder";
  const f = getFolders().find((x) => x.id === folderId);
  return f ? f.name : "Folder";
}
function getFolderFiles(folderId) { try { return JSON.parse(localStorage.getItem(folderFilesKey(folderId)) || "[]"); } catch { return []; } }
function setFolderFiles(folderId, arr) { localStorage.setItem(folderFilesKey(folderId), JSON.stringify(arr)); }
function saveFolderFileContent(folderId, fileId, text) { localStorage.setItem(folderFileContentKey(folderId, fileId), text); }
function loadFolderFileContent(folderId, fileId) { return localStorage.getItem(folderFileContentKey(folderId, fileId)) || ""; }
function deleteFolderFileContent(folderId, fileId) { localStorage.removeItem(folderFileContentKey(folderId, fileId)); }

// Optional migration from old folderNames store (kept simple)
(function migrateOldFolders() {
  if (localStorage.getItem(FOLDERS_KEY)) return;
  const old = JSON.parse(localStorage.getItem("folderNames") || "[]");
  if (!old.length) return;
  const converted = old.map((name) => ({ id: "fld_" + Math.random().toString(36).slice(2, 8), name }));
  setFolders(converted);
})();

function createFolderIcon({ id, name }, focus = false) {
  const div = document.createElement("div");
  div.className = "image-div user-folder";
  div.dataset.folderId = id;

  const img = document.createElement("img");
  img.src = "open-folder.png"; img.alt = "folder";

  const label = document.createElement("p");
  label.className = "folder-name";
  label.contentEditable = "true";
  label.spellcheck = false;
  label.textContent = name;

  label.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); label.blur(); } });
  label.addEventListener("blur", () => {
    const newName = (label.textContent || "").trim() || "New Folder";
    const list = getFolders();
    const idx = list.findIndex((x) => x.id === id);
    if (idx >= 0) { list[idx].name = newName; setFolders(list); }
    const inst = folderWindows.get(id);
    if (inst) inst.setTitle("Folder - " + newName);
  });

  div.addEventListener("dblclick", (e) => { e.preventDefault(); e.stopPropagation(); openFolderWindow(id); });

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
  return div;
}

function createNewFolder() {
  const id = "fld_" + Math.random().toString(36).slice(2, 8);
  const name = "New Folder";
  const list = getFolders();
  list.push({ id, name });
  setFolders(list);
  createFolderIcon({ id, name }, true);
}

function deleteUserFolder(folderEl) {
  const id = folderEl?.dataset?.folderId;
  if (!id) return;
  folderEl.remove();
  const inst = folderWindows.get(id);
  if (inst) { inst.close(); folderWindows.delete(id); }
  const files = getFolderFiles(id);
  files.forEach((f) => deleteFolderFileContent(id, f.id));
  localStorage.removeItem(folderFilesKey(id));
  setFolders(getFolders().filter((f) => f.id !== id));
  document.getElementById("2").src = "icons8-recycle-bin-50.png";
  refreshTaskbarFolderState();
}

function buildFoldersFromStorage() { getFolders().forEach((f) => createFolderIcon(f)); }

// Context menu actions
document.getElementById("Createfolder").addEventListener("click", () => { createNewFolder(); hideAllCtxMenus(); });
document.getElementById("FolderDelete").addEventListener("click", () => { if (targetFolder) { deleteUserFolder(targetFolder); hideAllCtxMenus(); } });

// =================================================================
/* ===== INDEPENDENT WINDOWS (CORE CLASS) */
// =================================================================
(() => {
  const MIN_W = 250;
  const MIN_H = 150;
  let topZ = 100;

  class IndependentWindow {
    constructor({
      id,
      title,
      html = "",
      taskbarIcon,
      cssClass,
      initialSize,
      onFirstOpen,
      onOpen,
      onFocus,
      onStateChange,
      bindTaskbar = true, // NEW: prevent auto-binding for grouped icons (File/Folder)
    }) {
      this.id = id;
      this.titleText = title;
      this.html = html;
      this.taskbarIcon = taskbarIcon;
      this.cssClass = cssClass || "";
      this.initialSize = initialSize || { wPct: 0.5, hPct: 0.5 };
      this.onFirstOpen = onFirstOpen;
      this.onOpen = onOpen;
      this.onFocus = onFocus;
      this.onStateChange = onStateChange;
      this.bindTaskbar = bindTaskbar;
      this.isOpen = false;
      this.isMaximized = false;
      this._everOpened = false;
      this._build();
      this._initInteractions();
    }

    _build() {
      const el = document.createElement("div");
      el.className = `app-window ${this.cssClass}`;
      el.id = this.id;
      el.innerHTML = `
        <div class="titlebar">
          <span class="title">${this.titleText}</span>
          <div class="mmc">
            <img class="btn mini" src="window-minimize.png" alt="Minimize" />
            <img class="btn max" src="maximize.png" alt="Maximize" />
            <img class="btn close" src="close.png" alt="Close" />
          </div>
        </div>
        <div class="content"></div>
        <div class="resize-handle n" data-dir="n"></div>
        <div class="resize-handle ne" data-dir="ne"></div>
        <div class="resize-handle e" data-dir="e"></div>
        <div class="resize-handle se" data-dir="se"></div>
        <div class="resize-handle s" data-dir="s"></div>
        <div class="resize-handle sw" data-dir="sw"></div>
        <div class="resize-handle w" data-dir="w"></div>
        <div class="resize-handle nw" data-dir="nw"></div>
      `;
      screenEl.appendChild(el);

      this.el = el;
      this.titlebar = el.querySelector(".titlebar");
      this.titleEl = el.querySelector(".title");
      this.content = el.querySelector(".content");
      this.btnMin = el.querySelector(".btn.mini");
      this.btnMax = el.querySelector(".btn.max");
      this.btnClose = el.querySelector(".btn.close");

      // Taskbar toggle (only for singleton apps; for grouped File/Folder we disable this)
      if (this.bindTaskbar && this.taskbarIcon) {
        this.taskbarIcon.addEventListener("click", () => {
          if (!this.isOpen) this.open();
          else if (this.el.style.display === "none") this.restore();
          else this.minimize();
        });
      }

      this.el.addEventListener("pointerdown", () => this.bringToFront());
    }

    setTitle(text) { this.titleText = text; if (this.titleEl) this.titleEl.textContent = text; }

    _setInitialRect() {
      const parent = screenEl.getBoundingClientRect();
      const width = Math.max(MIN_W, Math.floor(parent.width * (this.initialSize.wPct ?? 0.5)));
      const height = Math.max(MIN_H, Math.floor(parent.height * (this.initialSize.hPct ?? 0.5)));
      const left = Math.floor((parent.width - width) / 2);
      const top = Math.floor((parent.height - height) / 2.5);
      Object.assign(this.el.style, { width: `${width}px`, height: `${height}px`, left: `${left}px`, top: `${top}px` });
    }

    _initInteractions() {
      this.btnClose.addEventListener("click", () => { this.close(); this.onStateChange?.(this); });
      this.btnMin.addEventListener("click", () => { this.minimize(); this.onStateChange?.(this); });
      this.btnMax.addEventListener("click", () => this.toggleMaximize());

      // Dragging
      this.drag = null;
      this.titlebar.addEventListener("pointerdown", (e) => {
        if (e.pointerType === "mouse" && e.button !== 0) return;
        if (e.target.closest(".mmc") || this.isMaximized) return;
        e.preventDefault();
        const rect = this.el.getBoundingClientRect();
        const parentRect = screenEl.getBoundingClientRect();
        this.drag = {
          pointerId: e.pointerId,
          startX: e.clientX,
          startY: e.clientY,
          startLeft: rect.left - parentRect.left,
          startTop: rect.top - parentRect.top,
        };
        this.titlebar.setPointerCapture?.(e.pointerId);
      });

      // Resizing
      this.resize = null;
      this.el.addEventListener("pointerdown", (e) => {
        const handle = e.target.closest(".resize-handle");
        if (!handle || this.isMaximized) return;
        e.preventDefault();
        const rect = this.el.getBoundingClientRect();
        const parentRect = screenEl.getBoundingClientRect();
        this.resize = {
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

      // Global move/up
      window.addEventListener("pointermove", (e) => {
        if (this.drag?.pointerId === e.pointerId) {
          const dx = e.clientX - this.drag.startX;
          const dy = e.clientY - this.drag.startY;
          const parentRect = screenEl.getBoundingClientRect();
          const rect = this.el.getBoundingClientRect();
          let newLeft = this.drag.startLeft + dx;
          let newTop = this.drag.startTop + dy;
          newLeft = Math.max(-20, Math.min(newLeft, parentRect.width - rect.width + 20));
          newTop = Math.max(0, Math.min(newTop, parentRect.height - rect.height - 33));
          this.el.style.left = `${newLeft}px`;
          this.el.style.top = `${newTop}px`;
        } else if (this.resize?.pointerId === e.pointerId) {
          const dx = e.clientX - this.resize.startX;
          const dy = e.clientY - this.resize.startY;
          let { left, top, width, height } = this.resize;
          const d = this.resize.dir;
          const parentRect = screenEl.getBoundingClientRect();
          if (d.includes("e")) width = Math.max(MIN_W, Math.min(this.resize.width + dx, parentRect.width - left + 20));
          if (d.includes("s")) height = Math.max(MIN_H, Math.min(this.resize.height + dy, parentRect.height - top - 33));
          if (d.includes("w")) {
            const maxLeftOffset = this.resize.width - MIN_W;
            const boundedDx = Math.max(-20 - this.resize.left, Math.min(dx, maxLeftOffset));
            left = this.resize.left + boundedDx;
            width = this.resize.width - boundedDx;
          }
          if (d.includes("n")) {
            const maxTopOffset = this.resize.height - MIN_H;
            const boundedDy = Math.max(-this.resize.top, Math.min(dy, maxTopOffset));
            top = this.resize.top + boundedDy;
            height = this.resize.height - boundedDy;
          }
          this.el.style.left = `${left}px`;
          this.el.style.top = `${top}px`;
          this.el.style.width = `${width}px`;
          this.el.style.height = `${height}px`;
        }
      });

      const end = (e) => { if (this.drag?.pointerId === e.pointerId) this.drag = null; if (this.resize?.pointerId === e.pointerId) this.resize = null; };
      window.addEventListener("pointerup", end);
      window.addEventListener("pointercancel", end);
    }

    bringToFront() { this.el.style.zIndex = ++topZ; this.onFocus?.(this); }

    open() {
      const firstOpen = !this._everOpened;
      if (firstOpen) {
        this._setInitialRect();
        this.content.innerHTML = this.html;
        if (typeof this.onFirstOpen === "function") requestAnimationFrame(() => this.onFirstOpen(this));
        this._everOpened = true;
      }
      if (typeof this.onOpen === "function") this.onOpen(this, { firstOpen });
      this.isOpen = true;
      this.el.style.display = "block";
      if (this.taskbarIcon) {
        this.taskbarIcon.style.display = "block";
        this.taskbarIcon.classList.remove("taskbar-min");
      }
      this.bringToFront();
      this.onStateChange?.(this);
    }

    close() { this.el.style.display = "none"; this.isOpen = false; if (this.taskbarIcon) this.taskbarIcon.style.display = "none"; }
    minimize() { if (!this.isOpen) return; this.el.style.display = "none"; if (this.taskbarIcon) this.taskbarIcon.classList.add("taskbar-min"); }
    restore() {
      if (!this.isOpen) this.open();
      else if (this.el.style.display === "none") { this.el.style.display = "block"; this.taskbarIcon?.classList.remove("taskbar-min"); this.bringToFront(); }
      else this.bringToFront();
    }

    toggleMaximize() {
      if (!this.isMaximized) {
        const rect = this.el.getBoundingClientRect();
        const parentRect = screenEl.getBoundingClientRect();
        this.prevState = { top: rect.top - parentRect.top, left: rect.left - parentRect.left, width: rect.width, height: rect.height };
        this.el.style.top = "0px"; this.el.style.left = "0px"; this.el.style.width = "100%"; this.el.style.height = "calc(100% - 33px)";
        this.isMaximized = true;
      } else {
        if (this.prevState) {
          this.el.style.top = `${this.prevState.top}px`;
          this.el.style.left = `${this.prevState.left}px`;
          this.el.style.width = `${this.prevState.width}px`;
          this.el.style.height = `${this.prevState.height}px`;
        }
        this.isMaximized = false;
      }
    }
  }

  window.IndependentWindow = IndependentWindow;
})();

// =================================================================
// ===== THIS PC + BRAVE + VSCode WINDOWS
// =================================================================

const thisPcWin = new window.IndependentWindow({
  id: "win-thispc",
  title: "This PC",
  html: `
    <div 
    </div>
  `,
  taskbarIcon: taskbarIcons.thisPC,
  cssClass: "thispc",
  initialSize: { wPct: 0.5, hPct: 0.5 },
});

const VisualStudioCode = new window.IndependentWindow({
  id: "win-vscode",
  title: "Visual Studio",
  html: `<div style="height:100%;"></div>`,
  taskbarIcon: taskbarIcons.vscode,
  cssClass: "VisualStudio",
  initialSize: { wPct: 0.6, hPct: 0.7 },
});

function renderCSEInto(containerEl) {
  const tryRender = (attempts = 0) => {
    const api = window.google?.search?.cse?.element;
    const divId = containerEl.id;
    if (api?.render) api.render({ div: divId, tag: "search" });
    else if (api?.go) { containerEl.innerHTML = '<div class="gcse-search"></div>'; api.go(); }
    else if (attempts < 40) setTimeout(() => tryRender(attempts + 1), 100);
    else containerEl.textContent = "Search is loading...";
  };
  tryRender();
}

const braveWin = new window.IndependentWindow({
  id: "win-brave",
  title: "Brave Browser",
  html: `<div id="brave-cse-slot" style="padding: 8px; background:#fff; color:#000; border-radius:4px;"></div>`,
  taskbarIcon: taskbarIcons.brave,
  cssClass: "brave",
  initialSize: { wPct: 0.6, hPct: 0.7 },
  onFirstOpen: (inst) => {
    const slot = inst.content.querySelector("#brave-cse-slot");
    slot.id = "cse-" + Math.random().toString(36).slice(2);
    renderCSEInto(slot);
  },
});

// Desktop icon double-clicks
thisPcIcon?.addEventListener("dblclick", (e) => { e.preventDefault(); e.stopPropagation(); thisPcWin.open(); });
VisualStudio?.addEventListener("dblclick", (e) => { e.preventDefault(); e.stopPropagation(); VisualStudioCode.open(); });
braveIcon?.addEventListener("dblclick", (e) => { e.preventDefault(); e.stopPropagation(); braveWin.open(); });

// =================================================================
// ===== DESKTOP FILE WINDOWS (NOTEPAD) — GROUPED UNDER ONE TASKBAR ICON
// =================================================================

const fileWindows = new Map(); // id -> IndependentWindow
window.fileWindows = fileWindows; // expose for power control
let lastActiveFileId = null;

function mostRecent(map) {
  let best = null, bestTime = -1;
  for (const w of map.values()) {
    if (w.isOpen) {
      const t = w._lastFocus || 0;
      if (t > bestTime) { best = w; bestTime = t; }
    }
  }
  return best;
}

function refreshTaskbarFileState() {
  const anyOpen = Array.from(fileWindows.values()).some((w) => w.isOpen);
  taskbarIcons.file.style.display = anyOpen ? "block" : "none";
  if (lastActiveFileId) {
    const w = fileWindows.get(lastActiveFileId);
    if (w && w.isOpen && w.el.style.display === "none") taskbarIcons.file.classList.add("taskbar-min");
    else taskbarIcons.file.classList.remove("taskbar-min");
  } else {
    taskbarIcons.file.classList.remove("taskbar-min");
  }
}

// Single click on taskbar "File" toggles last/most-recent window
taskbarIcons.file.addEventListener("click", () => {
  const wins = Array.from(fileWindows.values()).filter((w) => w.isOpen);
  if (!wins.length) return;
  const visible = wins.filter((w) => w.el.style.display !== "none");
  let target = mostRecent(fileWindows) || wins[0];
  if (visible.length) {
    // minimize most-recent visible
    target.minimize();
  } else {
    // restore most-recent
    target.restore();
  }
  lastActiveFileId = [...fileWindows.entries()].find(([id, w]) => w === target)?.[0] || lastActiveFileId;
  refreshTaskbarFileState();
});

// Build editor UI
function buildFileEditorHTML() {
  return `
    <div class="file-editor">
      <div class="file-toolbar">
        <button class="btn save">Save</button>
        <span class="status" aria-live="polite"></span>
      </div>
      <textarea class="file-textarea" placeholder="Start typing..."></textarea>
    </div>
  `;
}

function openFileWindow(fileId) {
  const name = getFileName(fileId);
  let win = fileWindows.get(fileId);
  if (!win) {
    win = new window.IndependentWindow({
      id: "win-file-" + fileId,
      title: name + " - Notepad",
      taskbarIcon: taskbarIcons.file,
      cssClass: "file",
      initialSize: { wPct: 0.55, hPct: 0.6 },
      bindTaskbar: false, // IMPORTANT: prevent per-window binding to group icon
      onOpen: (inst) => {
        inst.content.innerHTML = buildFileEditorHTML();
        const textarea = inst.content.querySelector(".file-textarea");
        const saveBtn = inst.content.querySelector(".btn.save");
        const statusEl = inst.content.querySelector(".status");
        const setStatus = (msg) => { statusEl.textContent = msg; if (msg) setTimeout(() => { if (statusEl.textContent === msg) statusEl.textContent = ""; }, 1500); };
        textarea.value = loadFileContent(fileId);
        const doSave = () => { saveFileContent(fileId, textarea.value); setStatus("Saved"); };
        saveBtn.addEventListener("click", doSave);
        textarea.addEventListener("keydown", (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") { e.preventDefault(); doSave(); } });
      },
      onFocus: (inst) => {
        inst._lastFocus = Date.now();
        lastActiveFileId = fileId;
        refreshTaskbarFileState();
      },
      onStateChange: () => { refreshTaskbarFileState(); },
    });
    fileWindows.set(fileId, win);
  } else {
    win.setTitle(name + " - Notepad");
  }
  win.open();
  // mark last focus
  const opened = fileWindows.get(fileId); if (opened) opened._lastFocus = Date.now();
  lastActiveFileId = fileId;
  refreshTaskbarFileState();
}

// Built-in default File icon
defaultFileIcon?.addEventListener("dblclick", (e) => { e.preventDefault(); e.stopPropagation(); openFileWindow(DEFAULT_FILE_ID); });

// =================================================================
// ===== FOLDER WINDOWS (ICON GRID + INTERNAL EDITOR) — GROUPED
// =================================================================

const folderWindows = new Map(); // folderId -> IndependentWindow
window.folderWindows = folderWindows; // expose for power control
let lastActiveFolderId = null;

function refreshTaskbarFolderState() {
  const anyOpen = Array.from(folderWindows.values()).some((w) => w.isOpen);
  taskbarIcons.folder.style.display = anyOpen ? "block" : "none";
  if (lastActiveFolderId) {
    const w = folderWindows.get(lastActiveFolderId);
    if (w && w.isOpen && w.el.style.display === "none") taskbarIcons.folder.classList.add("taskbar-min");
    else taskbarIcons.folder.classList.remove("taskbar-min");
  } else {
    taskbarIcons.folder.classList.remove("taskbar-min");
  }
}

taskbarIcons.folder.addEventListener("click", () => {
  const wins = Array.from(folderWindows.values()).filter((w) => w.isOpen);
  if (!wins.length) return;
  const visible = wins.filter((w) => w.el.style.display !== "none");
  let target = mostRecent(folderWindows) || wins[0];
  if (visible.length) target.minimize();
  else target.restore();
  lastActiveFolderId = [...folderWindows.entries()].find(([id, w]) => w === target)?.[0] || lastActiveFolderId;
  refreshTaskbarFolderState();
});

function buildFolderHTML(folderName) {
  return `
    <div class="folder-ui">
      <div class="folder-toolbar">
        <span class="folder-title">${folderName}</span>
        <button class="btn new-file">New File</button>
      </div>
      <div class="folder-content">
        <div class="folder-grid"></div>
        <div class="folder-editor" id="folder-editor">
          <div class="editor-toolbar">
            <button class="btn back">Back</button>
            <button class="btn save">Save</button>
            <button class="btn delete">Delete</button>
            <input class="file-rename" placeholder="File name" />
            <span class="status" aria-live="polite"></span>
          </div>
          <textarea class="file-textarea" placeholder="Start typing..."></textarea>
        </div>
      </div>
    </div>
  `;
}

function openFolderWindow(folderId) {
  const folderName = getFolderName(folderId);
  let win = folderWindows.get(folderId);
  if (!win) {
    win = new window.IndependentWindow({
      id: "win-folder-" + folderId,
      title: "Folder - " + folderName,
      taskbarIcon: taskbarIcons.folder,
      cssClass: "folder",
      initialSize: { wPct: 0.6, hPct: 0.65 },
      bindTaskbar: false, // IMPORTANT: prevent per-window binding to group icon
      onOpen: (inst) => {
        inst.content.innerHTML = buildFolderHTML(folderName);

        const grid = inst.content.querySelector(".folder-grid");
        const editor = inst.content.querySelector(".folder-editor");
        const btnNew = inst.content.querySelector(".btn.new-file");
        const btnBack = inst.content.querySelector(".btn.back");
        const btnSave = inst.content.querySelector(".btn.save");
        const btnDelete = inst.content.querySelector(".btn.delete");
        const inputRename = inst.content.querySelector(".file-rename");
        const textarea = inst.content.querySelector(".file-textarea");
        const statusEl = inst.content.querySelector(".status");

        let currentFileId = null;

        const setStatus = (msg) => { statusEl.textContent = msg; if (msg) setTimeout(() => { if (statusEl.textContent === msg) statusEl.textContent = ""; }, 1500); };

        function renderGrid({ focusId = null } = {}) {
          const files = getFolderFiles(folderId);
          grid.innerHTML = "";
          files.forEach((f) => {
            const card = document.createElement("div");
            card.className = "folder-file-icon";
            card.dataset.id = f.id;

            const img = document.createElement("img");
            img.src = "word.png"; img.alt = "file";

            const nameEl = document.createElement("div");
            nameEl.className = "name";
            nameEl.contentEditable = "true";
            nameEl.spellcheck = false;
            nameEl.textContent = f.name;

            nameEl.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); nameEl.blur(); } });
            nameEl.addEventListener("blur", () => {
              const newName = (nameEl.textContent || "").trim() || "New File";
              const list = getFolderFiles(folderId);
              const idx = list.findIndex((x) => x.id === f.id);
              if (idx >= 0) { list[idx].name = newName; setFolderFiles(folderId, list); }
              if (currentFileId === f.id) inputRename.value = newName;
            });

            card.addEventListener("dblclick", (e) => { e.preventDefault(); e.stopPropagation(); openEditor(f.id); });

            card.append(img, nameEl);
            grid.appendChild(card);
            if (focusId && focusId === f.id) setTimeout(() => nameEl.focus(), 0);
          });
        }

        function openEditor(fileId) {
          currentFileId = fileId;
          const files = getFolderFiles(folderId);
          const f = files.find((x) => x.id === fileId);
          if (!f) return;
          inputRename.value = f.name;
          textarea.value = loadFolderFileContent(folderId, fileId);
          editor.classList.add("show");
          grid.classList.add("hidden");
          textarea.focus();
        }

        function backToGrid() {
          currentFileId = null;
          editor.classList.remove("show");
          grid.classList.remove("hidden");
        }

        function createNewFolderFile() {
          const id = "ff_" + Math.random().toString(36).slice(2, 10);
          const files = getFolderFiles(folderId);
          files.push({ id, name: "New File" });
          setFolderFiles(folderId, files);
          renderGrid({ focusId: id });
        }

        function saveCurrentFile() {
          if (!currentFileId) return;
          const files = getFolderFiles(folderId);
          const idx = files.findIndex((x) => x.id === currentFileId);
          if (idx >= 0) {
            files[idx].name = inputRename.value.trim() || "New File";
            setFolderFiles(folderId, files);
            saveFolderFileContent(folderId, currentFileId, textarea.value);
            renderGrid();
            setStatus("Saved");
          }
        }

        function deleteCurrentFile() {
          if (!currentFileId) return;
          const files = getFolderFiles(folderId).filter((x) => x.id !== currentFileId);
          setFolderFiles(folderId, files);
          deleteFolderFileContent(folderId, currentFileId);
          currentFileId = null;
          renderGrid();
          backToGrid();
          setStatus("Deleted");
        }

        btnNew.addEventListener("click", createNewFolderFile);
        btnBack.addEventListener("click", backToGrid);
        btnSave.addEventListener("click", saveCurrentFile);
        btnDelete.addEventListener("click", deleteCurrentFile);

        inst.content.addEventListener("keydown", (e) => {
          if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
            if (editor.classList.contains("show")) { e.preventDefault(); saveCurrentFile(); }
          }
        });

        renderGrid();
        backToGrid();
      },
      onFocus: (inst) => {
        inst._lastFocus = Date.now();
        lastActiveFolderId = folderId;
        refreshTaskbarFolderState();
      },
      onStateChange: () => { refreshTaskbarFolderState(); },
    });
    folderWindows.set(folderId, win);
  } else {
    win.setTitle("Folder - " + folderName);
  }
  win.open();
  const opened = folderWindows.get(folderId); if (opened) opened._lastFocus = Date.now();
  lastActiveFolderId = folderId;
  refreshTaskbarFolderState();
}

// Built-in default Folder icon
defaultFolderIcon?.addEventListener("dblclick", (e) => { e.preventDefault(); e.stopPropagation(); openFolderWindow(DEFAULT_FOLDER_ID); });

// =================================================================
// ===== BUILD DESKTOP FROM STORAGE + CONTEXT MENU HOOKS
// =================================================================

document.getElementById("CreateFile").addEventListener("click", () => { createNewFile(); hideAllCtxMenus(); });
document.getElementById("FileDelete").addEventListener("click", () => { if (targetFile) { deleteUserFile(targetFile); hideAllCtxMenus(); } });

// Build from storage
buildFoldersFromStorage();
buildFilesFromStorage();

// Make taskbar wrappers clickable (not just the img)
document.getElementById("menu-icons").addEventListener("click", (e) => {
  // If click was on the img, default handlers already apply; we handle wrapper clicks
  if (e.target.tagName.toLowerCase() === "img") return;
  const wrapper = e.target.closest(".image-div-menu");
  if (!wrapper) return;
  const img = wrapper.querySelector("img");
  if (!img) return;
  const id = img.id;
  if (id === "file") {
    // group toggle handled centrally
    taskbarIcons.file.click();
  } else if (id === "folder") {
    taskbarIcons.folder.click();
  } else if (id === "thispc") {
    // singleton
    if (thisPcWin.el.style.display === "none") thisPcWin.restore(); else thisPcWin.minimize();
  } else if (id === "brave") {
    if (braveWin.el.style.display === "none") braveWin.restore(); else braveWin.minimize();
  } else if (id === "vscode") {
    if (VisualStudioCode.el.style.display === "none") VisualStudioCode.restore(); else VisualStudioCode.minimize();
  }
});

// =================================================================
// ===== POWER CONTROL (On / Off)
// =================================================================
(function initPowerControl() {
  const overlay = document.createElement('div');
  overlay.className = 'power-overlay show';
  overlay.id = 'powerOverlay';
  overlay.innerHTML = `
    <div class="power-card">
      <h2>Welcome Sir🤖</h2>
      <p>Click Power On to start your desktop.</p>
      <div><button class="power-btn" id="powerOnBtn">⏻ Power On</button></div>
      <span>Developed By Rohit Rajak, Made with ❤️</span>
    </div>
  `;
  document.body.appendChild(overlay);

  const powerBtn = document.createElement('div');
  powerBtn.id = 'powerBtn';
  powerBtn.title = 'Power';
  powerBtn.innerHTML = `<img src="power.png" alt="Power" onerror="this.outerHTML='⏻';" />`;
  document.body.appendChild(powerBtn);

  let poweredOn = false;

  function closeAllAppWindows() {
    try { hideAllCtxMenus?.(); } catch {}
    if (window.fileWindows) { window.fileWindows.forEach(w => { try { w.close(); } catch {} }); window.fileWindows.clear?.(); }
    if (window.folderWindows) { window.folderWindows.forEach(w => { try { w.close(); } catch {} }); window.folderWindows.clear?.(); }
    document.querySelectorAll('.app-window').forEach(el => el.remove());
    try {
      taskbarIcons.thisPC && (taskbarIcons.thisPC.style.display = 'none');
      taskbarIcons.brave && (taskbarIcons.brave.style.display = 'none');
      taskbarIcons.file && (taskbarIcons.file.style.display = 'none');
      taskbarIcons.folder && (taskbarIcons.folder.style.display = 'none');
      taskbarIcons.vscode && (taskbarIcons.vscode.style.display = 'none');
    } catch {}
    try { document.getElementById('widget')?.classList.remove('show'); } catch {}
  }

  function powerOn() {
    if (poweredOn) return;
    poweredOn = true;
    overlay.classList.remove('show');
    powerBtn.style.display = 'flex';
    try { localStorage.setItem('os.power', 'on'); } catch {}
  }

  function powerOff() {
    if (!poweredOn) return;
    if (!confirm('Power off the desktop? Unsaved changes may be lost.')) return;
    poweredOn = false;
    closeAllAppWindows();
    powerBtn.style.display = 'none';
    overlay.classList.add('show');
    try { localStorage.setItem('os.power', 'off'); } catch {}
  }

  document.getElementById('powerOnBtn').addEventListener('click', powerOn);
  powerBtn.addEventListener('click', powerOff);

  try {
    const last = localStorage.getItem('os.power');
    if (last === 'on') powerOn();
    else overlay.classList.add('show');
  } catch {}
})();