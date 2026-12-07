# Section A2 — Viva Questions and Answers

1. **What is Electron?** Electron is a framework for building desktop applications using web technologies and Chromium with Node.js.
2. **What is the Main Process?** It controls the application lifecycle, creates BrowserWindows, registers IPC handlers and manages local data.
3. **What is the Renderer Process?** It runs the user interface in a window using HTML, CSS and JavaScript.
4. **What is Preload?** A script that runs before renderer code and exposes a limited API between renderer and main process.
5. **Why use contextBridge?** It safely exposes selected functions without giving the renderer direct access to Node.js or Electron internals.
6. **Why is ipcRenderer not exposed directly?** Direct exposure would give renderer code too much privileged access.
7. **What is IPC?** Inter-Process Communication; it lets renderer and main processes exchange requests and results.
8. **Which IPC method is used for requests?** `ipcRenderer.invoke()` with `ipcMain.handle()`.
9. **Why use BrowserWindow?** It creates and manages desktop application windows.
10. **Why separate Add, Edit and Details windows?** Each task operation has a focused interface and demonstrates child-window management.
11. **How are duplicate child windows avoided?** A Map stores child windows by key; an existing window is focused instead of opening another copy.
12. **How is a Task ID generated?** The main process creates a unique ID using the current timestamp and a random suffix.
13. **Where are tasks stored?** In a JSON file under Electron's application user-data directory.
14. **Why store data in the main process?** It centralizes validation and file access and avoids exposing filesystem access to the renderer.
15. **What happens when a task is completed?** Its status changes from Pending to Completed, the JSON file is saved, and the dashboard is refreshed.
16. **How is deletion confirmed?** A native Electron dialog asks the user to confirm before the task is removed.
17. **What validation is performed?** A non-empty title and a valid due date are required.
18. **What does `nodeIntegration: false` do?** It prevents renderer pages from directly using Node.js APIs.
19. **What does `contextIsolation: true` do?** It isolates preload and page JavaScript contexts.
20. **How does the dashboard refresh?** The main process sends a `tasks:changed` event to windows after data changes.
