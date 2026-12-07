const { app, BrowserWindow, ipcMain, Menu, dialog } = require('electron');
const path = require('path');
const fs = require('fs');

let mainWindow;
const childWindows = new Map();
let tasks = [];

const dataFile = () => path.join(app.getPath('userData'), 'tasks.json');

function loadTasks() {
  try {
    const file = dataFile();
    if (!fs.existsSync(file)) {
      fs.mkdirSync(path.dirname(file), { recursive: true });
      fs.writeFileSync(file, '[]', 'utf8');
    }
    const parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
    tasks = Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error('Could not load tasks:', error);
    tasks = [];
  }
}

function saveTasks() {
  fs.mkdirSync(path.dirname(dataFile()), { recursive: true });
  fs.writeFileSync(dataFile(), JSON.stringify(tasks, null, 2), 'utf8');
}

function makeId() {
  return `TASK-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
}

function cleanTask(input) {
  const title = String(input.title || '').trim();
  const dueDate = String(input.dueDate || '').trim();
  if (!title) throw new Error('Task title is required.');
  if (!dueDate || !/^\d{4}-\d{2}-\d{2}$/.test(dueDate) || Number.isNaN(Date.parse(`${dueDate}T00:00:00`))) {
    throw new Error('Please provide a valid due date.');
  }
  const priority = ['Low', 'Medium', 'High'].includes(input.priority) ? input.priority : 'Medium';
  const status = ['Pending', 'Completed'].includes(input.status) ? input.status : 'Pending';
  return {
    title,
    description: String(input.description || '').trim(),
    category: String(input.category || 'Personal').trim() || 'Personal',
    dueDate,
    priority,
    status
  };
}

function notifyTasksChanged() {
  for (const win of BrowserWindow.getAllWindows()) {
    if (!win.isDestroyed() && win.webContents) win.webContents.send('tasks:changed');
  }
}

function createChildWindow(key, page, taskId = null) {
  const existing = childWindows.get(key);
  if (existing && !existing.isDestroyed()) {
    existing.focus();
    if (taskId) existing.webContents.send('task:load', taskId);
    return existing;
  }

  const win = new BrowserWindow({
    width: 620,
    height: 720,
    minWidth: 500,
    minHeight: 560,
    parent: mainWindow && !mainWindow.isDestroyed() ? mainWindow : undefined,
    show: false,
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true
    }
  });

  childWindows.set(key, win);
  win.loadFile(path.join(__dirname, 'renderer', page), taskId ? { query: { id: taskId } } : undefined);
  win.once('ready-to-show', () => win.show());
  win.on('closed', () => {
    if (childWindows.get(key) === win) childWindows.delete(key);
  });
  return win;
}

function createMainWindow() {
  mainWindow = new BrowserWindow({
    width: 1120,
    height: 760,
    minWidth: 850,
    minHeight: 600,
    show: false,
    title: 'Student Task & Reminder Manager',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      nodeIntegration: false,
      contextIsolation: true,
      sandbox: true
    }
  });
  mainWindow.loadFile(path.join(__dirname, 'renderer', 'index.html'));
  mainWindow.once('ready-to-show', () => mainWindow.show());
  mainWindow.on('closed', () => { mainWindow = null; });
}

function buildMenu() {
  const template = [
    {
      label: 'File',
      submenu: [
        { label: 'Add New Task', accelerator: 'Ctrl+N', click: () => createChildWindow('add', 'add.html') },
        { type: 'separator' },
        { role: 'quit' }
      ]
    },
    {
      label: 'Tasks',
      submenu: [
        { label: 'Refresh Dashboard', accelerator: 'F5', click: () => mainWindow?.webContents.send('tasks:changed') }
      ]
    },
    {
      label: 'Help',
      submenu: [
        { label: 'About', click: () => dialog.showMessageBox({ type: 'info', title: 'About', message: 'Student Task & Reminder Manager', detail: 'Section A2 - Built with Electron, HTML, CSS and JavaScript.' }) }
      ]
    }
  ];
  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

app.whenReady().then(() => {
  loadTasks();
  buildMenu();
  createMainWindow();

  ipcMain.handle('tasks:get-all', () => tasks);
  ipcMain.handle('tasks:get-one', (_event, id) => tasks.find(task => task.id === id) || null);

  ipcMain.handle('tasks:add', (_event, input) => {
    const validated = cleanTask(input || {});
    const task = { id: makeId(), ...validated, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() };
    tasks.unshift(task);
    saveTasks();
    notifyTasksChanged();
    return task;
  });

  ipcMain.handle('tasks:update', (_event, id, input) => {
    const index = tasks.findIndex(task => task.id === id);
    if (index < 0) throw new Error('Task not found.');
    const validated = cleanTask(input || {});
    tasks[index] = { ...tasks[index], ...validated, updatedAt: new Date().toISOString() };
    saveTasks();
    notifyTasksChanged();
    return tasks[index];
  });

  ipcMain.handle('tasks:complete', (_event, id) => {
    const task = tasks.find(item => item.id === id);
    if (!task) throw new Error('Task not found.');
    task.status = 'Completed';
    task.updatedAt = new Date().toISOString();
    saveTasks();
    notifyTasksChanged();
    return task;
  });

  ipcMain.handle('tasks:delete', async (_event, id) => {
    const task = tasks.find(item => item.id === id);
    if (!task) return false;
    const answer = await dialog.showMessageBox({
      type: 'warning',
      buttons: ['Delete', 'Cancel'],
      defaultId: 1,
      cancelId: 1,
      title: 'Confirm deletion',
      message: `Delete "${task.title}"?`,
      detail: 'This action cannot be undone.'
    });
    if (answer.response !== 0) return false;
    tasks = tasks.filter(item => item.id !== id);
    saveTasks();
    notifyTasksChanged();
    return true;
  });

  ipcMain.handle('window:open-add', () => { createChildWindow('add', 'add.html'); return true; });
  ipcMain.handle('window:open-details', (_event, id) => { createChildWindow(`details:${id}`, 'details.html', id); return true; });
  ipcMain.handle('window:open-edit', (_event, id) => { createChildWindow(`edit:${id}`, 'edit.html', id); return true; });

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createMainWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
