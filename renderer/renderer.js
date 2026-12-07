const $ = (id) => document.getElementById(id);
let allTasks = [];

async function loadTasks() {
  try {
    allTasks = await window.taskAPI.getAllTasks();
    renderDashboard();
  } catch (error) {
    alert(error.message || 'Could not load tasks.');
  }
}

function formatDate(date) {
  if (!date) return '—';
  return new Date(`${date}T00:00:00`).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
}

function renderDashboard() {
  const today = new Date().toISOString().slice(0, 10);
  $('totalCount').textContent = allTasks.length;
  $('pendingCount').textContent = allTasks.filter(t => t.status === 'Pending').length;
  $('completedCount').textContent = allTasks.filter(t => t.status === 'Completed').length;
  $('todayCount').textContent = allTasks.filter(t => t.dueDate === today && t.status === 'Pending').length;

  const status = $('statusFilter').value;
  const search = $('searchInput').value.trim().toLowerCase();
  const filtered = allTasks.filter(task => (status === 'All' || task.status === status) &&
    (`${task.title} ${task.description} ${task.category}`.toLowerCase().includes(search)));
  const tbody = $('taskTableBody');
  tbody.innerHTML = '';

  filtered.forEach(task => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><div class="task-title"></div><div class="task-category"></div></td>
      <td>${formatDate(task.dueDate)}</td>
      <td><span class="pill priority-${task.priority}">${task.priority}</span></td>
      <td><span class="pill status-${task.status}">${task.status}</span></td>
      <td><div class="action-group">
        <button class="small-btn" data-action="details">View</button>
        <button class="small-btn" data-action="edit">Edit</button>
        ${task.status === 'Pending' ? '<button class="small-btn" data-action="complete">Complete</button>' : ''}
        <button class="small-btn danger" data-action="delete">Delete</button>
      </div></td>`;
    tr.querySelector('.task-title').textContent = task.title;
    tr.querySelector('.task-category').textContent = task.category || 'Uncategorized';
    tr.querySelectorAll('button').forEach(button => {
      button.addEventListener('click', async () => {
        const action = button.dataset.action;
        if (action === 'details') window.taskAPI.openDetailsWindow(task.id);
        if (action === 'edit') window.taskAPI.openEditWindow(task.id);
        if (action === 'complete') {
          try { await window.taskAPI.completeTask(task.id); } catch (e) { alert(e.message); }
        }
        if (action === 'delete') {
          try { await window.taskAPI.deleteTask(task.id); } catch (e) { alert(e.message); }
        }
      });
    });
    tbody.appendChild(tr);
  });

  $('emptyState').style.display = filtered.length ? 'none' : 'block';
  $('taskTableBody').parentElement.style.display = filtered.length ? 'table' : 'none';
}

$('addTaskBtn').addEventListener('click', () => window.taskAPI.openAddWindow());
$('emptyAddBtn').addEventListener('click', () => window.taskAPI.openAddWindow());
$('statusFilter').addEventListener('change', renderDashboard);
$('searchInput').addEventListener('input', renderDashboard);
window.taskAPI.onTasksChanged(loadTasks);
loadTasks();
