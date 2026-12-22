import React from 'react';
import { Icon } from './Icon.jsx';
import { formatDate, statuses } from '../taskUtils.js';

export function TaskCard({ task, onEdit, onStatus, busy }) {
  return <article className="task-card">
    <div className="card-top">
      <span className={'priority ' + task.priority}><i />{task.priority}</span>
      <button className="icon-button" onClick={() => onEdit(task)} aria-label={'Edit ' + task.title} title="Edit task"><Icon name="edit" size={16} /></button>
    </div>
    <h3>{task.title}</h3>
    {task.description && <p className="card-description">{task.description}</p>}
    <div className="card-footer">
      <span className="due"><Icon name="calendar" size={15} />{formatDate(task.dueDate)}</span>
      <select className="status-select" aria-label={'Status of ' + task.title} value={task.status} disabled={busy} onChange={(event) => onStatus(task, event.target.value)}>
        {statuses.map((status) => <option key={status.value} value={status.value}>{status.label}</option>)}
      </select>
    </div>
  </article>;
}
