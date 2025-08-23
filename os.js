// =================================================================
// ===== CORE UI ELEMENTS
// =================================================================

const body = document.querySelector("body");
const screenEl = document.getElementById("screen");
const iconsContainer = document.getElementById("icons");

// Desktop Icons
const thisPcIcon = document.getElementById("1");
const braveIcon = document.getElementById("3");
const defaultFileIcon = document.getElementById("5"); // built-in File

// Taskbar Icons
const taskbarIcons = {
  thisPC: document.getElementById("thispc"),
  brave: document.getElementById("brave"),
  file: document.getElementById("file"),
};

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
const view = document.getElementById("view");
const Sortby = document.getElementById("Sortby");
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

const screenContextGuard = (e) =>
  !e.target.closest("#icons .image-div") && !e.target.closest("#menu");

screenEl.addEventListener("contextmenu", (e) => {
  if (screenContextGuard(e)) {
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

view.addEventListener("click", () => hideAllCtxMenus());
Sortby.addEventListener("click", () => hideAllCtxMenus());

document
  .getElementById("Refresh")
  .addEventListener("click", () => window.location.reload());

// =================================================================
// ===== FILES: PERSISTENCE + ICONS + WINDOWS (NOTEPAD)
// =================================================================

const FILES_KEY = "os.files"; // [{id,name}]
const DEFAULT_FILE_ID = "default-file";

function genId() {
  return "f_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}
function contentKey(id) {
  return "os.fileContent." + id;
}
function getFiles() {
  try {
    return JSON.parse(localStorage.getItem(FILES_KEY) || "[]");
  } catch {
    return [];
  }
}
function setFiles(arr) {
  localStorage.setItem(FILES_KEY, JSON.stringify(arr));
}
function getFileName(id) {
  if (id === DEFAULT_FILE_ID) return "File";
  const list = getFiles();
  const f = list.find((x) => x.id === id);
  return f ? f.name : "Untitled";
}
function saveFileContent(id, text) {
  localStorage.setItem(contentKey(id), text);
}
function loadFileContent(id) {
  return localStorage.getItem(contentKey(id)) || "";
}

// Create a user file icon on the desktop
function createFileIcon({ id, name }, focus = false) {
  const div = document.createElement("div");
  div.className = "image-div user-file";
  div.dataset.fileId = id;

  const img = document.createElement("img");
  img.src = "word.png";
  img.alt = "file";

  const label = document.createElement("p");
  label.className = "file-name";
  label.contentEditable = "true";
  label.spellcheck = false;
  label.textContent = name;

  // Rename on blur
  label.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      label.blur();
    }
  });
  label.addEventListener("blur", () => {
    const newName = (label.textContent || "").trim() || "New File";
    // Update storage
    const list = getFiles();
    const idx = list.findIndex((x) => x.id === id);
    if (idx >= 0) {
      list[idx].name = newName;
      setFiles(list);
    }
    // Update any open window title
    const inst = fileWindows.get(id);
    if (inst) {
      inst.setTitle(newName + " - Notepad");
    }
  });

  // Open on double click
  div.addEventListener("dblclick", (e) => {
    e.preventDefault();
    e.stopPropagation();
    openFileWindow(id);
  });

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

// Create a new file (via context menu)
function createNewFile() {
  const id = genId();
  const name = "New File";
  // Update storage
  const list = getFiles();
  list.push({ id, name });
  setFiles(list);
  // Create icon
  createFileIcon({ id, name }, true);
}

// Delete user-created file (and its content)
function deleteUserFile(fileEl) {
  const id = fileEl?.dataset?.fileId;
  if (!id) return;
  // Remove icon
  fileEl.remove();
  // Close and drop any window instance
  const inst = fileWindows.get(id);
  if (inst) {
    inst.close();
    fileWindows.delete(id);
  }
  // Remove from list
  const list = getFiles().filter((x) => x.id !== id);
  setFiles(list);
  // Remove content
  localStorage.removeItem(contentKey(id));
  // Recycle bin visual
  document.getElementById("2").src = "icons8-recycle-bin-50.png";
  // Update taskbar
  refreshTaskbarFileState();
}

// Build all user files from storage
function buildFilesFromStorage() {
  const list = getFiles();
  list.forEach((f) => createFileIcon(f));
}

// =================================================================
// ===== FOLDERS (keep your existing simple persistence)
// =================================================================

let folderNames = JSON.parse(localStorage.getItem("folderNames") || "[]");

function createFolderIcon(name, focus = false) {
  const div = document.createElement("div");
  div.className = "image-div user-folder";

  const img = document.createElement("img");
  img.src = "open-folder.png";
  img.alt = "folder";

  const label = document.createElement("p");
  label.className = "folder-name";
  label.contentEditable = "true";
  label.spellcheck = false;
  label.textContent = name;

  label.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      label.blur();
    }
  });
  label.addEventListener("blur", syncFolders);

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

