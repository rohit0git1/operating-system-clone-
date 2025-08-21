const upBtn = document.getElementById("up");
const widget = document.getElementById("widget");
const toggles = document.querySelectorAll("#middle img");
const brightnessSlider = document.getElementById("brightness");
const brightnessOverlay = document.getElementById("brightnessOverlay");
const thispc = document.getElementById("thispc");
const recycle = document.getElementById("recycle");
const brave = document.getElementById("brave");
const file = document.getElementById("file");
const folder = document.getElementById("folder");
const vscode = document.getElementById("vscode");
const hrs = document.getElementById("hrs");
const min = document.getElementById("min");
const sec = document.getElementById("sec");
const max = document.getElementById("max");
const windowContainer = document.getElementById("window-container");
const ClickMenu = document.getElementsByClassName("ClickMenu");
const body = document.querySelector("body");

function hideCtx() {
  ctxMenu.classList.remove("show");
}

let wallpapers = function () {
  const imagePaths = [
    "window 11 light.jpg",
    "sarah-dorweiler-x2Tmfd1-SgA-unsplash.jpg",
    "sean-oulashin-KMn4VEeEPR8-unsplash.jpg",
    "ian-dooley-DuBNA1QMpPA-unsplash.jpg",
    "urban-vintage-78A265wPiO4-unsplash.jpg",
  ];

  let currentImageIndex;
  const savedIndex = localStorage.getItem("backgroundIndex");

  if (savedIndex !== null && !isNaN(parseInt(savedIndex))) {
    currentImageIndex = parseInt(savedIndex);
  } else {
    currentImageIndex = 0;
  }

  // Immediately set the background image before the DOM fully loads
  document.body.style.backgroundImage = `url("${imagePaths[currentImageIndex]}")`;
  document.body.style.opacity = 1; // Make body visible
  // Rest of your script for changing the image on click
  document
    .getElementById("ChangeWallpaper")
    .addEventListener("click", function () {
      currentImageIndex++;
      if (currentImageIndex >= imagePaths.length) {
        currentImageIndex = 0;
      }
      const newImageUrl = imagePaths[currentImageIndex];
      document.body.style.backgroundImage = `url("${newImageUrl}")`;
      localStorage.setItem("backgroundIndex", currentImageIndex);
      hideCtx();
    });
};
wallpapers();

//  create folder
// Simple persistent folders
const iconsContainer = document.getElementById("icons");
const createFolderBtn = document.getElementById("Createfolder");

// Load saved folder names
let folderNames = JSON.parse(localStorage.getItem("folderNames") || "[]");

function save() {
  localStorage.setItem("folderNames", JSON.stringify(folderNames));
}

