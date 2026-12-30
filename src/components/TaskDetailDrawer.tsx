import { useEffect, useState, type FormEvent } from 'react';
import { Trash2, X } from 'lucide-react';
import {
  COLUMNS,
  PRIORITY_META,
  PRIORITY_ORDER,
  type ColumnId,
  type Priority,
  type Tag,
  type TagDraft,
  type Task,
  type TaskDraft,
} from '../types/kanban';
import { addDaysIso } from '../utils/kanbanLogic';
import { PrioritySignalIcon } from './PriorityLabel';
import { TagPicker } from './TagPicker';

interface TaskDetailDrawerProps {
  task: Task | null;
  tags: Tag[];
  onClose: () => void;
  onUpdate: (taskId: string, patch: Partial<TaskDraft>) => { ok: boolean; error?: string };
  onDelete: (taskId: string) => void;
  onCreateTag: (draft: TagDraft) => { ok: boolean; created?: Tag; error?: string };
}

export function TaskDetailDrawer({
  task,
  tags,
  onClose,
  onUpdate,
  onDelete,
  onCreateTag,
}: TaskDetailDrawerProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [columnId, setColumnId] = useState<ColumnId>('backlog');
  const [priority, setPriority] = useState<Priority>('medium');
  const [dueDate, setDueDate] = useState('');
  const [tagIds, setTagIds] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (task) {
      setTitle(task.title);
      setDescription(task.description);
      setColumnId(task.columnId);
      setPriority(task.priority);
      setDueDate(task.dueDate ?? '');
      setTagIds(task.tagIds);
      setError(null);
    }
  }, [task]);

  useEffect(() => {
    if (!task) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [task, onClose]);

  if (!task) return null;

  const todayIso = addDaysIso(new Date(), 0);
  const tomorrowIso = addDaysIso(new Date(), 1);

  const handleSave = (e: FormEvent) => {
    e.preventDefault();
    const res = onUpdate(task.id, {
      title,
      description,
      columnId,
      priority,
      dueDate: dueDate || null,
      tagIds,
    });
    if (!res.ok) {
      setError(res.error ?? 'Task title is required.');
      return;
    }
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/35 backdrop-blur-[1px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="task-detail-heading"
        className="w-full max-w-md bg-white h-full border-l border-slate-200 shadow-2xl flex flex-col"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200">
          <h2 id="task-detail-heading" className="font-display text-base font-semibold text-slate-900">
            Edit Task
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close task details"
            className="p-1.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSave} className="flex-1 overflow-y-auto p-5 space-y-5">
          <div>
            <label htmlFor="edit-task-title" className="block text-xs font-medium text-slate-700 mb-1.5">
              Title
            </label>
            <input
              id="edit-task-title"
              type="text"
              autoFocus
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError(null);
              }}
              className="w-full h-10 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
            />
            {error && (
              <p role="alert" className="mt-1.5 text-xs text-red-600">
                {error}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="edit-task-description" className="block text-xs font-medium text-slate-700 mb-1.5">
              Notes
            </label>
            <textarea
              id="edit-task-description"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add details or next steps..."
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20 resize-y"
            />
          </div>

          <div>
            <label htmlFor="edit-task-column" className="block text-xs font-medium text-slate-700 mb-1.5">
              Status Column
            </label>
            <select
              id="edit-task-column"
              value={columnId}
              onChange={(e) => setColumnId(e.target.value as ColumnId)}
              className="w-full h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
            >
              {COLUMNS.map((col) => (
                <option key={col.id} value={col.id}>
                  {col.title}
                </option>
              ))}
            </select>
          </div>

          <div>
            <span className="block text-xs font-medium text-slate-700 mb-1.5">Priority</span>
            <div role="group" aria-label="Edit priority" className="grid grid-cols-2 gap-2">
              {PRIORITY_ORDER.map((p) => {
                const meta = PRIORITY_META[p];
                const selected = priority === p;
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPriority(p)}
                    aria-pressed={selected}
                    className={`h-9 px-3 rounded-lg border text-xs font-medium inline-flex items-center gap-2 transition-colors ${
                      selected
                        ? `${meta.bgClass} ${meta.textClass} ${meta.borderClass} ring-1 ring-current`
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <PrioritySignalIcon priority={p} />
                    <span>{meta.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label htmlFor="edit-task-due" className="block text-xs font-medium text-slate-700 mb-1.5">
              Due Date
            </label>
            <input
              id="edit-task-due"
              type="date"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
              className="w-full h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 tabular-nums focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
            />
            <div className="mt-2 flex items-center gap-2">
              <button
                type="button"
                onClick={() => setDueDate(todayIso)}
                className="px-2.5 py-1 rounded border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50"
              >
                Today
              </button>
              <button
                type="button"
                onClick={() => setDueDate(tomorrowIso)}
                className="px-2.5 py-1 rounded border border-slate-200 text-xs font-medium text-slate-600 hover:bg-slate-50"
              >
                Tomorrow
              </button>
              {dueDate && (
                <button
                  type="button"
                  onClick={() => setDueDate('')}
                  className="px-2.5 py-1 rounded text-xs font-medium text-slate-500 hover:text-slate-800"
                >
                  Clear date
                </button>
              )}
            </div>
          </div>

          <TagPicker
            tags={tags}
            selectedTagIds={tagIds}
            onToggleTag={(id) =>
              setTagIds((prev) =>
                prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
              )
            }
            onCreateTag={onCreateTag}
          />

          <div className="pt-4 border-t border-slate-200 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                onDelete(task.id);
                onClose();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-red-700 hover:bg-red-50"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Delete task</span>
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3.5 py-2 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-indigo-600 text-sm font-medium text-white hover:bg-indigo-700"
              >
                Save Changes
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
