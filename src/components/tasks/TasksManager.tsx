import React, { useState } from 'react';
import { CheckSquare, Plus, Clock, AlertCircle, CheckCircle2 } from 'lucide-react';

interface TaskItem {
  id: string;
  title: string;
  priority: 'High' | 'Medium' | 'Low';
  dueDate: string;
  status: 'Pending' | 'Completed';
  assignedTo: string;
}

export const TasksManager: React.FC = () => {
  const [tasks, setTasks] = useState<TaskItem[]>([
    { id: 't-1', title: 'Collect Title Clearance Documents for Cyber Horizon Park', priority: 'High', dueDate: '2026-07-28', status: 'Pending', assignedTo: 'Sarah Jenkins' },
    { id: 't-2', title: 'Schedule Inspection for Silicon Logistics Hub Warehouse', priority: 'Medium', dueDate: '2026-07-29', status: 'Pending', assignedTo: 'David Miller' },
    { id: 't-3', title: 'Send Commercial Lease Term Sheet to Goldman Sachs', priority: 'High', dueDate: '2026-07-25', status: 'Completed', assignedTo: 'Sarah Jenkins' }
  ]);

  const [newTitle, setNewTitle] = useState('');

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle) return;
    setTasks([
      ...tasks,
      {
        id: `t-${Date.now()}`,
        title: newTitle,
        priority: 'Medium',
        dueDate: new Date().toISOString().split('T')[0],
        status: 'Pending',
        assignedTo: 'Sarah Jenkins'
      }
    ]);
    setNewTitle('');
  };

  const toggleTask = (id: string) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, status: t.status === 'Pending' ? 'Completed' : 'Pending' } : t));
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex justify-between items-center p-5 bg-white rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h1 className="text-xl font-bold text-slate-900">ERP Tasks & Action Items</h1>
          <p className="text-xs text-slate-500">Brokerage operations, due diligence checklists, and follow-ups</p>
        </div>
      </div>

      <div className="p-5 bg-white rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <form onSubmit={handleAddTask} className="flex gap-2 text-xs">
          <input 
            type="text" 
            value={newTitle}
            onChange={e => setNewTitle(e.target.value)}
            placeholder="Add new broker action item or document request..."
            className="flex-1 p-2.5 border rounded-xl"
          />
          <button type="submit" className="px-4 py-2.5 bg-blue-600 text-white font-bold rounded-xl flex items-center gap-1">
            <Plus className="w-4 h-4" /> Add Task
          </button>
        </form>

        <div className="divide-y divide-slate-100">
          {tasks.map(t => (
            <div key={t.id} className="py-3 flex items-center justify-between text-xs">
              <div className="flex items-center gap-3">
                <button onClick={() => toggleTask(t.id)} className={`p-1 rounded-lg ${t.status === 'Completed' ? 'text-emerald-600 bg-emerald-50' : 'text-slate-400 bg-slate-100'}`}>
                  <CheckCircle2 className="w-5 h-5" />
                </button>
                <div>
                  <span className={`font-bold ${t.status === 'Completed' ? 'line-through text-slate-400' : 'text-slate-900'}`}>{t.title}</span>
                  <p className="text-[10px] text-slate-500">Assigned: {t.assignedTo} • Due: {t.dueDate}</p>
                </div>
              </div>
              <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${t.priority === 'High' ? 'bg-red-100 text-red-800' : 'bg-slate-100 text-slate-700'}`}>
                {t.priority}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
