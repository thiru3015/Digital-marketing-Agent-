import React, { useState, useMemo } from 'react';
import { Task, Contact } from '../types';
import { 
  CheckSquare, Square, Calendar, Plus, Trash2, Edit, AlertTriangle, 
  Clock, Search, User, CheckCircle2, ChevronRight, SlidersHorizontal
} from 'lucide-react';

interface TasksManagerProps {
  tasks: Task[];
  contacts: Contact[];
  onAddTask: (task: Omit<Task, 'id' | 'status'>) => void;
  onUpdateTask: (task: Task) => void;
  onDeleteTask: (id: string) => void;
  showAddModalDirectly?: boolean;
  onCloseAddModalDirectly?: () => void;
}

export default function TasksManager({
  tasks,
  contacts,
  onAddTask,
  onUpdateTask,
  onDeleteTask,
  showAddModalDirectly = false,
  onCloseAddModalDirectly
}: TasksManagerProps) {
  // Filters & State
  const [filterPriority, setFilterPriority] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('pending'); // pending, completed, all
  const [taskSearch, setTaskSearch] = useState('');
  
  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(showAddModalDirectly);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  // Form states - Add Task
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newDueDate, setNewDueDate] = useState(new Date().toISOString().split('T')[0]);
  const [newPriority, setNewPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [newContactId, setNewContactId] = useState('');

  // Sync prop control for adding task modal
  React.useEffect(() => {
    if (showAddModalDirectly) {
      setIsAddModalOpen(true);
    }
  }, [showAddModalDirectly]);

  // Handle open add modal
  const openAddModal = () => {
    setIsAddModalOpen(true);
  };

  // Close add modal
  const closeAddModal = () => {
    setIsAddModalOpen(false);
    if (onCloseAddModalDirectly) onCloseAddModalDirectly();
  };

  // Filter tasks
  const filteredTasks = useMemo(() => {
    return tasks
      .filter(t => {
        const matchesSearch = 
          t.title.toLowerCase().includes(taskSearch.toLowerCase()) ||
          (t.contactName && t.contactName.toLowerCase().includes(taskSearch.toLowerCase())) ||
          (t.description && t.description.toLowerCase().includes(taskSearch.toLowerCase()));

        const matchesPriority = filterPriority === 'all' || t.priority === filterPriority;
        
        let matchesStatus = true;
        if (filterStatus === 'pending') matchesStatus = t.status === 'pending';
        else if (filterStatus === 'completed') matchesStatus = t.status === 'completed';

        return matchesSearch && matchesPriority && matchesStatus;
      })
      .sort((a, b) => {
        // Sort by priority first (high -> med -> low) then by date
        const score = { high: 3, medium: 2, low: 1 };
        if (score[b.priority] !== score[a.priority]) {
          return score[b.priority] - score[a.priority];
        }
        return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      });
  }, [tasks, taskSearch, filterPriority, filterStatus]);

  // Toggle task completed checkbox
  const handleToggleCompleted = (task: Task) => {
    onUpdateTask({
      ...task,
      status: task.status === 'completed' ? 'pending' : 'completed'
    });
  };

  // Submit adding task
  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle) return;

    const linkedContact = contacts.find(c => c.id === newContactId);
    const contactName = linkedContact ? linkedContact.company : undefined;

    onAddTask({
      title: newTitle,
      description: newDesc,
      dueDate: newDueDate,
      priority: newPriority,
      contactId: newContactId || undefined,
      contactName: contactName
    });

    // Reset Form Fields
    setNewTitle('');
    setNewDesc('');
    setNewDueDate(new Date().toISOString().split('T')[0]);
    setNewPriority('medium');
    setNewContactId('');
    closeAddModal();
  };

  // Submit editing task
  const handleEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingTask) return;

    onUpdateTask(editingTask);
    setEditingTask(null);
  };

  return (
    <div className="space-y-6" id="tasks-workspace-container">
      
      {/* Header Row */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between pb-2" id="tasks-header">
        <div>
          <h1 className="text-2xl font-sans font-medium tracking-tight text-slate-900">Agent Task Checklist</h1>
          <p className="text-sm text-slate-500 mt-1">
            Stay on top of pitches, campaigns setup, client calls, and technical SEO crawls.
          </p>
        </div>
        <div className="mt-4 md:mt-0">
          <button
            onClick={openAddModal}
            className="inline-flex items-center justify-center px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 transition-colors rounded-lg shadow-xs"
            id="create-task-btn"
          >
            <Plus className="w-4 h-4 mr-2" />
            Add To-Do Task
          </button>
        </div>
      </div>

      {/* Main Checklist panel & filters split */}
      <div className="bg-white border border-slate-100 rounded-xl shadow-xs overflow-hidden flex flex-col" id="tasks-panel">
        
        {/* Filters Panel Header */}
        <div className="p-4 border-b border-slate-100 flex flex-col md:flex-row md:items-center md:justify-between gap-4 flex-shrink-0 bg-slate-50/50" id="tasks-filter-bar">
          
          <div className="flex items-center space-x-2 text-xs" id="status-tabs-row">
            <button
              onClick={() => setFilterStatus('pending')}
              className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                filterStatus === 'pending' 
                  ? 'bg-blue-600 text-white border-blue-600 shadow-2xs' 
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              Pending Tasks ({tasks.filter(t => t.status === 'pending').length})
            </button>
            <button
              onClick={() => setFilterStatus('completed')}
              className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                filterStatus === 'completed' 
                  ? 'bg-blue-600 text-white border-blue-600 shadow-2xs' 
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              Completed ({tasks.filter(t => t.status === 'completed').length})
            </button>
            <button
              onClick={() => setFilterStatus('all')}
              className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                filterStatus === 'all' 
                  ? 'bg-blue-600 text-white border-blue-600 shadow-2xs' 
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              All Logs
            </button>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 md:items-center" id="search-priority-row">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-2.5 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search tasks..."
                value={taskSearch}
                onChange={(e) => setTaskSearch(e.target.value)}
                className="w-full sm:w-48 pl-9 pr-4 py-1.5 text-xs bg-white border border-slate-200 rounded-lg focus:outline-hidden focus:ring-1 focus:ring-blue-500"
              />
            </div>

            {/* Priority selection */}
            <select
              value={filterPriority}
              onChange={(e) => setFilterPriority(e.target.value)}
              className="bg-white border border-slate-200 rounded-lg px-2 py-1.5 text-xs text-slate-600 focus:outline-hidden"
            >
              <option value="all">All Priorities</option>
              <option value="high">High Priority</option>
              <option value="medium">Medium Priority</option>
              <option value="low">Low Priority</option>
            </select>
          </div>
        </div>

        {/* Task lists flow */}
        <div className="divide-y divide-slate-100 flex-1 overflow-y-auto" id="tasks-scrollable-flow">
          {filteredTasks.map(task => {
            const isCompleted = task.status === 'completed';
            
            return (
              <div 
                key={task.id} 
                className={`p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                  isCompleted ? 'bg-slate-50/50' : 'hover:bg-slate-50/30'
                }`}
                id={`task-row-${task.id}`}
              >
                {/* Left block checkbox & metadata info */}
                <div className="flex items-start space-x-3.5 min-w-0 flex-1">
                  <button 
                    onClick={() => handleToggleCompleted(task)}
                    className="flex-shrink-0 mt-0.5 focus:outline-hidden"
                    title={isCompleted ? "Mark task as pending" : "Mark task as completed"}
                    id={`task-toggle-${task.id}`}
                  >
                    {isCompleted ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-500 bg-white" />
                    ) : (
                      <div className="w-5 h-5 rounded-md border-2 border-slate-300 hover:border-blue-500 transition-colors bg-white"></div>
                    )}
                  </button>

                  <div className="min-w-0 flex-1">
                    <p className={`text-xs font-sans font-medium leading-normal ${
                      isCompleted ? 'line-through text-slate-400' : 'text-slate-800'
                    }`}>
                      {task.title}
                    </p>
                    
                    {task.description && (
                      <p className={`text-[11px] mt-0.5 ${isCompleted ? 'text-slate-400/80' : 'text-slate-500'}`}>
                        {task.description}
                      </p>
                    )}

                    {/* Metadata tags row */}
                    <div className="flex items-center flex-wrap gap-2 mt-2" id="task-metadata-tags">
                      <span className={`text-[9px] font-mono px-1.5 py-0.2 rounded-sm font-semibold uppercase ${
                        task.priority === 'high' ? 'bg-rose-50 text-rose-700' :
                        task.priority === 'medium' ? 'bg-amber-50 text-amber-700' : 'bg-slate-100 text-slate-600'
                      }`}>
                        {task.priority} Priority
                      </span>
                      
                      {task.contactName && (
                        <span className="bg-blue-50 border border-blue-100 text-blue-700 text-[9px] px-2 py-0.2 rounded-sm font-semibold">
                          Client: {task.contactName}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Right block: Action dates and modifications */}
                <div className="flex items-center justify-between sm:justify-end space-x-4 flex-shrink-0 border-t border-slate-50 sm:border-0 pt-2 sm:pt-0" id="task-actions-right">
                  <div className="flex items-center text-slate-400 text-[10px] font-mono">
                    <Calendar className="w-3.5 h-3.5 mr-1 text-slate-300" />
                    Due {task.dueDate}
                  </div>

                  <div className="flex space-x-1" id="task-interactive-actions">
                    <button
                      onClick={() => setEditingTask(task)}
                      className="p-1.5 text-slate-500 hover:text-blue-600 hover:bg-slate-100 rounded-lg transition-colors border border-slate-100 bg-white"
                      title="Edit Task Details"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => {
                        if (confirm(`Remove task "${task.title}"?`)) {
                          onDeleteTask(task.id);
                        }
                      }}
                      className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors border border-slate-100 bg-white"
                      title="Delete Task Checklist"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

              </div>
            );
          })}

          {filteredTasks.length === 0 && (
            <div className="text-center py-12 text-xs text-slate-400" id="tasks-empty">
              <CheckSquare className="w-10 h-10 text-slate-200 mx-auto mb-2" />
              <p className="font-sans">No checklist tasks logged under this filter.</p>
              <button 
                onClick={openAddModal}
                className="text-xs text-blue-600 hover:underline mt-2 font-medium"
              >
                Log a new task
              </button>
            </div>
          )}
        </div>
      </div>

      {/* MODAL 1: ADD TASK MODAL */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 flex items-center justify-center p-4 z-50 animate-fade-in" id="add-task-modal">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden flex flex-col">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-800 font-sans">Add Growth Checklist To-Do</h3>
              <button onClick={closeAddModal} className="text-slate-400 hover:text-slate-600 text-lg">×</button>
            </div>

            <form onSubmit={handleAddSubmit} className="p-5 space-y-4 text-xs">
              <div>
                <label className="block text-[10px] font-mono uppercase text-slate-400 tracking-wider mb-1">To-Do Header Title *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Schedule ad copy review"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-200 rounded-lg bg-slate-50 focus:outline-hidden"
                  id="task-form-title"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase text-slate-400 tracking-wider mb-1">Subtext / Detailed Description</label>
                <textarea
                  placeholder="e.g. Discuss Q3 targets and creative elements for social push..."
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  rows={3}
                  className="w-full px-3 py-1.5 border border-slate-200 rounded-lg bg-slate-50 focus:outline-hidden"
                  id="task-form-desc"
                />
              </div>

              <div className="grid grid-cols-2 gap-3" id="task-form-fields-row">
                <div>
                  <label className="block text-[10px] font-mono uppercase text-slate-400 tracking-wider mb-1">Due Date</label>
                  <input
                    type="date"
                    required
                    value={newDueDate}
                    onChange={(e) => setNewDueDate(e.target.value)}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg bg-slate-50 focus:outline-hidden"
                    id="task-form-date"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono uppercase text-slate-400 tracking-wider mb-1">Priority Weight</label>
                  <select
                    value={newPriority}
                    onChange={(e) => setNewPriority(e.target.value as any)}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg bg-slate-50 focus:outline-hidden"
                    id="task-form-priority"
                  >
                    <option value="low">Low Priority</option>
                    <option value="medium">Medium Priority</option>
                    <option value="high">High Priority</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase text-slate-400 tracking-wider mb-1">Associated Client Account (Optional)</label>
                <select
                  value={newContactId}
                  onChange={(e) => setNewContactId(e.target.value)}
                  className="w-full px-3 py-1.5 border border-slate-200 rounded-lg bg-slate-50 focus:outline-hidden"
                  id="task-form-contact"
                >
                  <option value="">-- No linked client (General task) --</option>
                  {contacts.map(c => (
                    <option key={c.id} value={c.id}>{c.company} ({c.name})</option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end space-x-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={closeAddModal}
                  className="px-3 py-1.5 text-slate-600 bg-slate-50 hover:bg-slate-100 rounded-lg"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-3.5 py-1.5 text-white bg-blue-600 hover:bg-blue-700 rounded-lg"
                >
                  Save Checklist Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: EDIT TASK DETAILS */}
      {editingTask && (
        <div className="fixed inset-0 bg-slate-900/60 flex items-center justify-center p-4 z-50 animate-fade-in" id="edit-task-modal">
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md overflow-hidden flex flex-col">
            <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-800 font-sans">Edit Task Details</h3>
              <button onClick={() => setEditingTask(null)} className="text-slate-400 hover:text-slate-600 text-lg">×</button>
            </div>

            <form onSubmit={handleEditSubmit} className="p-5 space-y-4 text-xs">
              <div>
                <label className="block text-[10px] font-mono uppercase text-slate-400 tracking-wider mb-1">To-Do Header Title</label>
                <input
                  type="text"
                  required
                  value={editingTask.title}
                  onChange={(e) => setEditingTask({ ...editingTask, title: e.target.value })}
                  className="w-full px-3 py-1.5 border border-slate-200 rounded-lg bg-slate-50 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase text-slate-400 tracking-wider mb-1">Subtext / Detailed Description</label>
                <textarea
                  value={editingTask.description || ''}
                  onChange={(e) => setEditingTask({ ...editingTask, description: e.target.value })}
                  rows={3}
                  className="w-full px-3 py-1.5 border border-slate-200 rounded-lg bg-slate-50 focus:outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[10px] font-mono uppercase text-slate-400 tracking-wider mb-1">Due Date</label>
                  <input
                    type="date"
                    required
                    value={editingTask.dueDate}
                    onChange={(e) => setEditingTask({ ...editingTask, dueDate: e.target.value })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg bg-slate-50 focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono uppercase text-slate-400 tracking-wider mb-1">Priority Weight</label>
                  <select
                    value={editingTask.priority}
                    onChange={(e) => setEditingTask({ ...editingTask, priority: e.target.value as any })}
                    className="w-full px-3 py-1.5 border border-slate-200 rounded-lg bg-slate-50 focus:outline-hidden"
                  >
                    <option value="low">Low Priority</option>
                    <option value="medium">Medium Priority</option>
                    <option value="high">High Priority</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end space-x-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingTask(null)}
                  className="px-3 py-1.5 text-slate-600 bg-slate-50 hover:bg-slate-100 rounded-lg"
                >
                  Discard
                </button>
                <button
                  type="submit"
                  className="px-3.5 py-1.5 text-white bg-blue-600 hover:bg-blue-700 rounded-lg"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