function syncFolders() {
  folderNames = [
    ...iconsContainer.querySelectorAll(".user-folder .folder-name"),
  ].map((p) => p.textContent.trim() || "New Folder");
  localStorage.setItem("folderNames", JSON.stringify(folderNames));
}

document.getElementById("Createfolder").addEventListener("click", () => {
  createFolderIcon("New Folder", true);
  syncFolders();
  hideAllCtxMenus();
});

document.getElementById("CreateFile").addEventListener("click", () => {
  createNewFile();
  hideAllCtxMenus();
});

document.getElementById("FolderDelete").addEventListener("click", () => {
  if (targetFolder) {
    targetFolder.remove();
    syncFolders();
    hideAllCtxMenus();
    document.getElementById("2").src = "icons8-recycle-bin-50.png";
  }
});

document.getElementById("FileDelete").addEventListener("click", () => {
  if (targetFile) {
    deleteUserFile(targetFile);
    hideAllCtxMenus();
  }
});

// Rebuild user-created items on load
folderNames.forEach((name) => createFolderIcon(name));
buildFilesFromStorage();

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

// =================================================================
// ===== INDEPENDENT WINDOWS (CORE CLASS)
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
      onOpen, // called every open
      onFocus, // called when brought to front
      onStateChange, // called after open/min/restore/close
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

      // Taskbar icon behavior (toggle)
      this.taskbarIcon?.addEventListener("click", () => {
        if (!this.isOpen) {
          this.open();
        } else if (this.el.style.display === "none") {
          this.restore();
        } else {
          this.minimize();
        }
      });

      // Bring to front on pointer down
      this.el.addEventListener("pointerdown", () => this.bringToFront());
    }

    setTitle(text) {
      this.titleText = text;
      if (this.titleEl) this.titleEl.textContent = text;
    }

    _setInitialRect() {
      const parent = screenEl.getBoundingClientRect();
      const width = Math.max(
        MIN_W,
        Math.floor(parent.width * (this.initialSize.wPct ?? 0.5))
      );
      const height = Math.max(
        MIN_H,
        Math.floor(parent.height * (this.initialSize.hPct ?? 0.5))
      );
      const left = Math.floor((parent.width - width) / 2);
      const top = Math.floor((parent.height - height) / 2.5);
      Object.assign(this.el.style, {
        width: `${width}px`,
        height: `${height}px`,
        left: `${left}px`,
        top: `${top}px`,
      });
    }

    _initInteractions() {
      // Buttons
      this.btnClose.addEventListener("click", () => {
        this.close();
        this.onStateChange?.(this);
      });
      this.btnMin.addEventListener("click", () => {
        this.minimize();
        this.onStateChange?.(this);
      });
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

          newLeft = Math.max(
            -20,
            Math.min(newLeft, parentRect.width - rect.width + 20)
          );
          newTop = Math.max(
            0,
            Math.min(newTop, parentRect.height - rect.height - 33)
          );

          this.el.style.left = `${newLeft}px`;
          this.el.style.top = `${newTop}px`;
        } else if (this.resize?.pointerId === e.pointerId) {
          const dx = e.clientX - this.resize.startX;
          const dy = e.clientY - this.resize.startY;
          let { left, top, width, height } = this.resize;
          const d = this.resize.dir;
          const parentRect = screenEl.getBoundingClientRect();

          if (d.includes("e")) {
            width = Math.max(
              MIN_W,
              Math.min(this.resize.width + dx, parentRect.width - left + 20)
            );
          }
          if (d.includes("s")) {
            height = Math.max(
              MIN_H,
              Math.min(this.resize.height + dy, parentRect.height - top - 33)
            );
          }
          if (d.includes("w")) {
            const maxLeftOffset = this.resize.width - MIN_W;
            const boundedDx = Math.max(
              -20 - this.resize.left,
              Math.min(dx, maxLeftOffset)
            );
            left = this.resize.left + boundedDx;
            width = this.resize.width - boundedDx;
          }
          if (d.includes("n")) {
            const maxTopOffset = this.resize.height - MIN_H;
            const boundedDy = Math.max(
              -this.resize.top,
              Math.min(dy, maxTopOffset)
            );
            top = this.resize.top + boundedDy;
            height = this.resize.height - boundedDy;
          }

          this.el.style.left = `${left}px`;
          this.el.style.top = `${top}px`;
          this.el.style.width = `${width}px`;
          this.el.style.height = `${height}px`;
        }
      });

      const end = (e) => {
        if (this.drag?.pointerId === e.pointerId) this.drag = null;
        if (this.resize?.pointerId === e.pointerId) this.resize = null;
      };
      window.addEventListener("pointerup", end);
      window.addEventListener("pointercancel", end);
    }

    bringToFront() {
      this.el.style.zIndex = ++topZ;
      this.onFocus?.(this);
    }

    open() {
      const firstOpen = !this._everOpened;
      if (firstOpen) {
        this._setInitialRect();
        this.content.innerHTML = this.html;
        if (typeof this.onFirstOpen === "function") {
          requestAnimationFrame(() => this.onFirstOpen(this));
        }
        this._everOpened = true;
      }
      // Always run onOpen at every open (so File windows can reload saved content)
      if (typeof this.onOpen === "function") {
        this.onOpen(this, { firstOpen });
      }

      this.isOpen = true;
      this.el.style.display = "block";
      if (this.taskbarIcon) {
        this.taskbarIcon.style.display = "block";
        this.taskbarIcon.classList.remove("taskbar-min");
      }
      this.bringToFront();
      this.onStateChange?.(this);
    }

    close() {
      this.el.style.display = "none";
      this.isOpen = false;
      if (this.taskbarIcon) this.taskbarIcon.style.display = "none";
    }

    minimize() {
      if (!this.isOpen) return;
      this.el.style.display = "none";
      if (this.taskbarIcon) this.taskbarIcon.classList.add("taskbar-min");
    }

    restore() {
      if (!this.isOpen) {
        this.open();
      } else if (this.el.style.display === "none") {
        this.el.style.display = "block";
        if (this.taskbarIcon) this.taskbarIcon.classList.remove("taskbar-min");
        this.bringToFront();
      } else {
        this.bringToFront();
      }
    }

    toggleMaximize() {
      if (!this.isMaximized) {
        const rect = this.el.getBoundingClientRect();
        const parentRect = screenEl.getBoundingClientRect();
        this.prevState = {
          top: rect.top - parentRect.top,
          left: rect.left - parentRect.left,
          width: rect.width,
          height: rect.height,
        };
        this.el.style.top = "0px";
        this.el.style.left = "0px";
        this.el.style.width = "100%";
        this.el.style.height = "calc(100% - 33px)";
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

  // Expose
  window.IndependentWindow = IndependentWindow;
})();

