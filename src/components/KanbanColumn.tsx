import { useState, type DragEvent, type FormEvent, type KeyboardEvent } from 'react';
import { Plus } from 'lucide-react';
import {
  PRIORITY_META,
  PRIORITY_ORDER,
  type ColumnDef,
  type ColumnId,
  type Priority,
  type Tag,
  type Task,
  type TaskDraft,
} from '../types/kanban';
import { addDaysIso } from '../utils/kanbanLogic';
import { TaskCard, type DropTarget } from './TaskCard';

interface KanbanColumnProps {
  column: ColumnDef;
  tasks: Task[];
  tags: Tag[];
  totalColumnCount: number;
  hasActiveFilters: boolean;
  focusedTaskId: string | null;
  grabbedTaskId: string | null;
  draggingTaskId: string | null;
  dropTarget: DropTarget;
  isInlineComposerOpen: boolean;
  onOpenInlineComposer: (columnId: ColumnId) => void;
  onCloseInlineComposer: () => void;
  onQuickCreateTask: (draft: TaskDraft) => { ok: boolean; error?: string };
  onClearFilters: () => void;
  onFocusCard: (taskId: string) => void;
  onOpenTask: (taskId: string) => void;
  onDeleteTask: (taskId: string) => void;
  onMoveByColumnDelta: (taskId: string, delta: -1 | 1) => void;
  onCardKeyDown: (e: KeyboardEvent<HTMLElement>, task: Task) => void;
  onDragStart: (e: DragEvent<HTMLElement>, task: Task) => void;
  onDragEnd: () => void;
  onDragOverColumn: (e: DragEvent<HTMLElement>, columnId: ColumnId) => void;
  onDragOverCard: (e: DragEvent<HTMLElement>, task: Task) => void;
  onDropOnColumn: (e: DragEvent<HTMLElement>, columnId: ColumnId) => void;
  onDropOnCard: (e: DragEvent<HTMLElement>, task: Task) => void;
}

