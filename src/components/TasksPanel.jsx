import { useState } from 'react';

function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

export default function TasksPanel({ tasks, setTasks }) {
  const [text, setText] = useState('');
  const [time, setTime] = useState('');

  function addTask() {
    const t = text.trim();
    if (!t) return;
    setTasks([...tasks, { id: uid(), text: t, done: false, remindAt: time || null }]);
    setText('');
    setTime('');
  }

  function toggleDone(id) {
    setTasks(tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  }

  function removeTask(id) {
    setTasks(tasks.filter((t) => t.id !== id));
  }

  const sorted = [...tasks].sort((a, b) => {
    if (a.done !== b.done) return a.done ? 1 : -1;
    const at = a.remindAt ? new Date(a.remindAt).getTime() : Infinity;
    const bt = b.remindAt ? new Date(b.remindAt).getTime() : Infinity;
    return at - bt;
  });

  return (
    <div className="panel">
      <div className="task-add glass">
        <input
          type="text"
          placeholder="New task or reminder..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => { if (e.key === 'Enter') addTask(); }}
        />
        <input
          type="datetime-local"
          value={time}
          onChange={(e) => setTime(e.target.value)}
        />
        <button onClick={addTask}>ADD</button>
      </div>
      <div className="task-list">
        {sorted.length === 0 && <div className="empty-state">No tasks yet. Add one above.</div>}
        {sorted.map((t) => {
          const overdue = t.remindAt && !t.done && new Date(t.remindAt).getTime() < Date.now();
          return (
            <div key={t.id} className={`task-item${t.done ? ' done' : ''}${overdue ? ' overdue' : ''}`}>
              <div className="task-check" onClick={() => toggleDone(t.id)}>{t.done ? '✓' : ''}</div>
              <div className="task-text">{t.text}</div>
              {t.remindAt && (
                <div className="task-time">
                  {new Date(t.remindAt).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                </div>
              )}
              <button className="task-del" onClick={() => removeTask(t.id)}>✕</button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
