import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type DragEvent,
  type KeyboardEvent as ReactKeyboardEvent,
} from 'react';
import { Undo2, X } from 'lucide-react';
import { KanbanColumn } from './components/KanbanColumn';
import { QuickCreateModal } from './components/QuickCreateModal';
import { ShortcutsModal } from './components/ShortcutsModal';
import { TagManagerModal } from './components/TagManagerModal';
import type { DropTarget } from './components/TaskCard';
import { TaskDetailDrawer } from './components/TaskDetailDrawer';
import { Toolbar } from './components/Toolbar';
import { TopBar } from './components/TopBar';
import {
  COLUMNS,
  type ColumnId,
  type Priority,
  type Tag,
  type TagColorId,
  type TagDraft,
  type Task,
  type TaskDraft,
  type ViewFilter,
} from './types/kanban';
import {
  createTag,
  createTask,
  deleteTag,
  deleteTask,
  filterTasks,
  getColumnTasks,
  getNextFocusTaskId,
  loadBoardFromStorage,
  loadTagsFromStorage,
  moveTask,
  moveTaskByOffset,
  saveBoardToStorage,
  saveTagsToStorage,
  updateTag,
  updateTask,
} from './utils/kanbanLogic';

interface DeletedSnapshot {
  task: Task;
  previousTasks: Task[];
}