function makeFolder(name = "New Folder", focus = false) {
  const div = document.createElement("div");
  div.className = "image-div";

  const img = document.createElement("img");
  img.src = "open-folder.png";
  img.alt = "Folder";

  const label = document.createElement("p");
  label.className = "folder-name";
  label.contentEditable = "true";
  label.spellcheck = false;
  label.textContent = name;

  // Save rename on blur (and Enter to finish)
  label.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      label.blur();
    }
  });
  label.addEventListener("blur", () => {
    const names = [...iconsContainer.querySelectorAll(".folder-name")].map(
      (p) => p.textContent.trim() || "New Folder"
    );
    folderNames = names;
    save();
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
}

// Rebuild on refresh
folderNames.forEach((n) => makeFolder(n));

// Create new folder
createFolderBtn.addEventListener("click", () => {
  folderNames.push("New Folder");
  save();
  makeFolder("New Folder", true);
  hideCtx();
});

// let Delete = function(){

// }

// for ThisPC window open
document.getElementById("1").addEventListener("dblclick", () => {
  windowContainer.style.display = "block";
  thispc.style.display = "block";
});
// /for close the window
document.getElementById("close").addEventListener("click", () => {
  windowContainer.style.display = "none";
  thispc.style.display = "none";
});

// for minimize the window
document.getElementById("mini").addEventListener("click", () => {
  windowContainer.style.display = "none";
  thispc.style.borderBottom = "3px solid gray";
});
// for reopen the window after the minimize
thispc.addEventListener("click", () => {
  windowContainer.style.display = "block";
});
// maximize the window

let isMaximized = false;
let prevState = {}; // position & size store karega

max.addEventListener("click", () => {
  if (!isMaximized) {
    // Save current state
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
    windowContainer.style.transform = "none";
    isMaximized = true;
    isMaximized = true;
  } else {
    // Restore original state
    windowContainer.style.top = prevState.top;
    windowContainer.style.left = prevState.left;
    windowContainer.style.width = prevState.width;
    windowContainer.style.height = prevState.height;
    windowContainer.style.transform = "none";
    isMaximized = false;
  }
});

// resize the window
const screenEl = document.getElementById("screen");
const MIN_W = 180;
const MIN_H = 120;

// Create handles once
(function addResizeHandles() {
  if (windowContainer.querySelector(".resize-handle")) return;
  const dirs = ["n", "e", "s", "w", "ne", "nw", "se", "sw"];
  dirs.forEach((d) => {
    const h = document.createElement("div");
    h.className = `resize-handle ${d}`;
    h.dataset.dir = d;
    windowContainer.appendChild(h);
  });
})();

// Convert current centered (% + transform) position into pixel-based values
function ensurePixelPosition() {
  const rect = windowContainer.getBoundingClientRect();
  const parentRect = screenEl.getBoundingClientRect();
  windowContainer.style.transform = "none";
  windowContainer.style.left = rect.left - parentRect.left + "px";
  windowContainer.style.top = rect.top - parentRect.top + "px";
  windowContainer.style.width = rect.width + "px";
  windowContainer.style.height = rect.height + "px";
}

let activeResize = null;

windowContainer.addEventListener("pointerdown", (e) => {
  const handle = e.target.closest(".resize-handle");
  if (!handle) return;

  e.preventDefault();

  // Anchor the window with px so resizing behaves like a normal window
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

window.addEventListener("pointermove", (e) => {
  if (!activeResize || e.pointerId !== activeResize.pointerId) return;

  const dx = e.clientX - activeResize.startX;
  const dy = e.clientY - activeResize.startY;

  let left = activeResize.left;
  let top = activeResize.top;
  let right = activeResize.left + activeResize.width;
  let bottom = activeResize.top + activeResize.height;
  const d = activeResize.dir;

  // East edge
  if (d.includes("e")) {
    right = Math.min(
      activeResize.left + activeResize.width + dx,
      activeResize.parentW
    );
    right = Math.max(right, left + MIN_W);
  }
  // South edge
  if (d.includes("s")) {
    bottom = Math.min(
      activeResize.top + activeResize.height + dy,
      activeResize.parentH
    );
    bottom = Math.max(bottom, top + MIN_H);
  }
  // West edge
  if (d.includes("w")) {
    left = Math.max(activeResize.left + dx, 0);
    left = Math.min(left, right - MIN_W);
  }
  // North edge
  if (d.includes("n")) {
    top = Math.max(activeResize.top + dy, 0);
    top = Math.min(top, bottom - MIN_H);
  }

  const width = right - left;
  const height = bottom - top;

  windowContainer.style.left = left + "px";
  windowContainer.style.top = top + "px";
  windowContainer.style.width = width + "px";
  windowContainer.style.height = height + "px";
});

window.addEventListener("pointerup", (e) => {
  if (!activeResize || e.pointerId !== activeResize.pointerId) return;
  activeResize = null;
});

// widgets open
upBtn.addEventListener("click", () => {
  widget.classList.toggle("show");
});
// show activate the widgets
let hightlights = function () {
  toggles.forEach((img, index) => {
    const key = `toggle-${index}`;

    // Load saved state
    if (localStorage.getItem(key) === "true") {
      img.classList.add("active");
    }

    img.addEventListener("click", () => {
      img.classList.toggle("active");
      localStorage.setItem(key, img.classList.contains("active"));
    });
  });
};
hightlights();
// brightness
let brightnessapply = function () {
  // Get saved brightness or default to full (100)
  const savedBrightness = localStorage.getItem("brightness") || "100";
  brightnessSlider.value = savedBrightness;

  // Apply brightness
  function applyBrightness(value) {
    const opacity = 1 - value / 100;
    brightnessOverlay.style.opacity = opacity;
    localStorage.setItem("brightness", value);
  }

  // Initial brightness
  applyBrightness(savedBrightness);

  // Update brightness on slider change
  brightnessSlider.addEventListener("input", () => {
    applyBrightness(brightnessSlider.value);
  });
};
brightnessapply();
// date and time
let datetime = function () {
  setInterval(() => {
    let currenttime = new Date();
    function showDateOnly() {
      const options = {
        weekday: "long",
        year: "numeric",
        month: "short",
        day: "numeric",
      };

      const formattedDate = currenttime.toLocaleDateString("en-IN", options);
      document.getElementById("date").textContent = formattedDate;
    }

    showDateOnly();

    hrs.innerHTML =
      (currenttime.getHours() < 10 ? "0" : "") + currenttime.getHours();
    min.innerHTML =
      (currenttime.getMinutes() < 10 ? "0" : "") + currenttime.getMinutes();
    sec.innerHTML =
      (currenttime.getSeconds() < 10 ? "0" : "") + currenttime.getSeconds();
  }, 1000);
};
datetime();

// drag the window
let drag = function () {
  // ===== Drag to move (#window title bar) =====
  const titlebar = document.getElementById("window"); // the top bar

  let dragging = null;

  titlebar.addEventListener("pointerdown", (e) => {
    // Left mouse only; allow touch/pen
    if (e.pointerType === "mouse" && e.button !== 0) return;
    // Don't drag when clicking mini/max/close
    if (e.target.closest("#mmc-image")) return;
    // Don't drag when maximized
    if (typeof isMaximized !== "undefined" && isMaximized) return;

    e.preventDefault();

    // Convert centered position (translate) to px so dragging is stable
    ensurePixelPosition();

    const rect = windowContainer.getBoundingClientRect();
    const parentRect = screenEl.getBoundingClientRect();

    dragging = {
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      startLeft: rect.left - parentRect.left,
      startTop: rect.top - parentRect.top,
      w: rect.width,
      h: rect.height,
      parentW: parentRect.width,
      parentH: parentRect.height,
    };

    titlebar.setPointerCapture?.(e.pointerId);
  });

  window.addEventListener("pointermove", (e) => {
    if (!dragging || e.pointerId !== dragging.pointerId) return;

    const dx = e.clientX - dragging.startX;
    const dy = e.clientY - dragging.startY;

    let left = dragging.startLeft + dx;
    let top = dragging.startTop + dy;

    // Keep inside #screen
    const maxLeft = Math.max(0, dragging.parentW - dragging.w);
    const maxTop = Math.max(0, dragging.parentH - dragging.h);
    left = Math.min(Math.max(0, left), maxLeft);
    top = Math.min(Math.max(0, top), maxTop);

    windowContainer.style.left = left + "px";
    windowContainer.style.top = top + "px";
  });

  function endDrag(e) {
    if (!dragging || e.pointerId !== dragging.pointerId) return;
    titlebar.releasePointerCapture?.(e.pointerId);
    dragging = null;
  }

  window.addEventListener("pointerup", endDrag);
  window.addEventListener("pointercancel", endDrag);
};
drag();

// Refresh
document.getElementById("Refresh").addEventListener("click", () => {
  window.location.reload();
});

// start here
// Simple desktop-only context menu
const ctxMenu = document.getElementById("RightMenu");
const screenE = document.getElementById("screen");
const taskbarEl = document.getElementById("menu");
const iconsEl = document.getElementById("icons");

function showCtxAt(x, y) {
  // show off-screen to measure, then clamp to viewport
  ctxMenu.style.left = "-9999px";
  ctxMenu.style.top = "-9999px";
  ctxMenu.classList.add("show");

  const r = ctxMenu.getBoundingClientRect();
  const maxLeft = Math.max(0, window.innerWidth - r.width - 4);
  const maxTop = Math.max(0, window.innerHeight - r.height - 4);

  ctxMenu.style.left = Math.min(x, maxLeft) + "px";
  ctxMenu.style.top = Math.min(y, maxTop) + "px";
}

// Right-click on blank desktop only
screenEl.addEventListener("contextmenu", (e) => {
  const onTaskbar = e.target.closest("#menu");
  const onIcon = e.target.closest("#icons .image-div");

  // Block browser menu everywhere in the screen area
  e.preventDefault();

  if (onTaskbar || onIcon) {
    hideCtx();
    return;
  }

  showCtxAt(e.clientX, e.clientY);
});

// Keep it open if you right-click on the menu itself
ctxMenu.addEventListener("contextmenu", (e) => e.preventDefault());

// Hide menu on click outside, Esc, resize
document.addEventListener("pointerdown", (e) => {
  if (!ctxMenu.contains(e.target)) hideCtx();
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") hideCtx();
});
window.addEventListener("resize", hideCtx);
// ends here

// make new folder start here
// Meake a new folder
function makeFolder(name = "New Folder", focus = false) {
  const div = document.createElement("div");
  div.className = "image-div user-folder"; // <- mark as user-created

  const img = document.createElement("img");
  img.src = "open-folder.png";
  img.alt = "Folder";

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
  label.addEventListener("blur", () => syncFolderNames());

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

function syncFolderNames() {
  const names = [
    ...iconsContainer.querySelectorAll(".user-folder .folder-name"),
  ].map((p) => p.textContent.trim() || "New Folder");
  localStorage.setItem("folderNames", JSON.stringify(names));
}

// Folder-only context menu
const folderMenu = document.getElementById("FolderMenu");
let targetFolder = null;

function openFolderMenu(x, y) {
  folderMenu.style.left = "-9999px";
  folderMenu.style.top = "-9999px";
  folderMenu.classList.add("show");

  const r = folderMenu.getBoundingClientRect();
  const left = Math.min(x, window.innerWidth - r.width - 4);
  const top = Math.min(y, window.innerHeight - r.height - 4);
  folderMenu.style.left = left + "px";
  folderMenu.style.top = top + "px";
}

function closeFolderMenu() {
  folderMenu.classList.remove("show");
  targetFolder = null;
}

// Right-click ONLY on created folders
iconsContainer.addEventListener("contextmenu", (e) => {
  const folderEl = e.target.closest(".user-folder");
  if (!folderEl) return; // ignore non-created icons

  e.preventDefault(); // block browser menu
  e.stopPropagation(); // don't trigger the desktop menu handler

  targetFolder = folderEl;
  openFolderMenu(e.clientX, e.clientY);
});

// Keep the folder menu open if right-clicking on it
folderMenu.addEventListener("contextmenu", (e) => e.preventDefault());

// Click outside closes the folder menu
document.addEventListener("pointerdown", (e) => {
  if (folderMenu.classList.contains("show") && !folderMenu.contains(e.target)) {
    closeFolderMenu();
  }
});

// Delete action
document.getElementById("FolderDelete").addEventListener("click", () => {
  if (!targetFolder) return;

  targetFolder.remove();
  syncFolderNames(); // update localStorage
  closeFolderMenu(); // hide the menu
  document.getElementById("2").src = "icons8-recycle-bin-50.png";
});

// Optional: close on Esc
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeFolderMenu();
});
// delete the folder ends here

// create a new file start's here
// ====== FILES: create, rename (Enter to finish), persist, delete ======

// Load saved file names
let fileNames = JSON.parse(localStorage.getItem("fileNames") || "[]");
function saveFiles() {
  localStorage.setItem("fileNames", JSON.stringify(fileNames));
}
function syncFileNames() {
  const names = [
    ...iconsContainer.querySelectorAll(".user-file .file-name"),
  ].map((p) => p.textContent.trim() || "New File");
  fileNames = names;
  saveFiles();
}

// Create a file icon on the desktop
function makeFile(name = "New File", focus = false) {
  const div = document.createElement("div");
  div.className = "image-div user-file"; // mark user-created files

  const img = document.createElement("img");
  img.src = "word.png"; // change if you have another icon
  img.alt = "File";

  const label = document.createElement("p");
  label.className = "file-name";
  label.contentEditable = "true";
  label.spellcheck = false;
  label.textContent = name;

  // Finish rename on Enter or when leaving the label
  label.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
      e.preventDefault();
      label.blur();
    }
  });
  label.addEventListener("blur", syncFileNames);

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

