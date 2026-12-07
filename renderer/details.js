const params = new URLSearchParams(location.search);
let taskId = params.get('id');
const list = document.getElementById('detailList');

function addItem(label, value, full = false) {
  const item = document.createElement('div');
  item.className = `detail-item${full ? ' full' : ''}`;
  const name = document.createElement('div'); name.className = 'detail-label'; name.textContent = label;
  const content = document.createElement('div'); content.className = 'detail-value'; content.textContent = value || '—';
  item.append(name, content); list.appendChild(item);
}
async function showTask(id) {
  taskId = id;
  const task = await window.taskAPI.getTask(taskId);
  list.innerHTML = '';
  if (!task) { addItem('Information', 'Task not found.', true); return; }
  addItem('Task ID', task.id, true);
  addItem('Title', task.title, true);
  addItem('Description', task.description, true);
  addItem('Course / Category', task.category);
  addItem('Due date', task.dueDate);
  addItem('Priority', task.priority);
  addItem('Status', task.status);
  addItem('Created', new Date(task.createdAt).toLocaleString());
  addItem('Last updated', new Date(task.updatedAt).toLocaleString());
}
window.taskAPI.onTaskLoad(showTask);
showTask(taskId);
document.getElementById('closeBtn').addEventListener('click', () => window.close());
document.getElementById('editBtn').addEventListener('click', () => window.taskAPI.openEditWindow(taskId));
