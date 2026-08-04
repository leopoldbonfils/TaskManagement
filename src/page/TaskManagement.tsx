import React, { useState, useMemo, useEffect } from 'react';

// ─── Types ───────────────────────────────────────────────────────
interface Task {
  id: number;
  text: string;
  completed: boolean;
  createdAt: Date;
}

type FilterType = 'all' | 'pending' | 'completed';

// ─── TaskManagement Page ─────────────────────────────────────────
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

  // Sync theme toggle with <html> data-theme attribute
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
  }, [isDark]);

  // ── Derived state ──
  const filteredTasks = useMemo(() => {
    switch (filter) {
      case 'pending': return tasks.filter(t => !t.completed);
      case 'completed': return tasks.filter(t => t.completed);
      default: return tasks;
    }
  }, [tasks, filter]);

  const stats = useMemo(() => ({
    total: tasks.length,
    pending: tasks.filter(t => !t.completed).length,
    completed: tasks.filter(t => t.completed).length,
  }), [tasks]);

  // ── Handlers ──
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
    <div style={styles.page}>
      {/* ── Header ── */}
      <header style={styles.header}>
        <div />
        {/* ── Theme Toggle Switch ── */}
        <button
          id="theme-toggle"
          onClick={() => setIsDark(d => !d)}
          title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          style={{
            ...styles.toggleTrack,
            background: isDark ? 'var(--accent)' : 'var(--bg-filter)',
            border: isDark ? '1.5px solid var(--accent)' : '1.5px solid var(--border)',
          }}
        >
          <span style={{
            ...styles.toggleThumb,
            transform: isDark ? 'translateX(52px)' : 'translateX(0px)',
          }} />
          <span style={{
            ...styles.toggleLabel,
            marginLeft: isDark ? '10px' : 'auto',
            marginRight: isDark ? 'auto' : '10px',
            color: isDark ? 'rgba(255,255,255,0.9)' : 'var(--text-secondary)',
          }}>
            {isDark ? 'Dark' : 'Light'}
          </span>
        </button>
      </header>

      {/* ── Main ── */}
      <main style={styles.main}>
        {/* Stats Row */}
        <div style={styles.statsRow}>
          {[
            { label: 'Total', value: stats.total, color: 'var(--accent)' },
            { label: 'Pending', value: stats.pending, color: 'var(--warning)' },
            { label: 'Completed', value: stats.completed, color: 'var(--success)' },
          ].map(s => (
            <div key={s.label} style={styles.statCard}>
              <span style={{ ...styles.statValue, color: s.color }}>{s.value}</span>
              <span style={styles.statLabel}>{s.label}</span>
            </div>
          ))}
        </div>

        {/* Card */}
        <div style={styles.card}>
          {/* Input Row */}
          <div style={styles.inputRow}>
            <input
              id="task-input"
              type="text"
              placeholder="Add a new task…"
              value={inputValue}
              onChange={e => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              style={styles.input}
            />
            <button id="add-task-btn" onClick={handleAddTask} style={styles.addBtn}>
              <span>+</span> Add Task
            </button>
          </div>

          {/* Filters */}
          <div style={styles.filterRow}>
            <div style={styles.filterGroup}>
              {(['all', 'pending', 'completed'] as FilterType[]).map(f => (
                <button
                  key={f}
                  id={`filter-${f}`}
                  onClick={() => setFilter(f)}
                  style={{
                    ...styles.filterBtn,
                    ...(filter === f ? styles.filterBtnActive : {}),
                  }}
                >
                  {f.charAt(0).toUpperCase() + f.slice(1)}
                </button>
              ))}
            </div>
            {stats.completed > 0 && (
              <button
                id="clear-completed-btn"
                onClick={handleClearCompleted}
                style={styles.clearBtn}
              >
                Clear Completed
              </button>
            )}
          </div>

          {/* Divider */}
          <div style={styles.divider} />

          {/* Task List */}
          <div style={styles.taskList}>
            {filteredTasks.length === 0 ? (
              <div style={styles.emptyState}>
                <div style={styles.emptyIcon}>📋</div>
                <p style={styles.emptyText}>No tasks here yet!</p>
                <p style={styles.emptySubtext}>
                  {filter === 'all' ? 'Add a task above to get started.' : `No ${filter} tasks.`}
                </p>
              </div>
            ) : (
              filteredTasks.map(task => (
                <div
                  key={task.id}
                  style={{
                    ...styles.taskItem,
                    ...(task.completed ? styles.taskItemCompleted : {}),
                  }}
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
                      style={styles.editInput}
                    />
                  ) : (
                    <span
                      style={{
                        ...styles.taskText,
                        ...(task.completed ? styles.taskTextDone : {}),
                      }}
                    >
                      {task.text}
                    </span>
                  )}

                  {/* Badge */}
                  <span
                    style={{
                      ...styles.badge,
                      ...(task.completed ? styles.badgeCompleted : styles.badgePending),
                    }}
                  >
                    {task.completed ? 'COMPLETED' : 'PENDING'}
                  </span>

                  {/* Actions */}
                  <div style={styles.taskActions}>
                    {!task.completed && editingId !== task.id && (
                      <button
                        id={`complete-task-${task.id}`}
                        onClick={() => handleToggle(task.id)}
                        style={styles.btnComplete}
                      >
                        Complete
                      </button>
                    )}
                    {task.completed && (
                      <button
                        id={`pending-task-${task.id}`}
                        onClick={() => handleToggle(task.id)}
                        style={styles.btnPending}
                      >
                        Mark Pending
                      </button>
                    )}
                    {editingId !== task.id && (
                      <button
                        id={`edit-task-${task.id}`}
                        onClick={() => handleStartEdit(task)}
                        style={styles.btnEdit}
                      >
                        Edit
                      </button>
                    )}
                    <button
                      id={`delete-task-${task.id}`}
                      onClick={() => handleDelete(task.id)}
                      style={styles.btnDelete}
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

// ─── Inline Styles ───────────────────────────────────────────────
const styles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: '100vh',
    background: 'var(--bg-body)',
    transition: 'background 0.2s ease',
    display: 'flex',
    flexDirection: 'column',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '16px 32px',
    background: 'var(--bg-card)',
    borderBottom: '1px solid var(--border)',
    boxShadow: 'var(--shadow-sm)',
  },
  headerLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
  },
  logoMark: {
    width: '36px',
    height: '36px',
    borderRadius: '10px',
    background: 'var(--accent)',
    color: '#fff',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontWeight: 700,
    fontSize: '18px',
  },
  logoText: {
    fontSize: '20px',
    fontWeight: 700,
    color: 'var(--text-primary)',
    letterSpacing: '-0.5px',
  },
  toggleTrack: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    width: '110px',
    height: '38px',
    borderRadius: '999px',
    cursor: 'pointer',
    outline: 'none',
    padding: '0 6px',
    transition: 'background 0.3s ease, border-color 0.3s ease',
    overflow: 'hidden',
  },
  toggleThumb: {
    position: 'absolute',
    width: '30px',
    height: '30px',
    borderRadius: '50%',
    background: '#ffffff',
    boxShadow: '0 2px 6px rgba(0,0,0,0.25)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '14px',
    transition: 'transform 0.3s cubic-bezier(0.34,1.56,0.64,1)',
    left: '4px',
    top: '50%',
    transform: 'translateY(-50%)',
    zIndex: 1,
  },
  toggleLabel: {
    fontSize: '13px',
    fontWeight: 600,
    fontFamily: 'inherit',
    letterSpacing: '0.3px',
    userSelect: 'none',
    transition: 'all 0.2s ease',
    flex: 1,
    textAlign: 'center',
  },
  main: {
    flex: 1,
    padding: '40px 24px',
    maxWidth: '760px',
    width: '100%',
    margin: '0 auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '24px',
  },
  statsRow: {
    display: 'flex',
    gap: '16px',
  },
  statCard: {
    flex: 1,
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-md)',
    padding: '20px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '4px',
    boxShadow: 'var(--shadow-sm)',
  },
  statValue: {
    fontSize: '32px',
    fontWeight: 700,
    lineHeight: 1,
  },
  statLabel: {
    fontSize: '12px',
    color: 'var(--text-secondary)',
    textTransform: 'uppercase',
    letterSpacing: '0.8px',
    fontWeight: 500,
  },
  card: {
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)',
    padding: '28px',
    boxShadow: 'var(--shadow-md)',
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  inputRow: {
    display: 'flex',
    gap: '12px',
  },
  input: {
    flex: 1,
    padding: '14px 18px',
    borderRadius: 'var(--radius-md)',
    border: '2px solid var(--border)',
    background: 'var(--bg-input)',
    color: 'var(--text-primary)',
    fontSize: '15px',
    fontFamily: 'inherit',
    outline: 'none',
    transition: 'border-color 0.2s ease',
  },
  addBtn: {
    padding: '14px 22px',
    borderRadius: 'var(--radius-md)',
    border: 'none',
    background: 'var(--accent)',
    color: '#fff',
    fontSize: '15px',
    fontWeight: 600,
    fontFamily: 'inherit',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    whiteSpace: 'nowrap',
    transition: 'background 0.2s ease, transform 0.1s ease',
  },
  filterRow: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: '10px',
  },
  filterGroup: {
    display: 'flex',
    gap: '4px',
    background: 'var(--bg-filter)',
    padding: '4px',
    borderRadius: 'var(--radius-md)',
  },
  filterBtn: {
    padding: '8px 16px',
    borderRadius: '8px',
    border: 'none',
    background: 'transparent',
    color: 'var(--text-secondary)',
    fontSize: '14px',
    fontWeight: 500,
    fontFamily: 'inherit',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
  filterBtnActive: {
    background: 'var(--bg-filter-active)',
    color: 'var(--accent)',
    boxShadow: 'var(--shadow-sm)',
    fontWeight: 600,
  },
  clearBtn: {
    padding: '8px 16px',
    borderRadius: 'var(--radius-sm)',
    border: '1px solid var(--border)',
    background: 'transparent',
    color: 'var(--text-secondary)',
    fontSize: '13px',
    fontFamily: 'inherit',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
  divider: {
    height: '1px',
    background: 'var(--border)',
    margin: '0 -4px',
  },
  taskList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
  },
  taskItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '16px',
    borderRadius: 'var(--radius-md)',
    border: '1px solid var(--border)',
    background: 'var(--bg-input)',
    transition: 'all 0.2s ease',
  },
  taskItemCompleted: {
    opacity: 0.8,
  },
  checkbox: {
    width: '22px',
    height: '22px',
    minWidth: '22px',
    borderRadius: '6px',
    border: '2px solid var(--border)',
    background: 'transparent',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    transition: 'all 0.15s ease',
    outline: 'none',
  },
  checkboxChecked: {
    background: 'var(--success)',
    borderColor: 'var(--success)',
  },
  checkmark: {
    color: '#fff',
    fontSize: '12px',
    fontWeight: 700,
    lineHeight: 1,
  },
  taskText: {
    flex: 1,
    fontSize: '15px',
    color: 'var(--text-primary)',
    fontWeight: 500,
  },
  taskTextDone: {
    textDecoration: 'line-through',
    color: 'var(--text-muted)',
  },
  editInput: {
    flex: 1,
    padding: '6px 12px',
    borderRadius: '6px',
    border: '2px solid var(--accent)',
    background: 'var(--bg-card)',
    color: 'var(--text-primary)',
    fontSize: '15px',
    fontFamily: 'inherit',
    outline: 'none',
  },
  badge: {
    padding: '3px 10px',
    borderRadius: 'var(--radius-pill)',
    fontSize: '11px',
    fontWeight: 700,
    letterSpacing: '0.5px',
    whiteSpace: 'nowrap',
  },
  badgePending: {
    background: 'var(--warning-light)',
    color: 'var(--warning)',
  },
  badgeCompleted: {
    background: 'var(--success-light)',
    color: 'var(--success)',
  },
  taskActions: {
    display: 'flex',
    gap: '6px',
    marginLeft: 'auto',
  },
  btnComplete: {
    padding: '7px 14px',
    borderRadius: '7px',
    border: 'none',
    background: 'var(--accent)',
    color: '#fff',
    fontSize: '13px',
    fontWeight: 600,
    fontFamily: 'inherit',
    cursor: 'pointer',
  },
  btnPending: {
    padding: '7px 14px',
    borderRadius: '7px',
    border: '1px solid var(--border)',
    background: 'transparent',
    color: 'var(--text-secondary)',
    fontSize: '13px',
    fontWeight: 500,
    fontFamily: 'inherit',
    cursor: 'pointer',
  },
  btnEdit: {
    padding: '7px 14px',
    borderRadius: '7px',
    border: '1px solid var(--border)',
    background: 'transparent',
    color: 'var(--text-secondary)',
    fontSize: '13px',
    fontWeight: 500,
    fontFamily: 'inherit',
    cursor: 'pointer',
  },
  btnDelete: {
    padding: '7px 14px',
    borderRadius: '7px',
    border: '1px solid var(--danger-light)',
    background: 'var(--danger-light)',
    color: 'var(--danger)',
    fontSize: '13px',
    fontWeight: 600,
    fontFamily: 'inherit',
    cursor: 'pointer',
  },
  emptyState: {
    textAlign: 'center',
    padding: '48px 24px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '8px',
  },
  emptyIcon: {
    fontSize: '48px',
    lineHeight: 1,
  },
  emptyText: {
    fontSize: '18px',
    fontWeight: 600,
    color: 'var(--text-primary)',
  },
  emptySubtext: {
    fontSize: '14px',
    color: 'var(--text-secondary)',
  },
};

export default TaskManagement;
