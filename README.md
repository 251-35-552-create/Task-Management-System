# Student Task & Reminder Manager — Section A2

A desktop task manager built with Electron, plain HTML, CSS and JavaScript.

## Requirements
- Node.js and npm
- Windows, macOS or Linux

## Run
1. Open this folder in VS Code.
2. Open a terminal in this folder.
3. Install dependencies:
   ```bash
   npm install
   ```
4. Start the app:
   ```bash
   npm start
   ```

On Windows PowerShell, if `npm.ps1` is blocked, use a Command Prompt terminal in VS Code instead.

## Features
- Dashboard with task title, due date, priority and status.
- All / Pending / Completed filters and text search.
- Add Task in a separate window; title and due date are validated.
- Task Details and Edit Task in separate windows.
- Mark Pending tasks Completed.
- Delete with a native confirmation dialog.
- Generated task IDs.
- JSON persistence in Electron's user data folder; data remains after closing the app.
- Main process owns data and IPC handlers.
- Preload exposes a limited `taskAPI`; `ipcRenderer` is never exposed to renderer code.
- Child windows are reused when the same child window is already open.

## Architecture
- `main.js`: Main process, BrowserWindows, menu, app lifecycle, validation, JSON data and IPC handlers.
- `preload.js`: secure `contextBridge` API.
- `renderer/`: HTML, CSS and plain JavaScript user interface.
- `data/`: reserved for project data; runtime task data is stored in `app.getPath('userData')/tasks.json`.

## Security
All BrowserWindows use `nodeIntegration: false`, `contextIsolation: true`, and a preload script.

## Completion test
1. Add at least five tasks with different due dates and priorities.
2. Select Pending and verify only pending tasks appear.
3. Select Completed and verify completed tasks appear.
4. Open Task Details.
5. Edit a task and verify the dashboard refreshes.
6. Mark a pending task Completed.
7. Delete a task and confirm the dialog.
8. Close and reopen the app; verify the remaining tasks persist.