// Rebuild files on load
fileNames.forEach((n) => makeFile(n));

// Create File from desktop menu
const createFileBtn = document.getElementById("CreateFile");
if (createFileBtn) {
  createFileBtn.addEventListener("click", () => {
    fileNames.push("New File");
    saveFiles();
    makeFile("New File", true);
    hideCtx();
    // Close desktop menu if your helper exists
    if (typeof closeMenu === "function") closeMenu();
  });
}

// ====== File-only context menu (Delete) ======
const fileMenu = document.getElementById("FileMenu");
let targetFile = null;

function openFileMenu(x, y) {
  fileMenu.style.left = "-9999px";
  fileMenu.style.top = "-9999px";
  fileMenu.classList.add("show");

  const r = fileMenu.getBoundingClientRect();
  const left = Math.min(x, window.innerWidth - r.width - 4);
  const top = Math.min(y, window.innerHeight - r.height - 4);
  fileMenu.style.left = left + "px";
  fileMenu.style.top = top + "px";
}
function closeFileMenu() {
  fileMenu.classList.remove("show");
  targetFile = null;
}

// Right-click on a user-created file only
iconsContainer.addEventListener("contextmenu", (e) => {
  const fileEl = e.target.closest(".user-file");
  if (!fileEl) return; // let other context menus handle their cases

  e.preventDefault(); // block browser menu
  e.stopPropagation(); // prevent opening the desktop menu

  targetFile = fileEl;
  openFileMenu(e.clientX, e.clientY);
});

