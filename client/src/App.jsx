import React, { useEffect, useMemo, useState } from 'react';
import { Icon } from './components/Icon.jsx';
import { TaskCard } from './components/TaskCard.jsx';
import { TaskDialog } from './components/TaskDialog.jsx';
import { taskApi } from './api.js';
import { filterTasks, formatDate, statuses } from './taskUtils.js';

const statItems = [
  { label: 'Total tasks', icon: 'layers', tone: 'blue', match: () => true },
  { label: 'In progress', icon: 'clock', tone: 'amber', match: (task) => task.status === 'in-progress' },
  { label: 'Completed', icon: 'check', tone: 'green', match: (task) => task.status === 'done' },
];

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [reload, setReload] = useState(0);
  const [view, setView] = useState('board');
  const [query, setQuery] = useState('');
  const [priority, setPriority] = useState('all');
  const [dialog, setDialog] = useState(null);
  const [busy, setBusy] = useState(false);
  const [dialogError, setDialogError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setLoadError('');
    taskApi.list().then((data) => { if (active) setTasks(data); })
      .catch((error) => { if (active) setLoadError(error.message); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [reload]);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(''), 4000);
    return () => clearTimeout(timer);
  }, [notice]);

  const visible = useMemo(() => filterTasks(tasks, query, priority), [tasks, query, priority]);
  const open = (task = null) => { setDialogError(''); setDialog({ task }); };
  const close = () => { if (!busy) { setDialog(null); setDialogError(''); } };

  async function save(payload) {
    setBusy(true);
    setDialogError('');
    try {
      const task = dialog.task ? await taskApi.update(dialog.task._id, payload) : await taskApi.create(payload);
      setTasks((old) => dialog.task ? old.map((item) => item._id === task._id ? task : item) : [task, ...old]);
      setNotice(dialog.task ? 'Task updated.' : 'Task created.');
      setDialog(null);
    } catch (error) { setDialogError(error.message); }
    finally { setBusy(false); }
  }

  async function remove() {
    setBusy(true);
    setDialogError('');
    try {
      await taskApi.remove(dialog.task._id);
      setTasks((old) => old.filter((item) => item._id !== dialog.task._id));
      setDialog(null);
      setNotice('Task deleted.');
    } catch (error) { setDialogError(error.message); }
    finally { setBusy(false); }
  }

  async function changeStatus(task, status) {
    setBusy(true);
    try {
      const updated = await taskApi.update(task._id, { status });
      setTasks((old) => old.map((item) => item._id === updated._id ? updated : item));
      setNotice('Status updated.');
    } catch (error) { setNotice(error.message); }
    finally { setBusy(false); }
  }

  return <div className="app-shell">
    <aside className="sidebar">
      <div className="brand"><span className="brand-mark"><Icon name="brand" size={25} /></span><span>TaskFlow</span></div>
      <div className="nav-label">WORKSPACE</div>
      <nav aria-label="Workspace views">
        {[['board', 'board', 'Board view'], ['list', 'list', 'List view']].map(([value, icon, label]) =>
          <button key={value} className={'nav-item ' + (view === value ? 'active' : '')} aria-current={view === value ? 'page' : undefined} onClick={() => setView(value)}>
            <Icon name={icon} size={19} />{label}
          </button>)}
      </nav>
      <div className="sidebar-bottom"><span className="workspace-avatar">TF</span><span><strong>Task workspace</strong><small>Personal workspace</small></span></div>
    </aside>
    <main className="main">
      <div className="topbar"><span>Workspace <span className="crumb-separator">/</span> <strong>{view === 'board' ? 'Board' : 'List'}</strong></span><span className="top-avatar" aria-label="TaskFlow workspace">TF</span></div>
      <div className="content">
        <header className="page-header">
          <div><div className="eyebrow">YOUR WORKSPACE</div><h1>Task workspace</h1><p>Organize your work and track progress in one place.</p></div>
          <button className="primary new-task" onClick={() => open()} disabled={loading || !!loadError || busy}><Icon name="plus" size={19} /> New task</button>
        </header>
        <section className="stats" aria-label="Task summary">
          {statItems.map((item) => <div className="stat-card" key={item.label}>
            <span className={'stat-icon ' + item.tone}><Icon name={item.icon} size={22} /></span>
            <div><span className="stat-label">{item.label}</span><strong>{loading || loadError ? '—' : tasks.filter(item.match).length}</strong></div>
          </div>)}
        </section>
        <section className="workspace-section" aria-label="Tasks">
          <div className="section-heading"><div><h2>{view === 'board' ? 'Task board' : 'Task list'}</h2><p>{visible.length} {visible.length === 1 ? 'task' : 'tasks'} shown</p></div>
            <div className="view-toggle" aria-label="Display view">
              <button aria-label="Board view" aria-pressed={view === 'board'} onClick={() => setView('board')}><Icon name="board" size={18} /></button>
              <button aria-label="List view" aria-pressed={view === 'list'} onClick={() => setView('list')}><Icon name="list" size={18} /></button>
            </div>
          </div>
          <div className="filters">
            <label className="search"><Icon name="search" size={18} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search tasks..." aria-label="Search tasks" /></label>
            <select value={priority} onChange={(event) => setPriority(event.target.value)} aria-label="Filter by priority">
              <option value="all">All priorities</option><option value="high">High priority</option><option value="medium">Medium priority</option><option value="low">Low priority</option>
            </select>
          </div>
          {loading ? <div className="empty-panel" role="status">Loading tasks…</div> : loadError ?
            <div className="empty-panel" role="alert"><p>{loadError}</p><button className="secondary" onClick={() => setReload((n) => n + 1)}>Retry</button></div> :
            view === 'board' ? <div className="board">
              {statuses.map((status) => {
                const column = visible.filter((task) => task.status === status.value);
                return <section className="board-column" key={status.value}>
                  <div className="column-heading"><span className={'status-dot ' + status.value} /><h3>{status.label}</h3><span className="count">{column.length}</span></div>
                  <div className="column-cards">{column.map((task) => <TaskCard key={task._id} task={task} onEdit={open} onStatus={changeStatus} busy={busy} />)}
                    {column.length === 0 && <p className="column-empty">No tasks here yet</p>}
                  </div>
                </section>;
              })}
            </div> : <div className="list-panel">
              {visible.length === 0 ? <p className="column-empty">No matching tasks</p> : visible.map((task) => <div className="list-row" key={task._id}>
                <div><strong>{task.title}</strong><small>{formatDate(task.dueDate)}</small></div>
                <span className={'priority ' + task.priority}><i />{task.priority}</span>
                <span>{statuses.find((status) => status.value === task.status)?.label}</span>
                <button className="icon-button" aria-label={'Edit ' + task.title} onClick={() => open(task)}><Icon name="edit" size={16} /></button>
              </div>)}
            </div>}
        </section>
      </div>
    </main>
    {dialog && <TaskDialog task={dialog.task} onClose={close} onSave={save} onDelete={remove} busy={busy} error={dialogError} />}
    {notice && <div className="toast" role="status">{notice}</div>}
  </div>;
}