// =================================================================
// ===== THIS PC + BRAVE WINDOWS
// =================================================================

// This PC window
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

// Brave window
function renderCSEInto(containerEl) {
  const tryRender = (attempts = 0) => {
    const api = window.google?.search?.cse?.element;
    const divId = containerEl.id;
    if (api?.render) {
      api.render({ div: divId, tag: "search" });
    } else if (api?.go) {
      containerEl.innerHTML = '<div class="gcse-search"></div>';
      api.go();
    } else if (attempts < 40) {
      setTimeout(() => tryRender(attempts + 1), 100);
    } else {
      containerEl.textContent = "Search is loading...";
    }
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
    const innerId = "cse-" + Math.random().toString(36).slice(2);
    slot.id = innerId;
    renderCSEInto(slot);
  },
});

// Desktop icon double-clicks
thisPcIcon?.addEventListener("dblclick", (e) => {
  e.preventDefault();
  e.stopPropagation();
  thisPcWin.open();
});
braveIcon?.addEventListener("dblclick", (e) => {
  e.preventDefault();
  e.stopPropagation();
  braveWin.open();
});

// =================================================================
// ===== FILE WINDOWS (MULTIPLE NOTEPADS)
// =================================================================

const fileWindows = new Map(); // id -> IndependentWindow
let lastActiveFileId = null;

