import type { DragEvent, KeyboardEvent } from 'react';
import { ArrowLeft, ArrowRight, Calendar, CheckCircle2, GripVertical, Trash2 } from 'lucide-react';
import { COLUMNS, PRIORITY_META, type ColumnId, type Tag, type Task } from '../types/kanban';
import { getDueDateDisplay } from '../utils/kanbanLogic';
import { PriorityLabel } from './PriorityLabel';
import { TagBadge } from './TagBadge';

interface TaskCardProps {
  task: Task;
  taskTags: Tag[];
  isFocused: boolean;
  isGrabbed: boolean;
  isDragging: boolean;
  onFocusCard: (taskId: string) => void;
  onOpenTask: (taskId: string) => void;
  onDeleteTask: (taskId: string) => void;
  onMoveByColumnDelta: (taskId: string, delta: -1 | 1) => void;
  onCardKeyDown: (e: KeyboardEvent<HTMLElement>, task: Task) => void;
  onDragStart: (e: DragEvent<HTMLElement>, task: Task) => void;
  onDragEnd: () => void;
  onDragOverCard: (e: DragEvent<HTMLElement>, task: Task) => void;
  onDropOnCard: (e: DragEvent<HTMLElement>, task: Task) => void;
  dropIndicatorPosition: 'before' | 'after' | null;
}

export function TaskCard({
  task,
  taskTags,
  isFocused,
  isGrabbed,
  isDragging,
  onFocusCard,
  onOpenTask,
  onDeleteTask,
  onMoveByColumnDelta,
  onCardKeyDown,
  onDragStart,
  onDragEnd,
  onDragOverCard,
  onDropOnCard,
  dropIndicatorPosition,
}: TaskCardProps) {
  const isDone = task.columnId === 'done';
  const dueDisplay = getDueDateDisplay(task.dueDate, new Date(), { isDone });
  const priorityMeta = PRIORITY_META[task.priority];
  const colIndex = COLUMNS.findIndex((c) => c.id === task.columnId);
  const canMoveLeft = colIndex > 0;
  const canMoveRight = colIndex < COLUMNS.length - 1;

  const dueColorClass = isDone
    ? 'text-slate-400'
    : dueDisplay.status === 'overdue'
      ? 'text-red-700 font-medium'
      : dueDisplay.status === 'today'
        ? 'text-amber-700 font-medium'
        : 'text-slate-500';

  const accessibleSummary = [
    task.title,
    `${priorityMeta.label} priority`,
    dueDisplay.label,
    taskTags.length > 0 ? `Labels: ${taskTags.map((t) => t.name).join(', ')}` : '',
    isGrabbed ? 'Grabbed for keyboard move' : '',
  ]
    .filter(Boolean)
    .join(', ');

  return (
    <div
      className="relative"
      onDragOver={(e) => onDragOverCard(e, task)}
      onDrop={(e) => onDropOnCard(e, task)}
    >
      {dropIndicatorPosition === 'before' && (
        <div
          aria-hidden="true"
          className="h-0.5 rounded-full bg-indigo-600 mb-2 transition-opacity"
        />
      )}

      <article
        data-testid={`task-card-${task.id}`}
        data-task-id={task.id}
        draggable={!isGrabbed}
        onDragStart={(e) => onDragStart(e, task)}
        onDragEnd={onDragEnd}
        onKeyDown={(e) => onCardKeyDown(e, task)}
        className={`group relative rounded-lg border bg-white p-3.5 transition-all duration-150 ${
          isDragging ? 'opacity-45 scale-[0.98]' : 'opacity-100'
        } ${
          isGrabbed
            ? 'border-indigo-600 ring-2 ring-indigo-600 bg-indigo-50/40 shadow-md -translate-y-0.5'
            : isFocused
              ? 'border-indigo-600 ring-2 ring-indigo-600/25 shadow-xs'
              : 'border-slate-200 hover:border-slate-300 shadow-xs'
        }`}
      >
        <div className="flex items-start gap-2">
          <span
            aria-hidden="true"
            className="mt-0.5 text-slate-300 group-hover:text-slate-400 cursor-grab active:cursor-grabbing shrink-0"
          >
            <GripVertical className="w-3.5 h-3.5" />
          </span>

          <div className="flex-1 min-w-0">
            <button
              type="button"
              data-task-trigger={task.id}
              aria-label={accessibleSummary}
              onFocus={() => onFocusCard(task.id)}
              onClick={() => onOpenTask(task.id)}
              className="w-full text-left focus:outline-none"
            >
              <h3
                className={`text-sm font-medium leading-snug break-words ${
                  isDone ? 'text-slate-500 line-through' : 'text-slate-900'
                }`}
              >
                {task.title}
              </h3>
              {task.description && (
                <p className="mt-1 text-xs text-slate-500 line-clamp-2 leading-relaxed">
                  {task.description}
                </p>
              )}
            </button>

            {taskTags.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {taskTags.map((tag) => (
                  <TagBadge key={tag.id} tag={tag} />
                ))}
              </div>
            )}

            <div className="relative mt-3 flex items-center justify-between gap-2 min-h-[26px]">
              <div className="flex items-center gap-2 min-w-0 flex-wrap">
                <PriorityLabel priority={task.priority} />

                {task.dueDate && (
                  <span
                    className={`inline-flex items-center gap-1 text-xs tabular-nums whitespace-nowrap ${dueColorClass}`}
                  >
                    {isDone ? (
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    ) : (
                      <Calendar className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    )}
                    <span>{dueDisplay.label}</span>
                  </span>
                )}
              </div>

              {!isGrabbed && (
                <div className="flex items-center gap-0.5 sm:absolute sm:right-0 sm:top-1/2 sm:-translate-y-1/2 sm:rounded-md sm:bg-white/95 sm:pl-1.5 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100 transition-opacity shrink-0">
                  <button
                    type="button"
                    disabled={!canMoveLeft}
                    onClick={() => onMoveByColumnDelta(task.id, -1)}
                    aria-label={`Move "${task.title}" left`}
                    className="p-1.5 rounded text-slate-500 hover:text-slate-800 hover:bg-slate-100 disabled:text-slate-300 disabled:pointer-events-none focus-visible:outline-2 focus-visible:outline-indigo-600"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    disabled={!canMoveRight}
                    onClick={() => onMoveByColumnDelta(task.id, 1)}
                    aria-label={`Move "${task.title}" right`}
                    className="p-1.5 rounded text-slate-500 hover:text-slate-800 hover:bg-slate-100 disabled:text-slate-300 disabled:pointer-events-none focus-visible:outline-2 focus-visible:outline-indigo-600"
                  >
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteTask(task.id)}
                    aria-label={`Delete "${task.title}"`}
                    className="p-1.5 rounded text-slate-500 hover:text-red-600 hover:bg-red-50 focus-visible:outline-2 focus-visible:outline-indigo-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>

            {isGrabbed && (
              <p className="mt-2 pt-2 border-t border-indigo-200 text-[11px] font-medium text-indigo-700">
                Moving card — Arrows to reposition, Space or Enter to drop, Esc to cancel
              </p>
            )}
          </div>
        </div>
      </article>

      {dropIndicatorPosition === 'after' && (
        <div
          aria-hidden="true"
          className="h-0.5 rounded-full bg-indigo-600 mt-2 transition-opacity"
        />
      )}
    </div>
  );
}

export type DropTarget = {
  columnId: ColumnId;
  index: number;
} | null;