// Keep menu open if right-clicking the menu itself
fileMenu.addEventListener("contextmenu", (e) => e.preventDefault());

// Delete action
document.getElementById("FileDelete").addEventListener("click", () => {
  if (!targetFile) return;
  targetFile.remove();
  syncFileNames(); // update localStorage
  closeFileMenu();
  document.getElementById("2").src = "icons8-recycle-bin-50.png";
});

// Click/tap outside or Esc closes the file menu
document.addEventListener("pointerdown", (e) => {
  if (fileMenu.classList.contains("show") && !fileMenu.contains(e.target)) {
    closeFileMenu();
  }
});
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") closeFileMenu();
});
// create a file end's here

// --- Brave Search Window Functionality ---
const braveIcon = document.getElementById("3");
braveIcon.addEventListener("dblclick", () => {
  document.getElementById("searchWindow").style.display = "block";
  brave.style.display = "block";
});

braveIcon.addEventListener("click", () => {
  // You can use a short timeout if you want to prevent accidental multiple openings:
  setTimeout(() => {
    document.getElementById("searchWindow").style.display = "block";
  }, 100);
});

// Close the search window when the user clicks the close icon
document.getElementById("search-close").addEventListener("click", () => {
  document.getElementById("searchWindow").style.display = "none";
  brave.style.display = "none";
});

