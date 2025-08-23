// =================================================================
// ===== CORE UI ELEMENTS
// =================================================================

const body = document.querySelector("body");
const screenEl = document.getElementById("screen");
const iconsContainer = document.getElementById("icons");

// Desktop Icons
const thisPcIcon = document.getElementById("1");
const braveIcon = document.getElementById("3");

// Taskbar Icons
const taskbarIcons = {
  thisPC: document.getElementById("thispc"),
  brave: document.getElementById("brave"),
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

view.addEventListener("click", () => {
  hideAllCtxMenus();
});
Sortby.addEventListener("click", () => {
  hideAllCtxMenus();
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

// =================================================================
// ===== INDEPENDENT WINDOWS: THIS PC + BRAVE
// =================================================================
(() => {
  const MIN_W = 250;
  const MIN_H = 150;
  let topZ = 100;

  class IndependentWindow {
    constructor({
      id,
      title,
      html,
      taskbarIcon,
      cssClass,
      initialSize,
      onFirstOpen,
    }) {
      this.id = id;
      this.titleText = title;
      this.html = html;
      this.taskbarIcon = taskbarIcon;
      this.cssClass = cssClass || "";
      this.initialSize = initialSize || { wPct: 0.5, hPct: 0.5 };
      this.onFirstOpen = onFirstOpen;
      this.isOpen = false;
      this.isMaximized = false;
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
            <img class="btn close" id="close" src="close.png" alt="Close" />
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
      this.btnClose.addEventListener("click", () => this.close());
      this.btnMin.addEventListener("click", () => this.minimize());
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
          ); // keep above taskbar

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
    }

    open() {
      if (!this.isOpen) {
        this._setInitialRect();
        this.content.innerHTML = this.html;
        if (typeof this.onFirstOpen === "function") {
          requestAnimationFrame(() => this.onFirstOpen(this));
        }
      }
      this.isOpen = true;
      this.el.style.display = "block";
      if (this.taskbarIcon) {
        this.taskbarIcon.style.display = "block";
        this.taskbarIcon.classList.remove("taskbar-min");
      }
      this.bringToFront();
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

  // This PC window
  const thisPcWin = new IndependentWindow({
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

  // Helper to render Google CSE content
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

  // Brave window
  const braveWin = new IndependentWindow({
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

  // Desktop icon double-click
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

  // Optional: expose simple API if you need it elsewhere
  window.openWindow = function (appName) {
    if (appName === "thisPC") return thisPcWin.open();
    if (appName === "brave") return braveWin.open();
  };
  window.restoreWindow = function (appName) {
    if (appName === "thisPC") return thisPcWin.restore();
    if (appName === "brave") return braveWin.restore();
  };
  window.minimizeWindow = function (appName) {
    if (appName === "thisPC") return thisPcWin.minimize();
    if (appName === "brave") return braveWin.minimize();
  };
  window.closeWindow = function (appName) {
    if (appName === "thisPC") return thisPcWin.close();
    if (appName === "brave") return braveWin.close();
  };
})();
