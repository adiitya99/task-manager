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

  const user = JSON.parse(localStorage.getItem('user') || '{}');

  // Fetch tasks from MongoDB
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

  // Add a task
  const addTask = async (e) => {
    e.preventDefault();

    if (!newTask.trim()) return;

    try {
      setSaving(true);
      setError('');

      const response = await API.post('/tasks', {
        title: newTask.trim()
      });

      setTasks((previous) => [response.data.task, ...previous]);
      setNewTask('');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not add task');
    } finally {
      setSaving(false);
    }
  };

  // Mark task as completed or pending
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

  // Delete a task
  const deleteTask = async (id) => {
    try {
      setError('');

      await API.delete(`/tasks/${id}`);

      setTasks((previous) =>
        previous.filter((task) => task._id !== id)
      );
    } catch (err) {
      setError(err.response?.data?.message || 'Could not delete task');
    }
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  const completedCount = tasks.filter((task) => task.completed).length;
  const pendingCount = tasks.length - completedCount;

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div>
          <h1>Task Manager</h1>
          <p>Welcome, {user.name || 'User'}!</p>
        </div>

        <button className="logout-btn" onClick={handleLogout}>
          Logout
        </button>
      </header>

      <main className="dashboard-container">
        <section className="stats">
          <div className="stat-card">
            <h2>{tasks.length}</h2>
            <p>Total Tasks</p>
          </div>

          <div className="stat-card">
            <h2>{pendingCount}</h2>
            <p>Pending</p>
          </div>

          <div className="stat-card">
            <h2>{completedCount}</h2>
            <p>Completed</p>
          </div>
        </section>

        <section className="task-section">
          <h2>My Daily Tasks</h2>

          <form className="task-input" onSubmit={addTask}>
            <input
              type="text"
              placeholder="Enter a new task..."
              value={newTask}
              onChange={(e) => setNewTask(e.target.value)}
            />

            <button type="submit" disabled={saving || !newTask.trim()}>
              {saving ? 'Adding...' : 'Add Task'}
            </button>
          </form>

          {error && <p className="error-message">{error}</p>}

          {loading ? (
            <p>Loading your tasks...</p>
          ) : (
            <div className="task-list">
              {tasks.map((task) => (
                <div className="task-item" key={task._id}>
                  <input
                    type="checkbox"
                    checked={task.completed}
                    onChange={() => toggleTask(task)}
                  />

                  <span className={task.completed ? 'completed' : ''}>
                    {task.title}
                  </span>

                  <button
                    className="delete-btn"
                    onClick={() => deleteTask(task._id)}
                  >
                    Delete
                  </button>
                </div>
              ))}

              {tasks.length === 0 && (
                <p className="empty-message">
                  No tasks yet. Add your first task!
                </p>
              )}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default Dashboard;