function refreshTaskbarFileState() {
  const anyOpen = Array.from(fileWindows.values()).some((w) => w.isOpen);
  taskbarIcons.file.style.display = anyOpen ? "block" : "none";

  if (lastActiveFileId) {
    const w = fileWindows.get(lastActiveFileId);
    if (w && w.isOpen && w.el.style.display === "none") {
      taskbarIcons.file.classList.add("taskbar-min");
    } else {
      taskbarIcons.file.classList.remove("taskbar-min");
    }
  } else {
    taskbarIcons.file.classList.remove("taskbar-min");
  }
}

taskbarIcons.file.addEventListener("click", () => {
  let w = lastActiveFileId ? fileWindows.get(lastActiveFileId) : null;
  if (!w) {
    const first = fileWindows.values().next().value;
    if (first) {
      w = first;
      lastActiveFileId = [...fileWindows.keys()][0];
    }
  }
  if (!w) return;
  if (w.el.style.display === "none") w.restore();
  else w.minimize();
  refreshTaskbarFileState();
});

function buildFileEditorHTML(fileName) {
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
      onOpen: (inst) => {
        // Rebuild editor on every open to ensure we load last-saved content
        inst.content.innerHTML = buildFileEditorHTML(name);
        const textarea = inst.content.querySelector(".file-textarea");
        const saveBtn = inst.content.querySelector(".btn.save");
        const statusEl = inst.content.querySelector(".status");

        const setStatus = (msg) => {
          statusEl.textContent = msg;
          if (msg) {
            setTimeout(() => {
              if (statusEl.textContent === msg) statusEl.textContent = "";
            }, 1500);
          }
        };

        // Load saved content
        textarea.value = loadFileContent(fileId);

        // Save handlers
        const doSave = () => {
          saveFileContent(fileId, textarea.value);
          setStatus("Saved");
        };
        saveBtn.addEventListener("click", doSave);
        textarea.addEventListener("keydown", (e) => {
          if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
            e.preventDefault();
            doSave();
          }
        });
      },
      onFocus: () => {
        lastActiveFileId = fileId;
        refreshTaskbarFileState();
      },
      onStateChange: () => {
        refreshTaskbarFileState();
      },
    });
    fileWindows.set(fileId, win);
  } else {
    // Update title if name changed
    win.setTitle(name + " - Notepad");
  }
  win.open();
  lastActiveFileId = fileId;
  refreshTaskbarFileState();
}

// Built-in default File icon opens its own file
defaultFileIcon?.addEventListener("dblclick", (e) => {
  e.preventDefault();
  e.stopPropagation();
  openFileWindow(DEFAULT_FILE_ID);
});

// =================================================================
// Done
// =================================================================