export default function App() {
  const [tasks, setTasks] = useState<Task[]>(() =>
    loadBoardFromStorage(typeof window !== 'undefined' ? window.localStorage : null)
  );
  const [tags, setTags] = useState<Tag[]>(() =>
    loadTagsFromStorage(typeof window !== 'undefined' ? window.localStorage : null)
  );
  const [query, setQuery] = useState('');
  const [priorityFilter, setPriorityFilter] = useState<Priority | 'all'>('all');
  const [tagColorFilter, setTagColorFilter] = useState<TagColorId | 'all'>('all');
  const [tagIdFilter, setTagIdFilter] = useState<string | 'all'>('all');
  const [activeView, setActiveView] = useState<ViewFilter>('all');

  const [focusedTaskId, setFocusedTaskId] = useState<string | null>(null);
  const [grabbedTaskId, setGrabbedTaskId] = useState<string | null>(null);
  const preGrabTasksRef = useRef<Task[] | null>(null);

  const [draggingTaskId, setDraggingTaskId] = useState<string | null>(null);
  const [dropTarget, setDropTarget] = useState<DropTarget>(null);

  const [inlineComposerColumn, setInlineComposerColumn] = useState<ColumnId | null>(null);
  const [isQuickCreateOpen, setIsQuickCreateOpen] = useState(false);
  const [quickCreateColumn, setQuickCreateColumn] = useState<ColumnId>('today');
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [isShortcutsOpen, setIsShortcutsOpen] = useState(false);
  const [isTagManagerOpen, setIsTagManagerOpen] = useState(false);

  const [deletedSnapshot, setDeletedSnapshot] = useState<DeletedSnapshot | null>(null);
  const [announcement, setAnnouncement] = useState('');

  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const undoTimerRef = useRef<number | null>(null);

  useEffect(() => {
    saveBoardToStorage(window.localStorage, tasks);
  }, [tasks]);

  useEffect(() => {
    saveTagsToStorage(window.localStorage, tags);
  }, [tags]);

  const visibleTasks = useMemo(
    () =>
      filterTasks(
        tasks,
        {
          query,
          priority: priorityFilter,
          view: activeView,
          tagColor: tagColorFilter,
          tagId: tagIdFilter,
        },
        new Date(),
        tags
      ),
    [tasks, query, priorityFilter, activeView, tagColorFilter, tagIdFilter, tags]
  );

  const hasActiveFilters =
    query.trim().length > 0 ||
    priorityFilter !== 'all' ||
    activeView !== 'all' ||
    tagColorFilter !== 'all' ||
    tagIdFilter !== 'all';

  const editingTask = useMemo(
    () => tasks.find((t) => t.id === editingTaskId) ?? null,
    [tasks, editingTaskId]
  );

  const focusTaskElement = useCallback((taskId: string | null) => {
    setFocusedTaskId(taskId);
    if (!taskId) return;
    requestAnimationFrame(() => {
      const el = document.querySelector<HTMLElement>(`[data-task-trigger="${taskId}"]`);
      el?.focus();
    });
  }, []);

  const handleClearFilters = useCallback(() => {
    setQuery('');
    setPriorityFilter('all');
    setTagColorFilter('all');
    setTagIdFilter('all');
    setActiveView('all');
  }, []);

  const handleCreateTag = useCallback(
    (draft: TagDraft): { ok: boolean; created?: Tag; error?: string } => {
      const result = createTag(tags, draft);
      if (result.error || !result.created) {
        return { ok: false, error: result.error };
      }
      setTags(result.tags);
      setAnnouncement(`Created label "${result.created.name}".`);
      return { ok: true, created: result.created };
    },
    [tags]
  );

  const handleUpdateTag = useCallback(
    (tagId: string, patch: Partial<TagDraft>): { ok: boolean; error?: string } => {
      const result = updateTag(tags, tagId, patch);
      if (result.error) {
        return { ok: false, error: result.error };
      }
      setTags(result.tags);
      setAnnouncement('Label updated.');
      return { ok: true };
    },
    [tags]
  );

  const handleDeleteTag = useCallback(
    (tagId: string) => {
      const target = tags.find((t) => t.id === tagId);
      const result = deleteTag(tags, tasks, tagId);
      setTags(result.tags);
      setTasks(result.tasks);
      if (tagIdFilter === tagId) {
        setTagIdFilter('all');
      }
      if (target) {
        setAnnouncement(`Deleted label "${target.name}".`);
      }
    },
    [tags, tasks, tagIdFilter]
  );

  const handleQuickCreate = useCallback(
    (draft: TaskDraft): { ok: boolean; error?: string } => {
      const result = createTask(tasks, draft);
      if (result.error || !result.created) {
        return { ok: false, error: result.error };
      }
      setTasks(result.tasks);
      setAnnouncement(`Created task "${result.created.title}".`);
      focusTaskElement(result.created.id);
      return { ok: true };
    },
    [tasks, focusTaskElement]
  );

  const handleUpdateTask = useCallback(
    (taskId: string, patch: Partial<TaskDraft>): { ok: boolean; error?: string } => {
      const result = updateTask(tasks, taskId, patch);
      if (result.error) {
        return { ok: false, error: result.error };
      }
      setTasks(result.tasks);
      setAnnouncement('Task updated.');
      return { ok: true };
    },
    [tasks]
  );

  const handleDeleteTask = useCallback(
    (taskId: string) => {
      const target = tasks.find((t) => t.id === taskId);
      if (!target) return;

      const nextFocusId =
        getNextFocusTaskId(visibleTasks, taskId, 'down') !== taskId
          ? getNextFocusTaskId(visibleTasks, taskId, 'down')
          : getNextFocusTaskId(visibleTasks, taskId, 'up') !== taskId
            ? getNextFocusTaskId(visibleTasks, taskId, 'up')
            : null;

      setDeletedSnapshot({ task: target, previousTasks: tasks });
      setTasks((prev) => deleteTask(prev, taskId));
      if (grabbedTaskId === taskId) {
        setGrabbedTaskId(null);
        preGrabTasksRef.current = null;
      }
      if (editingTaskId === taskId) {
        setEditingTaskId(null);
      }

      if (undoTimerRef.current) {
        window.clearTimeout(undoTimerRef.current);
      }
      undoTimerRef.current = window.setTimeout(() => {
        setDeletedSnapshot(null);
      }, 6000);

      setAnnouncement(`Deleted "${target.title}".`);
      if (nextFocusId && nextFocusId !== taskId) {
        focusTaskElement(nextFocusId);
      } else {
        setFocusedTaskId(null);
      }
    },
    [tasks, visibleTasks, grabbedTaskId, editingTaskId, focusTaskElement]
  );

  const handleUndoDelete = useCallback(() => {
    if (!deletedSnapshot) return;
    if (undoTimerRef.current) {
      window.clearTimeout(undoTimerRef.current);
    }
    const restoredId = deletedSnapshot.task.id;
    setTasks(deletedSnapshot.previousTasks);
    setDeletedSnapshot(null);
    setAnnouncement(`Restored "${deletedSnapshot.task.title}".`);
    focusTaskElement(restoredId);
  }, [deletedSnapshot, focusTaskElement]);

  const handleMoveByColumnDelta = useCallback(
    (taskId: string, delta: -1 | 1) => {
      setTasks((prev) => {
        const next = moveTaskByOffset(prev, taskId, { columnDelta: delta });
        const moved = next.find((t) => t.id === taskId);
        if (moved) {
          const colTitle = COLUMNS.find((c) => c.id === moved.columnId)?.title ?? moved.columnId;
          setAnnouncement(`Moved "${moved.title}" to ${colTitle}.`);
        }
        return next;
      });
      focusTaskElement(taskId);
    },
    [focusTaskElement]
  );

  const handleOpenNewTaskModal = useCallback(() => {
    const focusedTask = tasks.find((t) => t.id === focusedTaskId);
    setQuickCreateColumn(focusedTask?.columnId ?? 'today');
    setInlineComposerColumn(null);
    setIsQuickCreateOpen(true);
  }, [tasks, focusedTaskId]);

  useEffect(() => {
    const handleGlobalKeyDown = (e: globalThis.KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isEditable =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement ||
        Boolean(target?.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
        return;
      }

      if (isQuickCreateOpen || editingTaskId || isShortcutsOpen || isTagManagerOpen) {
        return;
      }

      if (isEditable) {
        if (target === searchInputRef.current) {
          if (e.key === 'Escape') {
            e.preventDefault();
            if (query) {
              setQuery('');
            } else {
              searchInputRef.current?.blur();
            }
          } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            const firstId = getNextFocusTaskId(visibleTasks, null, 'down');
            if (firstId) focusTaskElement(firstId);
          }
        }
        return;
      }

      if (e.key === '/') {
        e.preventDefault();
        searchInputRef.current?.focus();
        searchInputRef.current?.select();
        return;
      }

      if (e.key === '?') {
        e.preventDefault();
        setIsShortcutsOpen((prev) => !prev);
        return;
      }

      if ((e.key === 'c' || e.key === 'n') && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        handleOpenNewTaskModal();
        return;
      }

      if (e.key === 'Escape') {
        if (grabbedTaskId) {
          e.preventDefault();
          if (preGrabTasksRef.current) {
            setTasks(preGrabTasksRef.current);
          }
          preGrabTasksRef.current = null;
          setGrabbedTaskId(null);
          setAnnouncement('Move cancelled.');
          return;
        }
        if (inlineComposerColumn) {
          setInlineComposerColumn(null);
          return;
        }
        if (hasActiveFilters) {
          e.preventDefault();
          handleClearFilters();
          return;
        }
      }

      const isArrowOrVim =
        e.key === 'ArrowUp' ||
        e.key === 'ArrowDown' ||
        e.key === 'ArrowLeft' ||
        e.key === 'ArrowRight' ||
        (!e.metaKey &&
          !e.ctrlKey &&
          !e.altKey &&
          ['h', 'j', 'k', 'l'].includes(e.key.toLowerCase()));

      if (isArrowOrVim && !focusedTaskId) {
        e.preventDefault();
        const firstId = getNextFocusTaskId(visibleTasks, null, 'down');
        if (firstId) focusTaskElement(firstId);
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [
    isQuickCreateOpen,
    editingTaskId,
    isShortcutsOpen,
    isTagManagerOpen,
    query,
    visibleTasks,
    grabbedTaskId,
    inlineComposerColumn,
    hasActiveFilters,
    focusedTaskId,
    focusTaskElement,
    handleOpenNewTaskModal,
    handleClearFilters,
  ]);

  const handleCardKeyDown = useCallback(
    (e: ReactKeyboardEvent<HTMLElement>, task: Task) => {
      const key = e.key;
      const lower = key.toLowerCase();

      if (key === ' ') {
        e.preventDefault();
        if (grabbedTaskId === task.id) {
          setGrabbedTaskId(null);
          preGrabTasksRef.current = null;
          const colTitle = COLUMNS.find((c) => c.id === task.columnId)?.title ?? task.columnId;
          setAnnouncement(`Dropped "${task.title}" in ${colTitle}.`);
        } else {
          preGrabTasksRef.current = tasks;
          setGrabbedTaskId(task.id);
          setAnnouncement(
            `Grabbed "${task.title}". Use arrow keys to move, Space or Enter to drop, Escape to cancel.`
          );
        }
        return;
      }

      if (key === 'Enter' && grabbedTaskId === task.id) {
        e.preventDefault();
        setGrabbedTaskId(null);
        preGrabTasksRef.current = null;
        const colTitle = COLUMNS.find((c) => c.id === task.columnId)?.title ?? task.columnId;
        setAnnouncement(`Dropped "${task.title}" in ${colTitle}.`);
        return;
      }

      if (lower === 'e' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        setEditingTaskId(task.id);
        return;
      }

      if (key === 'Backspace' || key === 'Delete') {
        e.preventDefault();
        handleDeleteTask(task.id);
        return;
      }

      if (['1', '2', '3', '4'].includes(key) && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        const priorityMap: Record<string, Priority> = {
          '1': 'urgent',
          '2': 'high',
          '3': 'medium',
          '4': 'low',
        };
        const nextPriority = priorityMap[key];
        handleUpdateTask(task.id, { priority: nextPriority });
        setAnnouncement(`Set priority to ${nextPriority}.`);
        return;
      }

      const directionMap: Record<string, 'up' | 'down' | 'left' | 'right'> = {
        ArrowUp: 'up',
        ArrowDown: 'down',
        ArrowLeft: 'left',
        ArrowRight: 'right',
        k: 'up',
        j: 'down',
        h: 'left',
        l: 'right',
      };

      const direction = directionMap[key] ?? directionMap[lower];
      if (!direction) return;

      e.preventDefault();
      e.stopPropagation();

      if (e.shiftKey || grabbedTaskId === task.id) {
        const offset =
          direction === 'left'
            ? { columnDelta: -1 }
            : direction === 'right'
              ? { columnDelta: 1 }
              : direction === 'up'
                ? { rowDelta: -1 }
                : { rowDelta: 1 };

        setTasks((prev) => {
          const next = moveTaskByOffset(prev, task.id, offset);
          const moved = next.find((t) => t.id === task.id);
          if (moved) {
            const colTitle = COLUMNS.find((c) => c.id === moved.columnId)?.title ?? moved.columnId;
            setAnnouncement(`Moved "${moved.title}" to ${colTitle}.`);
          }
          return next;
        });
        focusTaskElement(task.id);
      } else {
        const nextId = getNextFocusTaskId(visibleTasks, task.id, direction);
        if (nextId) focusTaskElement(nextId);
      }
    },
    [
      grabbedTaskId,
      tasks,
      visibleTasks,
      focusTaskElement,
      handleDeleteTask,
      handleUpdateTask,
    ]
  );

  const handleDragStart = useCallback((e: DragEvent<HTMLElement>, task: Task) => {
    setDraggingTaskId(task.id);
    e.dataTransfer.effectAllowed = 'move';
    e.dataTransfer.setData('text/plain', task.id);
  }, []);

  const handleDragEnd = useCallback(() => {
    setDraggingTaskId(null);
    setDropTarget(null);
  }, []);

  const handleDragOverCard = useCallback(
    (e: DragEvent<HTMLElement>, targetTask: Task) => {
      e.preventDefault();
      e.stopPropagation();
      e.dataTransfer.dropEffect = 'move';

      const rect = e.currentTarget.getBoundingClientRect();
      const isBefore = e.clientY < rect.top + rect.height / 2;
      const colTasks = getColumnTasks(visibleTasks, targetTask.columnId);
      const idx = colTasks.findIndex((t) => t.id === targetTask.id);
      const targetIndex = idx === -1 ? colTasks.length : isBefore ? idx : idx + 1;

      setDropTarget({ columnId: targetTask.columnId, index: targetIndex });
    },
    [visibleTasks]
  );

  const handleDragOverColumn = useCallback(
    (e: DragEvent<HTMLElement>, columnId: ColumnId) => {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      const colTasks = getColumnTasks(visibleTasks, columnId);
      setDropTarget((prev) =>
        prev?.columnId === columnId ? prev : { columnId, index: colTasks.length }
      );
    },
    [visibleTasks]
  );

  const commitDrop = useCallback(
    (taskId: string, targetColumnId: ColumnId, rawIndex: number) => {
      setTasks((prev) => {
        const moving = prev.find((t) => t.id === taskId);
        if (!moving) return prev;
        let adjustedIndex = rawIndex;
        if (moving.columnId === targetColumnId) {
          const colTasks = getColumnTasks(prev, targetColumnId);
          const oldIdx = colTasks.findIndex((t) => t.id === taskId);
          if (oldIdx !== -1 && oldIdx < rawIndex) {
            adjustedIndex = Math.max(0, rawIndex - 1);
          }
        }
        const next = moveTask(prev, taskId, targetColumnId, adjustedIndex);
        const colTitle = COLUMNS.find((c) => c.id === targetColumnId)?.title ?? targetColumnId;
        setAnnouncement(`Moved "${moving.title}" to ${colTitle}.`);
        return next;
      });
      setDraggingTaskId(null);
      setDropTarget(null);
    },
    []
  );

  const handleDropOnCard = useCallback(
    (e: DragEvent<HTMLElement>, targetTask: Task) => {
      e.preventDefault();
      e.stopPropagation();
      const draggedId = draggingTaskId || e.dataTransfer.getData('text/plain');
      if (!draggedId || draggedId === targetTask.id) {
        setDraggingTaskId(null);
        setDropTarget(null);
        return;
      }

      const rect = e.currentTarget.getBoundingClientRect();
      const isBefore = e.clientY < rect.top + rect.height / 2;
      const colTasks = getColumnTasks(visibleTasks, targetTask.columnId);
      const idx = colTasks.findIndex((t) => t.id === targetTask.id);
      const targetIndex = idx === -1 ? colTasks.length : isBefore ? idx : idx + 1;

      commitDrop(draggedId, targetTask.columnId, targetIndex);
    },
    [draggingTaskId, visibleTasks, commitDrop]
  );

  const handleDropOnColumn = useCallback(
    (e: DragEvent<HTMLElement>, columnId: ColumnId) => {
      e.preventDefault();
      const draggedId = draggingTaskId || e.dataTransfer.getData('text/plain');
      if (!draggedId) {
        setDraggingTaskId(null);
        setDropTarget(null);
        return;
      }
      const colTasks = getColumnTasks(visibleTasks, columnId);
      const targetIndex =
        dropTarget?.columnId === columnId ? dropTarget.index : colTasks.length;
      commitDrop(draggedId, columnId, targetIndex);
    },
    [draggingTaskId, visibleTasks, dropTarget, commitDrop]
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F7F9] text-slate-900">
      <TopBar
        activeView={activeView}
        onSelectView={setActiveView}
        onOpenShortcuts={() => setIsShortcutsOpen(true)}
        onOpenNewTask={handleOpenNewTaskModal}
      />

      <main id="board" className="flex-1 flex flex-col">
        <Toolbar
          searchInputRef={searchInputRef}
          query={query}
          onQueryChange={setQuery}
          priorityFilter={priorityFilter}
          onPriorityFilterChange={setPriorityFilter}
          tagColorFilter={tagColorFilter}
          onTagColorFilterChange={setTagColorFilter}
          tagIdFilter={tagIdFilter}
          onTagIdFilterChange={setTagIdFilter}
          tags={tags}
          onOpenTagManager={() => setIsTagManagerOpen(true)}
          activeView={activeView}
          onSelectView={setActiveView}
          onOpenShortcuts={() => setIsShortcutsOpen(true)}
          visibleCount={visibleTasks.length}
          totalCount={tasks.length}
          hasActiveFilters={hasActiveFilters}
          onClearFilters={handleClearFilters}
        />

        <div className="max-w-[1440px] w-full mx-auto px-4 sm:px-6 pb-8 flex-1">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 items-start">
            {COLUMNS.map((column) => {
              const colTasks = getColumnTasks(visibleTasks, column.id);
              const totalColumnCount = getColumnTasks(tasks, column.id).length;

              return (
                <KanbanColumn
                  key={column.id}
                  column={column}
                  tasks={colTasks}
                  tags={tags}
                  totalColumnCount={totalColumnCount}
                  hasActiveFilters={hasActiveFilters}
                  focusedTaskId={focusedTaskId}
                  grabbedTaskId={grabbedTaskId}
                  draggingTaskId={draggingTaskId}
                  dropTarget={dropTarget}
                  isInlineComposerOpen={inlineComposerColumn === column.id}
                  onOpenInlineComposer={(colId) => setInlineComposerColumn(colId)}
                  onCloseInlineComposer={() => setInlineComposerColumn(null)}
                  onQuickCreateTask={handleQuickCreate}
                  onClearFilters={handleClearFilters}
                  onFocusCard={setFocusedTaskId}
                  onOpenTask={(id) => setEditingTaskId(id)}
                  onDeleteTask={handleDeleteTask}
                  onMoveByColumnDelta={handleMoveByColumnDelta}
                  onCardKeyDown={handleCardKeyDown}
                  onDragStart={handleDragStart}
                  onDragEnd={handleDragEnd}
                  onDragOverColumn={handleDragOverColumn}
                  onDragOverCard={handleDragOverCard}
                  onDropOnColumn={handleDropOnColumn}
                  onDropOnCard={handleDropOnCard}
                />
              );
            })}
          </div>
        </div>
      </main>

      <QuickCreateModal
        isOpen={isQuickCreateOpen}
        defaultColumnId={quickCreateColumn}
        tags={tags}
        onClose={() => setIsQuickCreateOpen(false)}
        onCreate={handleQuickCreate}
        onCreateTag={handleCreateTag}
      />

      <TaskDetailDrawer
        task={editingTask}
        tags={tags}
        onClose={() => setEditingTaskId(null)}
        onUpdate={handleUpdateTask}
        onDelete={handleDeleteTask}
        onCreateTag={handleCreateTag}
      />

      <TagManagerModal
        isOpen={isTagManagerOpen}
        tags={tags}
        tasks={tasks}
        onClose={() => setIsTagManagerOpen(false)}
        onCreateTag={handleCreateTag}
        onUpdateTag={handleUpdateTag}
        onDeleteTag={handleDeleteTag}
      />

      <ShortcutsModal
        isOpen={isShortcutsOpen}
        onClose={() => setIsShortcutsOpen(false)}
      />

      {deletedSnapshot && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-40 flex items-center gap-3 rounded-lg border border-slate-800 bg-slate-900 px-4 py-2.5 text-sm text-white shadow-lg"
        >
          <span className="max-w-[220px] truncate">
            Deleted &ldquo;{deletedSnapshot.task.title}&rdquo;
          </span>
          <button
            type="button"
            onClick={handleUndoDelete}
            className="inline-flex items-center gap-1 rounded bg-slate-800 px-2.5 py-1 text-xs font-medium text-indigo-300 hover:bg-slate-700 hover:text-white"
          >
            <Undo2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Undo</span>
          </button>
          <button
            type="button"
            onClick={() => setDeletedSnapshot(null)}
            aria-label="Dismiss notification"
            className="p-1 text-slate-400 hover:text-white"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      <div aria-live="polite" className="sr-only">
        {announcement}
      </div>
    </div>
  );
}
