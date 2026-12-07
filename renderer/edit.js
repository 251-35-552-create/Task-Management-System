const $ = id => document.getElementById(id);
const params = new URLSearchParams(location.search);
let taskId = params.get('id');

async function fillForm(id) {
  taskId = id;
  const task = await window.taskAPI.getTask(taskId);
  if (!task) { $('errorMessage').textContent = 'Task not found.'; return; }
  $('title').value = task.title;
  $('description').value = task.description || '';
  $('category').value = task.category || '';
  $('dueDate').value = task.dueDate;
  $('priority').value = task.priority;
  $('status').value = task.status;
}
window.taskAPI.onTaskLoad(fillForm);
fillForm(taskId);

$('taskForm').addEventListener('submit', async event => {
  event.preventDefault();
  const task = { title: $('title').value, description: $('description').value, category: $('category').value || 'Personal', dueDate: $('dueDate').value, priority: $('priority').value, status: $('status').value };
  try { await window.taskAPI.updateTask(taskId, task); window.close(); }
  catch (error) { $('errorMessage').textContent = error.message || 'Could not update task.'; }
});
$('cancelBtn').addEventListener('click', () => window.close());
