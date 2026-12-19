import React, { useState, useEffect } from 'react';
import { CheckSquare, Plus, CheckCircle2, Trash2 } from 'lucide-react';

interface TaskItem {
  id: string;
  title: string;
  priority: 'High' | 'Medium' | 'Low';
  dueDate: string;
  status: 'Pending' | 'Completed';
  assignedTo: string;
}

const TASKS_STORAGE_KEY = 'vassetraa_erp_tasks_v1';

interface TasksManagerProps {
  onTasksCountChange?: (pendingCount: number) => void;
}

export const TasksManager: React.FC<TasksManagerProps> = ({ onTasksCountChange }) => {
  const [tasks, setTasks] = useState<TaskItem[]>(() => {
    try {
      const raw = localStorage.getItem(TASKS_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  });

  const [newTitle, setNewTitle] = useState('');
  const [newPriority, setNewPriority] = useState<'High' | 'Medium' | 'Low'>('Medium');

  useEffect(() => {
    try {
      localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
    } catch {
      // ignore quota errors
    }
    if (onTasksCountChange) {
      onTasksCountChange(tasks.filter(t => t.status === 'Pending').length);
    }
  }, [tasks, onTasksCountChange]);

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = newTitle.trim();
    if (!cleaned) return;
    setTasks(prev => [
      {
        id: `t-${Date.now()}`,
        title: cleaned,
        priority: newPriority,
        dueDate: new Date().toISOString().split('T')[0],
        status: 'Pending',
        assignedTo: 'Lead Broker'
      },
      ...prev
    ]);
    setNewTitle('');
  };

  const toggleTask = (id: string) => {
    setTasks(prev => prev.map(t => t.id === id ? { ...t, status: t.status === 'Pending' ? 'Completed' : 'Pending' } : t));
  };

  const deleteTask = (id: string) => {
    setTasks(prev => prev.filter(t => t.id !== id));
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex justify-between items-center p-5 bg-white rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h1 className="text-xl font-bold text-slate-900">ERP Tasks &amp; Action Items</h1>
          <p className="text-xs text-slate-500">Brokerage operations, due diligence checklists, and follow-ups</p>
        </div>
        <span className="px-3 py-1 rounded-xl bg-slate-100 text-slate-700 font-bold text-xs">
          {tasks.filter(t => t.status === 'Pending').length} Pending
        </span>
      </div>

      <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <form onSubmit={handleAddTask} className="flex flex-wrap gap-2 text-xs">
          <input
            type="text"
            value={newTitle}
            onChange={e => setNewTitle(e.target.value)}
            placeholder="Add new broker action item or document request..."
            className="flex-1 min-w-[200px] p-2.5 border rounded-xl"
          />
          <select
            value={newPriority}
            onChange={e => setNewPriority(e.target.value as 'High' | 'Medium' | 'Low')}
            className="p-2.5 border rounded-xl bg-white font-semibold"
          >
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
          <button type="submit" className="px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl flex items-center gap-1 cursor-pointer">
            <Plus className="w-4 h-4" /> Add Task
          </button>
        </form>

        {tasks.length > 0 ? (
          <div className="divide-y divide-slate-100">
            {tasks.map(t => (
              <div key={t.id} className="py-3 flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-3 min-w-0">
                  <button
                    onClick={() => toggleTask(t.id)}
                    className={`p-1 rounded-lg cursor-pointer ${t.status === 'Completed' ? 'text-emerald-600 bg-emerald-50' : 'text-slate-400 bg-slate-100'}`}
                  >
                    <CheckCircle2 className="w-5 h-5" />
                  </button>
                  <div className="min-w-0">
                    <span className={`font-bold block truncate ${t.status === 'Completed' ? 'line-through text-slate-400' : 'text-slate-900'}`}>{t.title}</span>
                    <p className="text-[10px] text-slate-500">Assigned: {t.assignedTo} • Due: {t.dueDate}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    t.priority === 'High' ? 'bg-red-100 text-red-800' :
                    t.priority === 'Low' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700'
                  }`}>
                    {t.priority}
                  </span>
                  <button
                    onClick={() => deleteTask(t.id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                    title="Delete task"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="py-8 text-center text-slate-400 text-xs">
            <CheckSquare className="w-8 h-8 mx-auto mb-2 text-slate-300" />
            <p className="font-semibold text-slate-600">No active tasks or action items</p>
            <p className="text-[11px] text-slate-400">Use the form above to add a new task</p>
          </div>
        )}
      </div>
    </div>
  );
};
