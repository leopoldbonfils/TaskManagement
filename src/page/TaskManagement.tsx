import React, { useState, useMemo, useEffect } from 'react';
import './TaskManagement.css';

// Types
interface Task {
  id: number;
  text: string;
  completed: boolean;
  createdAt: Date;
}

type FilterType = 'all' | 'pending' | 'completed';

// TaskManagement Page
const TaskManagement: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>([
    { id: 1, text: 'Finish assignment', completed: true, createdAt: new Date() },
    { id: 2, text: 'Add course', completed: false, createdAt: new Date() },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [filter, setFilter] = useState<FilterType>('all');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editValue, setEditValue] = useState('');
  const [isDark, setIsDark] = useState(() => {
    return document.documentElement.getAttribute('data-theme') === 'dark';
  });

  // Sync theme with <html> data-theme attribute
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  // Derived state
  const filteredTasks = useMemo(() => {
    switch (filter) {
      case 'pending':   return tasks.filter(t => !t.completed);
      case 'completed': return tasks.filter(t => t.completed);
      default:          return tasks;
    }
  }, [tasks, filter]);

  const stats = useMemo(() => ({
    total:     tasks.length,
    pending:   tasks.filter(t => !t.completed).length,
    completed: tasks.filter(t => t.completed).length,
  }), [tasks]);

  // Handlers
  const handleAddTask = () => {
    const trimmed = inputValue.trim();
    if (!trimmed) return;
    setTasks(prev => [
      ...prev,
      { id: Date.now(), text: trimmed, completed: false, createdAt: new Date() },
    ]);
    setInputValue('');
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') handleAddTask();
  };

  const handleToggle = (id: number) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const handleDelete = (id: number) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  const handleClearCompleted = () => {
    setTasks(prev => prev.filter(t => !t.completed));
  };

  const handleStartEdit = (task: Task) => {
    setEditingId(task.id);
    setEditValue(task.text);
  };

  const handleSaveEdit = (id: number) => {
    const trimmed = editValue.trim();
    if (trimmed) {
      setTasks(prev => prev.map(t => t.id === id ? { ...t, text: trimmed } : t));
    }
    setEditingId(null);
  };

  const handleEditKeyDown = (e: React.KeyboardEvent, id: number) => {
    if (e.key === 'Enter') handleSaveEdit(id);
    if (e.key === 'Escape') setEditingId(null);
  };

  return (
    <div className="tm-page">
      {/* Header */}
      <header className="tm-header">
        {/* Theme Toggle Switch */}
        <button
          id="theme-toggle"
          className={`toggle-track${isDark ? ' dark' : ''}`}
          onClick={() => setIsDark(d => !d)}
          title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        >
          <span className="toggle-thumb" />
          <span className="toggle-label">
            {isDark ? 'Dark' : 'Light'}
          </span>
        </button>
      </header>

      {/* Main */}
      <main className="tm-main">
        {/* Stats Row */}
        <div className="stats-row">
          {[
            { label: 'Total',     value: stats.total,     color: 'var(--accent)'  },
            { label: 'Pending',   value: stats.pending,   color: 'var(--warning)' },
            { label: 'Completed', value: stats.completed, color: 'var(--success)' },
          ].map(s => (
            <div key={s.label} className="stat-card">
              <span className="stat-value" style={{ color: s.color }}>{s.value}</span>
              <span className="stat-label">{s.label}</span>
            </div>
          ))}
        </div>

        {/* Card */}
        <div className="tm-card">
          {/* Input Row */}
          <div className="input-row">
            <input
              id="task-input"
              type="text"
              placeholder="Add a new task…"
              value={inputValue}
              onChange={e => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              className="task-input"
            />
            <button id="add-task-btn" onClick={handleAddTask} className="add-btn">
              <span>+</span> Add Task
            </button>
          </div>

          {/* Filters */}
          <div className="filter-row">
            <div className="filter-group">
              {(['all', 'pending', 'completed'] as FilterType[]).map(f => (
                <button
                  key={f}
                  id={`filter-${f}`}
                  onClick={() => setFilter(f)}
                  className={`filter-btn${filter === f ? ' active' : ''}`}
                >
                  {f.charAt(0).toUpperCase() + f.slice(1)}
                </button>
              ))}
            </div>
            {stats.completed > 0 && (
              <button
                id="clear-completed-btn"
                onClick={handleClearCompleted}
                className="clear-btn"
              >
                Clear Completed
              </button>
            )}
          </div>

          {/* Divider */}
          <div className="divider" />

          {/* Task List */}
          <div className="task-list">
            {filteredTasks.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon"></div>
                <p className="empty-text">No tasks here yet!</p>
                <p className="empty-subtext">
                  {filter === 'all' ? 'Add a task above to get started.' : `No ${filter} tasks.`}
                </p>
              </div>
            ) : (
              filteredTasks.map(task => (
                <div
                  key={task.id}
                  className={`task-item${task.completed ? ' completed' : ''}`}
                >
                  {/* Text / Edit */}
                  {editingId === task.id ? (
                    <input
                      id={`edit-input-${task.id}`}
                      autoFocus
                      value={editValue}
                      onChange={e => setEditValue(e.target.value)}
                      onKeyDown={e => handleEditKeyDown(e, task.id)}
                      onBlur={() => handleSaveEdit(task.id)}
                      className="edit-input"
                    />
                  ) : (
                    <span className={`task-text${task.completed ? ' done' : ''}`}>
                      {task.text}
                    </span>
                  )}

                  {/* Badge */}
                  <span className={`badge${task.completed ? ' completed' : ' pending'}`}>
                    {task.completed ? 'COMPLETED' : 'PENDING'}
                  </span>

                  {/* Actions */}
                  <div className="task-actions">
                    {!task.completed && editingId !== task.id && (
                      <button
                        id={`complete-task-${task.id}`}
                        onClick={() => handleToggle(task.id)}
                        className="btn-complete"
                      >
                        Complete
                      </button>
                    )}
                    {task.completed && (
                      <button
                        id={`pending-task-${task.id}`}
                        onClick={() => handleToggle(task.id)}
                        className="btn-pending"
                      >
                        Mark Pending
                      </button>
                    )}
                    {editingId !== task.id && (
                      <button
                        id={`edit-task-${task.id}`}
                        onClick={() => handleStartEdit(task)}
                        className="btn-edit"
                      >
                        Edit
                      </button>
                    )}
                    <button
                      id={`delete-task-${task.id}`}
                      onClick={() => handleDelete(task.id)}
                      className="btn-delete"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </main>
    </div>
  );
};

export default TaskManagement;