export function KanbanColumn({
  column,
  tasks,
  tags,
  totalColumnCount,
  hasActiveFilters,
  focusedTaskId,
  grabbedTaskId,
  draggingTaskId,
  dropTarget,
  isInlineComposerOpen,
  onOpenInlineComposer,
  onCloseInlineComposer,
  onQuickCreateTask,
  onClearFilters,
  onFocusCard,
  onOpenTask,
  onDeleteTask,
  onMoveByColumnDelta,
  onCardKeyDown,
  onDragStart,
  onDragEnd,
  onDragOverColumn,
  onDragOverCard,
  onDropOnColumn,
  onDropOnCard,
}: KanbanColumnProps) {
  const [title, setTitle] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [dueDate, setDueDate] = useState<string>(
    column.id === 'today' ? addDaysIso(new Date(), 0) : ''
  );
  const [error, setError] = useState<string | null>(null);

  const isColumnDropActive = dropTarget?.columnId === column.id;

  const handleInlineSubmit = (e: FormEvent) => {
    e.preventDefault();
    const res = onQuickCreateTask({
      title,
      columnId: column.id,
      priority,
      dueDate: dueDate || null,
    });
    if (!res.ok) {
      setError(res.error ?? 'Task title is required.');
      return;
    }
    setTitle('');
    setError(null);
    onCloseInlineComposer();
  };

  return (
    <section
      aria-label={`${column.title} column`}
      data-testid={`column-${column.id}`}
      onDragOver={(e) => onDragOverColumn(e, column.id)}
      onDrop={(e) => onDropOnColumn(e, column.id)}
      className={`flex flex-col rounded-xl border transition-colors min-h-[260px] xl:min-h-[calc(100vh-12.5rem)] p-3.5 ${
        isColumnDropActive
          ? 'border-indigo-400 bg-indigo-50/50'
          : 'border-slate-200/90 bg-slate-100/75'
      }`}
    >
      <div className="flex items-center justify-between gap-2 pb-3 px-0.5">
        <div className="flex items-center gap-2 min-w-0">
          <h2 className="font-display text-sm font-semibold text-slate-900 truncate">
            {column.title}
          </h2>
          <span
            data-testid={`column-count-${column.id}`}
            className="text-xs font-mono tabular-nums text-slate-500"
          >
            {tasks.length}
          </span>
        </div>

        <button
          type="button"
          onClick={() => {
            setError(null);
            setDueDate(column.id === 'today' ? addDaysIso(new Date(), 0) : '');
            onOpenInlineComposer(column.id);
          }}
          aria-label={`Quick add task to ${column.title}`}
          className="p-1.5 rounded-md text-slate-500 hover:text-slate-900 hover:bg-slate-200/70 transition-colors focus-visible:outline-2 focus-visible:outline-indigo-600"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      {isInlineComposerOpen && (
        <form
          onSubmit={handleInlineSubmit}
          className="mb-3 rounded-lg border border-indigo-300 bg-white p-3 shadow-xs"
        >
          <label htmlFor={`quick-add-${column.id}`} className="sr-only">
            Task title for {column.title}
          </label>
          <input
            id={`quick-add-${column.id}`}
            type="text"
            autoFocus
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (error) setError(null);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Escape') {
                e.stopPropagation();
                setError(null);
                onCloseInlineComposer();
              }
            }}
            placeholder={`Add to ${column.title}...`}
            className="w-full text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none"
          />
          {error && (
            <p role="alert" className="mt-1.5 text-xs text-red-600">
              {error}
            </p>
          )}
          <div className="mt-2.5 pt-2.5 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <select
                aria-label={`Priority for new task in ${column.title}`}
                value={priority}
                onChange={(e) => setPriority(e.target.value as Priority)}
                className="h-7 rounded border border-slate-200 bg-slate-50 px-1.5 text-xs font-medium text-slate-700 focus:border-indigo-600 focus:outline-none"
              >
                {PRIORITY_ORDER.map((p) => (
                  <option key={p} value={p}>
                    {PRIORITY_META[p].label}
                  </option>
                ))}
              </select>
              <input
                type="date"
                aria-label={`Due date for new task in ${column.title}`}
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="h-7 rounded border border-slate-200 bg-slate-50 px-1.5 text-xs text-slate-700 tabular-nums focus:border-indigo-600 focus:outline-none"
              />
            </div>
            <div className="flex items-center gap-1.5 ml-auto">
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  onCloseInlineComposer();
                }}
                className="px-2.5 py-1 rounded text-xs font-medium text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-2.5 py-1 rounded bg-indigo-600 text-xs font-medium text-white hover:bg-indigo-700"
              >
                Add
              </button>
            </div>
          </div>
        </form>
      )}

      <div className="flex-1 flex flex-col gap-2.5">
        {tasks.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center rounded-lg border border-dashed border-slate-300/80 bg-white/40 px-4 py-8 text-center">
            <p className="text-xs font-medium text-slate-600">
              {hasActiveFilters && totalColumnCount > 0
                ? 'No matching tasks'
                : `No tasks in ${column.title}`}
            </p>
            <p className="mt-1 text-xs text-slate-400">
              {hasActiveFilters && totalColumnCount > 0
                ? 'Adjust your search or priority filter.'
                : column.description}
            </p>
            {hasActiveFilters && totalColumnCount > 0 ? (
              <button
                type="button"
                onClick={onClearFilters}
                className="mt-3 text-xs font-medium text-indigo-600 hover:text-indigo-700"
              >
                Reset filters
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setError(null);
                  onOpenInlineComposer(column.id);
                }}
                className="mt-3 inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add task</span>
              </button>
            )}
          </div>
        ) : (
          tasks.map((task, idx) => {
            let indicator: 'before' | 'after' | null = null;
            if (isColumnDropActive && dropTarget) {
              if (dropTarget.index === idx) indicator = 'before';
              else if (idx === tasks.length - 1 && dropTarget.index >= tasks.length) {
                indicator = 'after';
              }
            }

            const taskTags = task.tagIds
              .map((id) => tags.find((t) => t.id === id))
              .filter((t): t is Tag => Boolean(t));

            return (
              <TaskCard
                key={task.id}
                task={task}
                taskTags={taskTags}
                isFocused={focusedTaskId === task.id}
                isGrabbed={grabbedTaskId === task.id}
                isDragging={draggingTaskId === task.id}
                onFocusCard={onFocusCard}
                onOpenTask={onOpenTask}
                onDeleteTask={onDeleteTask}
                onMoveByColumnDelta={onMoveByColumnDelta}
                onCardKeyDown={onCardKeyDown}
                onDragStart={onDragStart}
                onDragEnd={onDragEnd}
                onDragOverCard={onDragOverCard}
                onDropOnCard={onDropOnCard}
                dropIndicatorPosition={indicator}
              />
            );
          })
        )}
      </div>
    </section>
  );
}
