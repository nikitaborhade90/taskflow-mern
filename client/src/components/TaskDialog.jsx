import React, { useEffect, useRef, useState } from 'react';
import { Icon } from './Icon.jsx';
import { emptyTask, priorities, statuses, taskPayload } from '../taskUtils.js';

export function TaskDialog({ task, onClose, onSave, onDelete, busy, error }) {
  const dialog = useRef(null);
  const [form, setForm] = useState(() => task ? { ...emptyTask, ...task, dueDate: task.dueDate || '' } : { ...emptyTask });
  const [confirmDelete, setConfirmDelete] = useState(false);
  useEffect(() => {
    const element = dialog.current;
    element.showModal();
    return () => element.close();
  }, []);
  const change = (event) => setForm((old) => ({ ...old, [event.target.name]: event.target.value }));
  const submit = (event) => {
    event.preventDefault();
    if (form.title.trim()) onSave(taskPayload(form));
  };
  return <dialog ref={dialog} className="task-dialog" onCancel={(event) => { event.preventDefault(); if (!busy) onClose(); }}>
    <div className="dialog-header">
      <div><span className="eyebrow">TASK DETAILS</span><h2>{task ? 'Edit task' : 'Create a task'}</h2></div>
      <button className="icon-button" aria-label="Close dialog" onClick={onClose} disabled={busy}><Icon name="close" /></button>
    </div>
    <form onSubmit={submit}>
      <label>Title<input autoFocus name="title" value={form.title} onChange={change} required maxLength={120} placeholder="What needs to be done?" /></label>
      <label>Description <span className="optional">Optional</span><textarea name="description" value={form.description} onChange={change} maxLength={1000} rows={3} placeholder="Add a few details" /></label>
      <div className="form-row">
        <label>Status<select name="status" value={form.status} onChange={change}>{statuses.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select></label>
        <label>Priority<select name="priority" value={form.priority} onChange={change}>{priorities.map((item) => <option key={item} value={item}>{item[0].toUpperCase() + item.slice(1)}</option>)}</select></label>
      </div>
      <label>Due date <span className="optional">Optional</span><input type="date" name="dueDate" value={form.dueDate} onChange={change} /></label>
      {error && <p className="error-message" role="alert">{error}</p>}
      {confirmDelete ? <div className="delete-confirm">
        <span>Delete this task permanently?</span>
        <div><button type="button" className="secondary" onClick={() => setConfirmDelete(false)} disabled={busy}>Keep task</button><button type="button" className="danger" onClick={onDelete} disabled={busy}>Delete task</button></div>
      </div> : <div className="dialog-actions">
        {task && <button type="button" className="delete-button" onClick={() => setConfirmDelete(true)} disabled={busy}><Icon name="trash" size={16} /> Delete</button>}
        <div className="action-spacer" />
        <button type="button" className="secondary" onClick={onClose} disabled={busy}>Cancel</button>
        <button className="primary" type="submit" disabled={busy}>{busy ? 'Saving…' : task ? 'Save changes' : 'Create task'}</button>
      </div>}
    </form>
  </dialog>;
}
