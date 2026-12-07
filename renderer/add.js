const $ = id => document.getElementById(id);
$('taskForm').addEventListener('submit', async event => {
  event.preventDefault();
  $('errorMessage').textContent = '';
  const task = {
    title: $('title').value,
    description: $('description').value,
    category: $('category').value || 'Personal',
    dueDate: $('dueDate').value,
    priority: $('priority').value,
    status: $('status').value
  };
  if (!task.title.trim()) { $('errorMessage').textContent = 'Please enter a task title.'; return; }
  if (!task.dueDate) { $('errorMessage').textContent = 'Please select a due date.'; return; }
  try {
    await window.taskAPI.addTask(task);
    window.close();
  } catch (error) { $('errorMessage').textContent = error.message || 'Could not save task.'; }
});
$('cancelBtn').addEventListener('click', () => window.close());
