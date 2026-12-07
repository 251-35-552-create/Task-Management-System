const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('taskAPI', {
  getAllTasks: () => ipcRenderer.invoke('tasks:get-all'),
  getTask: (id) => ipcRenderer.invoke('tasks:get-one', id),
  addTask: (task) => ipcRenderer.invoke('tasks:add', task),
  updateTask: (id, task) => ipcRenderer.invoke('tasks:update', id, task),
  completeTask: (id) => ipcRenderer.invoke('tasks:complete', id),
  deleteTask: (id) => ipcRenderer.invoke('tasks:delete', id),
  openAddWindow: () => ipcRenderer.invoke('window:open-add'),
  openDetailsWindow: (id) => ipcRenderer.invoke('window:open-details', id),
  openEditWindow: (id) => ipcRenderer.invoke('window:open-edit', id),
  onTasksChanged: (callback) => {
    const listener = () => callback();
    ipcRenderer.on('tasks:changed', listener);
    return () => ipcRenderer.removeListener('tasks:changed', listener);
  },
  onTaskLoad: (callback) => {
    const listener = (_event, id) => callback(id);
    ipcRenderer.on('task:load', listener);
    return () => ipcRenderer.removeListener('task:load', listener);
  }
});
