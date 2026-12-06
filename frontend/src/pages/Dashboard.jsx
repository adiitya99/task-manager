import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../services/api';

function Dashboard() {
  const navigate = useNavigate();

  const [tasks, setTasks] = useState([]);
  const [newTask, setNewTask] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const fetchTasks = async () => {
    try {
      setError('');
      const response = await API.get('/tasks');
      setTasks(response.data);
    } catch (err) {
      if (err.response?.status === 401) {
        handleLogout();
        return;
      }
      setError(err.response?.data?.message || 'Could not load tasks');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const addTask = async (e) => {
    e.preventDefault();
    if (!newTask.trim()) return;

    try {
      setSaving(true);
      setError('');
      const response = await API.post('/tasks', { title: newTask.trim() });
      setTasks((previous) => [response.data.task, ...previous]);
      setNewTask('');
      setFilter('all');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not add task');
    } finally {
      setSaving(false);
    }
  };

  const toggleTask = async (task) => {
    try {
      setError('');
      const response = await API.put(`/tasks/${task._id}`, {
        completed: !task.completed
      });
      setTasks((previous) =>
        previous.map((item) =>
          item._id === task._id ? response.data.task : item
        )
      );
    } catch (err) {
      setError(err.response?.data?.message || 'Could not update task');
    }
  };

  const deleteTask = async (id) => {
    try {
      setError('');
      await API.delete(`/tasks/${id}`);
      setTasks((previous) => previous.filter((task) => task._id !== id));
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete task');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const completedCount = tasks.filter((task) => task.completed).length;
  const pendingCount = tasks.length - completedCount;
  const progress = tasks.length
    ? Math.round((completedCount / tasks.length) * 100)
    : 0;

  const filteredTasks = tasks.filter((task) => {
    const matchesFilter =
      filter === 'all' ||
      (filter === 'pending' && !task.completed) ||
      (filter === 'completed' && task.completed);

    return (
      matchesFilter &&
      task.title.toLowerCase().includes(search.toLowerCase())
    );
  });

  const firstName = user.name?.trim().split(' ')[0] || 'there';

  return (
    <div className="dashboard">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">t.</div>
          <span>taskmate</span>
        </div>

        <div className="sidebar-section">
          <span className="sidebar-label">WORKSPACE</span>

          <nav className="sidebar-nav">
            <button
              className={filter === 'all' ? 'nav-item active' : 'nav-item'}
              onClick={() => setFilter('all')}
            >
              <span className="nav-symbol">▦</span>
              <span>Overview</span>
            </button>

            <button
              className={filter === 'pending' ? 'nav-item active' : 'nav-item'}
              onClick={() => setFilter('pending')}
            >
              <span className="nav-symbol">◷</span>
              <span>My tasks</span>
              <span className="nav-count">{pendingCount}</span>
            </button>

            <button
              className={filter === 'completed' ? 'nav-item active' : 'nav-item'}
              onClick={() => setFilter('completed')}
            >
              <span className="nav-symbol">✓</span>
              <span>Completed</span>
            </button>
          </nav>
        </div>

        <div className="sidebar-bottom">
          <div className="sidebar-user">
            <div className="user-avatar">
              {firstName.charAt(0).toUpperCase()}
            </div>
            <div className="user-details">
              <strong>{user.name || 'User'}</strong>
              <span>Personal workspace</span>
            </div>
          </div>

          <button className="logout-btn" onClick={handleLogout}>
            <span>↗</span>
            Log out
          </button>
        </div>
      </aside>

      <main className="dashboard-main">
        <header className="topbar">
          <div className="breadcrumb">
            Workspace <span>/</span> Overview
          </div>
          <div className="topbar-date">PERSONAL WORKSPACE</div>
        </header>

        <div className="dashboard-container">
          <section className="welcome-section">
            <div>
              <span className="welcome-tag">YOUR WORKSPACE</span>
              <h1>Welcome back, {firstName}.</h1>
              <p>Here's what's happening with your tasks.</p>
            </div>
            <div className="welcome-date">
              <span className="date-dot" />
              <span>All your work, in one place</span>
            </div>
          </section>

          {error && (
            <div className="error-message">
              <span>{error}</span>
              <button onClick={() => setError('')} aria-label="Dismiss error">
                ×
              </button>
            </div>
          )}

          <section className="overview-grid">
            <div className="overview-card">
              <span className="overview-label">TOTAL TASKS</span>
              <div className="overview-value">{tasks.length}</div>
              <span className="overview-note">Across your workspace</span>
            </div>

            <div className="overview-card">
              <span className="overview-label">TO DO</span>
              <div className="overview-value">{pendingCount}</div>
              <span className="overview-note">Still on your list</span>
            </div>

            <div className="overview-card">
              <span className="overview-label">COMPLETED</span>
              <div className="overview-value">{completedCount}</div>
              <span className="overview-note">Tasks you've finished</span>
            </div>

            <div className="overview-card progress-overview">
              <div className="progress-card-heading">
                <span className="overview-label">OVERALL PROGRESS</span>
                <strong>{progress}%</strong>
              </div>
              <div className="progress-track">
                <div
                  className="progress-fill"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <span className="overview-note">
                {tasks.length === 0
                  ? 'Your progress starts here'
                  : `${completedCount} out of ${tasks.length} completed`}
              </span>
            </div>
          </section>

          <section className="task-section">
            <div className="task-section-heading">
              <div>
                <span className="section-eyebrow">YOUR LIST</span>
                <h2>My tasks</h2>
                <p>Keep track of what needs to get done.</p>
              </div>
              <span className="task-total">
                {tasks.length} {tasks.length === 1 ? 'task' : 'tasks'}
              </span>
            </div>

            <form className="task-input" onSubmit={addTask}>
              <span className="input-plus">＋</span>
              <input
                type="text"
                placeholder="Add a task to your list..."
                value={newTask}
                onChange={(e) => setNewTask(e.target.value)}
                maxLength={200}
              />
              <button type="submit" disabled={saving || !newTask.trim()}>
                {saving ? 'Adding...' : 'Add task'}
              </button>
            </form>

            <div className="task-toolbar">
              <div className="filter-tabs">
                {['all', 'pending', 'completed'].map((item) => (
                  <button
                    key={item}
                    className={
                      filter === item ? 'filter-tab selected' : 'filter-tab'
                    }
                    onClick={() => setFilter(item)}
                    type="button"
                  >
                    {item === 'all'
                      ? 'All'
                      : item === 'pending'
                        ? 'To do'
                        : 'Completed'}
                    {item === 'all' && (
                      <span className="filter-count">{tasks.length}</span>
                    )}
                  </button>
                ))}
              </div>

              <div className="search-box">
                <span>⌕</span>
                <input
                  type="search"
                  placeholder="Search tasks"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </div>
            </div>

            {loading ? (
              <div className="empty-state">
                <div className="loading-spinner" />
                <p>Loading tasks...</p>
              </div>
            ) : filteredTasks.length > 0 ? (
              <div className="task-list">
                {filteredTasks.map((task) => (
                  <div className="task-item" key={task._id}>
                    <label className="task-checkbox">
                      <input
                        type="checkbox"
                        checked={task.completed}
                        onChange={() => toggleTask(task)}
                      />
                      <span className="custom-checkbox">
                        {task.completed ? '✓' : ''}
                      </span>
                    </label>

                    <span
                      className={
                        task.completed
                          ? 'task-title completed'
                          : 'task-title'
                      }
                    >
                      {task.title}
                    </span>

                    <span
                      className={
                        task.completed
                          ? 'task-status status-completed'
                          : 'task-status status-pending'
                      }
                    >
                      {task.completed ? 'Done' : 'To do'}
                    </span>

                    <button
                      className="delete-btn"
                      onClick={() => deleteTask(task._id)}
                      aria-label={`Delete ${task.title}`}
                      title="Delete task"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <div className="empty-icon">
                  {search ? '⌕' : filter === 'completed' ? '✓' : '—'}
                </div>
                <h3>
                  {search
                    ? 'No matching tasks'
                    : filter === 'completed'
                      ? 'No completed tasks yet'
                      : filter === 'pending'
                        ? "You're all caught up"
                        : 'Your list is empty'}
                </h3>
                <p>
                  {search
                    ? 'Try another search term.'
                    : filter === 'all'
                      ? 'Add your first task using the field above.'
                      : 'Tasks will show up here when they match this filter.'}
                </p>
              </div>
            )}
          </section>

          <footer className="dashboard-footer">
            <span>taskmate</span>
            <span>Simple tools. Clear focus.</span>
          </footer>
        </div>
      </main>
    </div>
  );
}

export default Dashboard;

