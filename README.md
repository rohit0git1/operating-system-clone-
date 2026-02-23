# 🖥️ OS with Vanilla JS

A browser-based **desktop operating system simulation** built entirely with vanilla JavaScript, HTML, and SCSS — no frameworks, no dependencies.

![Screenshot](Screenshot%202025-08-24%20174751.png)

---

## ✨ Features

| Feature | Description |
|---|---|
| 🗂️ **Desktop Icons** | This PC, Recycle Bin, Brave, Folder, File, VS Code icons on the desktop |
| 📁 **Folder Management** | Create, rename, open, and delete folders with per-folder file storage |
| 📝 **Notepad / File Editor** | Create, rename, edit, and delete text files with a built-in Notepad window |
| 🗑️ **Recycle Bin** | Deleted files update the recycle bin icon state |
| 🪟 **Window Manager** | Draggable, resizable, minimizable, and maximizable app windows |
| 🔍 **Google Search** | Integrated Google Custom Search inside a dedicated browser window |
| 🖼️ **Wallpaper Changer** | Cycle through multiple wallpapers via the right-click desktop menu |
| ☀️ **Brightness Control** | Overlay-based brightness slider in the widget panel |
| 🔊 **Volume Slider** | Visual volume control in the widget panel |
| 📶 **Toggle Widgets** | Wi-Fi, Bluetooth, and Hotspot toggle buttons with persistent state |
| 🕐 **Live Clock & Date** | Real-time clock (HH:MM:SS) and full date displayed in the taskbar |
| 💾 **Persistence** | All files, folders, wallpaper, brightness, and toggle states are saved in `localStorage` |
| 🖱️ **Context Menus** | Right-click menu on the desktop and on user-created icons |
| 🌙 **Dark Wallpaper Support** | Includes Windows 11-style light and dark wallpaper options |

---

## 🛠️ Tech Stack

- **HTML5** — semantic markup and dynamic DOM structure
- **CSS3 / SCSS** — custom styling, animations, and responsive layout
- **Vanilla JavaScript (ES6+)** — all logic with zero dependencies
- **localStorage API** — client-side data persistence

---

## 🚀 Getting Started

No build step or package manager is required.

### Prerequisites

- Any modern web browser (Chrome, Firefox, Edge, Brave, etc.)

### Run Locally

1. **Clone the repository**

   ```bash
   git clone https://github.com/rohitrajak2004/OS-with-vanila-JS.git
   cd OS-with-vanila-JS
   ```

2. **Open `index.html` in your browser**

   ```bash
   # Option 1 – just open the file directly
   open index.html

   # Option 2 – use a local dev server (e.g. VS Code Live Server extension)
   # Right-click index.html → "Open with Live Server"
   ```

That's it — no `npm install`, no build, no server required.

---

## 🎮 How to Use

Once you open `index.html` in a browser you are dropped straight into a simulated desktop. Here is everything you can do:

### 🖱️ Desktop

| Action | How |
|---|---|
| Open an app | **Double-click** any desktop icon |
| Open the desktop context menu | **Right-click** on an empty area of the desktop |
| Create a new folder | Right-click → **Create Folder** |
| Create a new text file | Right-click → **Create File** |
| Change the wallpaper | Right-click → **Change Wallpaper** (cycles through 5 backgrounds) |
| Refresh the desktop | Right-click → **Refresh** |

### 🪟 Windows

| Action | How |
|---|---|
| Move a window | **Drag** the title bar |
| Resize a window | **Drag** any edge or corner handle |
| Minimize | Click the **−** button in the title bar |
| Maximize / Restore | Click the **□** button in the title bar |
| Close | Click the **✕** button in the title bar |
| Re-open a minimized window | Click its icon in the **taskbar** |

### 📁 Folders

| Action | How |
|---|---|
| Open a folder | **Double-click** the folder icon |
| Rename a folder | Click the folder name label and type a new name, then press **Enter** |
| Create a file inside a folder | Open the folder window → click **New File** |
| Delete a folder | **Right-click** the folder icon → **Delete** |

### 📝 Files (Notepad)

| Action | How |
|---|---|
| Open a file | **Double-click** the file icon |
| Edit content | Click inside the Notepad window and type — content saves automatically |
| Rename a file | Click the file name label on the desktop and type, then press **Enter** |
| Delete a file | **Right-click** the file icon → **Delete** |

### 🔍 Brave Browser (Google Search)

Double-click the **Brave** icon (or click it in the taskbar) to open a built-in Google Search window.

### 🎛️ Widget Panel

Click the **↑ arrow** in the taskbar to slide up the quick-settings panel:

| Control | What it does |
|---|---|
| Wi-Fi / Bluetooth / Hotspot icons | Toggle on/off (state is remembered across sessions) |
| ☀️ Brightness slider | Dims or brightens the entire screen |
| 🔊 Volume slider | Visual volume control |

### ⏰ Taskbar

The right side of the taskbar always shows the **live clock** (HH : MM : SS) and the current **date**.

---

## 📂 Project Structure

```
OS-with-vanila-JS/
├── index.html          # Main HTML shell
├── os.js               # All application logic (windows, files, folders, desktop)
├── style.scss          # SCSS source styles
├── style.css           # Compiled CSS
├── *.png / *.jpg       # Icons and wallpaper assets
└── README.md
```

---

## 🖥️ Demo

### Desktop & Taskbar
![Desktop](Screenshot%202025-08-23%20164713.png)

### Widget Panel & Context Menu
![Widget](Screenshot%202025-08-24%20174751.png)

---

## 🤝 Contributing

Contributions are welcome! To contribute:

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit your changes: `git commit -m "Add your feature"`
4. Push to the branch: `git push origin feature/your-feature`
5. Open a Pull Request

Please keep changes focused and ensure the project still works in a plain browser without a build step.

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

---

<p align="center">
  Made with ❤️ using pure HTML, CSS & JavaScript
</p>