// Optional: If you want to force all result links (after the search loads)
// to open in the same window even if Google CSE adds a target attribute, you can delegate:
document.addEventListener("click", function (e) {
  // Check if the clicked element is a link within the search window
  if (
    e.target.tagName.toLowerCase() === "a" &&
    e.target.closest("#searchWindow")
  ) {
    e.preventDefault();
    // Open the link in the same window (set window.location)
    window.location.href = e.target.href;
  }
});
//  Auto-complete positioning for the mini ("Brave") window
const searchWin = document.getElementById("searchWindow");

function repositionSuggestionBox() {
  // 1. Find the table. Google regenerates it every time you type,
  //    so we query each time.
  const suggest = document.querySelector("table.gsc-completion-container");
  if (!suggest) return;

  // 2. Move it *inside* the Brave window the first time we see it.
  if (!searchWin.contains(suggest)) {
    searchWin.appendChild(suggest);
    // Let it break out of the window’s padding / overflow:
    suggest.style.position = "absolute";
    suggest.style.zIndex = "99999";
  }

  // 3. Re-calculate where it should sit.
  const input = searchWin.querySelector("input.gsc-input");
  if (!input) return;

  const iRect = input.getBoundingClientRect(); // input relative to viewport
  const wRect = searchWin.getBoundingClientRect(); // window …
  const left = iRect.left - wRect.left; // -> convert to window coords
  const top = iRect.bottom - wRect.top;

  suggest.style.left = left + "px";
  suggest.style.top = top + "px";
  suggest.style.width = iRect.width + "px";
}

// a)  Observe DOM mutations so we know when the table appears.
new MutationObserver(repositionSuggestionBox).observe(document.body, {
  childList: true,
  subtree: true,
});

// b)  Typing in the search box.
document.addEventListener("keyup", repositionSuggestionBox);

// c)  Whenever you drag / resize your Brave window,
//     simply call `repositionSuggestionBox()` at the end of that logic.
//     Example (if you already have a pointer-move handler):
window.addEventListener("pointerup", repositionSuggestionBox);

// d)  Run once when the window first opens (small timeout so CSE can build its DOM):
document.getElementById("brave").addEventListener("dblclick", () => {
  setTimeout(repositionSuggestionBox, 200);
});

