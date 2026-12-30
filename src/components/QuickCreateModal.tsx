import { useEffect, useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import {
  COLUMNS,
  PRIORITY_META,
  PRIORITY_ORDER,
  type ColumnId,
  type Priority,
  type Tag,
  type TagDraft,
  type TaskDraft,
} from '../types/kanban';
import { addDaysIso } from '../utils/kanbanLogic';
import { PrioritySignalIcon } from './PriorityLabel';
import { TagPicker } from './TagPicker';

interface QuickCreateModalProps {
  isOpen: boolean;
  defaultColumnId: ColumnId;
  tags: Tag[];
  onClose: () => void;
  onCreate: (draft: TaskDraft) => { ok: boolean; error?: string };
  onCreateTag: (draft: TagDraft) => { ok: boolean; created?: Tag; error?: string };
}

export function QuickCreateModal({
  isOpen,
  defaultColumnId,
  tags,
  onClose,
  onCreate,
  onCreateTag,
}: QuickCreateModalProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [columnId, setColumnId] = useState<ColumnId>(defaultColumnId);
  const [priority, setPriority] = useState<Priority>('medium');
  const [dueDate, setDueDate] = useState<string>('');
  const [tagIds, setTagIds] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setTitle('');
      setDescription('');
      setColumnId(defaultColumnId);
      setPriority('medium');
      setDueDate(defaultColumnId === 'today' ? addDaysIso(new Date(), 0) : '');
      setTagIds([]);
      setError(null);
    }
  }, [isOpen, defaultColumnId]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const todayIso = addDaysIso(new Date(), 0);
  const tomorrowIso = addDaysIso(new Date(), 1);
  const nextWeekIso = addDaysIso(new Date(), 7);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const res = onCreate({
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
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-900/40 backdrop-blur-[1px] px-4 pt-[10vh]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="quick-create-heading"
        className="w-full max-w-lg rounded-xl border border-slate-200 bg-white shadow-xl overflow-hidden"
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100">
          <h2 id="quick-create-heading" className="font-display text-base font-semibold text-slate-900">
            Create Task
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close create task dialog"
            className="p-1.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          <div>
            <label htmlFor="create-task-title" className="block text-xs font-medium text-slate-700 mb-1.5">
              Title
            </label>
            <input
              id="create-task-title"
              type="text"
              autoFocus
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (error) setError(null);
              }}
              placeholder="What needs to get done?"
              className="w-full h-10 rounded-lg border border-slate-200 px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
            />
            {error && (
              <p role="alert" className="mt-1.5 text-xs text-red-600">
                {error}
              </p>
            )}
          </div>

          <div>
            <label htmlFor="create-task-description" className="block text-xs font-medium text-slate-700 mb-1.5">
              Notes (optional)
            </label>
            <textarea
              id="create-task-description"
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add context, links, or acceptance criteria..."
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20 resize-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="create-task-column" className="block text-xs font-medium text-slate-700 mb-1.5">
                Column
              </label>
              <select
                id="create-task-column"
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
              <label htmlFor="create-task-due" className="block text-xs font-medium text-slate-700 mb-1.5">
                Due Date
              </label>
              <input
                id="create-task-due"
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm text-slate-900 tabular-nums focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
              />
              <div className="mt-1.5 flex items-center gap-1 whitespace-nowrap">
                <button
                  type="button"
                  onClick={() => setDueDate(todayIso)}
                  className={`px-2 py-0.5 rounded text-[11px] font-medium border transition-colors ${
                    dueDate === todayIso
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={() => setDueDate(tomorrowIso)}
                  className={`px-2 py-0.5 rounded text-[11px] font-medium border transition-colors ${
                    dueDate === tomorrowIso
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  Tomorrow
                </button>
                <button
                  type="button"
                  onClick={() => setDueDate(nextWeekIso)}
                  className={`px-2 py-0.5 rounded text-[11px] font-medium border transition-colors ${
                    dueDate === nextWeekIso
                      ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                      : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  +7d
                </button>
                {dueDate && (
                  <button
                    type="button"
                    onClick={() => setDueDate('')}
                    className="px-1.5 py-0.5 rounded text-[11px] font-medium text-slate-500 hover:text-slate-800"
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>
          </div>

          <div>
            <span className="block text-xs font-medium text-slate-700 mb-1.5">Priority</span>
            <div role="group" aria-label="Task priority" className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {PRIORITY_ORDER.map((p) => {
                const meta = PRIORITY_META[p];
                const selected = priority === p;
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPriority(p)}
                    aria-pressed={selected}
                    className={`h-9 px-2.5 rounded-lg border text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors ${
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

          <div className="pt-2 flex items-center justify-end gap-2.5 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-lg bg-indigo-600 text-sm font-medium text-white hover:bg-indigo-700"
            >
              Create Task
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
