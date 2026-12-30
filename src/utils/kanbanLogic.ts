import {
  COLUMNS,
  TAG_COLORS,
  type ColumnId,
  type FilterState,
  type Priority,
  type Tag,
  type TagColorId,
  type TagDraft,
  type Task,
  type TaskDraft,
} from '../types/kanban';

export const STORAGE_KEY = 'cadence.kanban.tasks.v1';
export const TAGS_STORAGE_KEY = 'cadence.kanban.tags.v1';

export type DueDateStatus = 'overdue' | 'today' | 'soon' | 'upcoming' | 'none';

export interface DueDateDisplay {
  status: DueDateStatus;
  label: string;
  isoDate: string | null;
}

export function toLocalIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function addDaysIso(baseDate: Date, offsetDays: number): string {
  const next = new Date(baseDate.getFullYear(), baseDate.getMonth(), baseDate.getDate() + offsetDays);
  return toLocalIsoDate(next);
}

export function parseLocalIsoDate(isoDate: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const parsed = new Date(year, month, day);
  if (
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== month ||
    parsed.getDate() !== day
  ) {
    return null;
  }
  return parsed;
}

export function getDueDateDisplay(
  dueDate: string | null,
  referenceDate: Date = new Date(),
  options?: { isDone?: boolean }
): DueDateDisplay {
  if (!dueDate) {
    return { status: 'none', label: 'No due date', isoDate: null };
  }
  const parsed = parseLocalIsoDate(dueDate);
  if (!parsed) {
    return { status: 'none', label: 'No due date', isoDate: null };
  }

  const todayStart = new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  );
  const diffDays = Math.round((parsed.getTime() - todayStart.getTime()) / (1000 * 60 * 60 * 24));
  const formattedShort = parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
  });

  if (options?.isDone) {
    return {
      status: 'upcoming',
      label: formattedShort,
      isoDate: dueDate,
    };
  }

  if (diffDays < 0) {
    return {
      status: 'overdue',
      label: `Overdue · ${formattedShort}`,
      isoDate: dueDate,
    };
  }
  if (diffDays === 0) {
    return { status: 'today', label: 'Due Today', isoDate: dueDate };
  }
  if (diffDays === 1) {
    return { status: 'soon', label: 'Tomorrow', isoDate: dueDate };
  }
  if (diffDays <= 3) {
    return { status: 'soon', label: formattedShort, isoDate: dueDate };
  }
  return { status: 'upcoming', label: formattedShort, isoDate: dueDate };
}

export function createSeedTags(): Tag[] {
  return [
    { id: 'tag-design', name: 'Design', color: 'violet' },
    { id: 'tag-keyboard', name: 'Keyboard', color: 'indigo' },
    { id: 'tag-backend', name: 'Backend', color: 'amber' },
    { id: 'tag-mobile', name: 'Mobile', color: 'emerald' },
  ];
}

export function createSeedTasks(referenceDate: Date = new Date()): Task[] {
  const nowIso = referenceDate.toISOString();
  return [
    {
      id: 'task-1',
      title: 'Finalize Q1 design system tokens',
      description: 'Audit spacing scale, tabular numeral styles, and contrast ratios across light surfaces.',
      columnId: 'today',
      priority: 'urgent',
      dueDate: addDaysIso(referenceDate, -1),
      tagIds: ['tag-design'],
      order: 0,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'task-2',
      title: 'Implement keyboard drag-and-drop announcements',
      description: 'Ensure screen readers and visual focus indicators stay synced when lifting cards with Space.',
      columnId: 'in_progress',
      priority: 'high',
      dueDate: addDaysIso(referenceDate, 0),
      tagIds: ['tag-keyboard'],
      order: 0,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'task-3',
      title: 'Benchmark instant search filter latency',
      description: 'Verify filtering stays under 16ms across 200+ active tasks without input lag.',
      columnId: 'in_progress',
      priority: 'medium',
      dueDate: addDaysIso(referenceDate, 2),
      tagIds: ['tag-keyboard', 'tag-backend'],
      order: 1,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'task-4',
      title: 'Draft onboarding checklist for new contributors',
      description: 'Include shortcut cheat sheet, column etiquette, and weekly triage cadence.',
      columnId: 'today',
      priority: 'medium',
      dueDate: addDaysIso(referenceDate, 1),
      tagIds: ['tag-design'],
      order: 1,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'task-5',
      title: 'Migrate legacy webhook retry queue',
      description: 'Move exponential backoff config into environment-driven worker settings.',
      columnId: 'backlog',
      priority: 'high',
      dueDate: addDaysIso(referenceDate, 4),
      tagIds: ['tag-backend'],
      order: 0,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'task-6',
      title: 'Archive sprint 14 retrospective notes',
      description: 'Consolidate action items and assign follow-up owners before next planning session.',
      columnId: 'backlog',
      priority: 'low',
      dueDate: addDaysIso(referenceDate, 7),
      tagIds: [],
      order: 1,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'task-7',
      title: 'Review mobile column swipe affordances',
      description: 'Check touch target heights (44px+) and column switcher ergonomics on 390px viewports.',
      columnId: 'backlog',
      priority: 'medium',
      dueDate: null,
      tagIds: ['tag-mobile', 'tag-design'],
      order: 2,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'task-8',
      title: 'Ship zero-latency local persistence layer',
      description: 'Validate schema recovery when local storage contains malformed or partial entries.',
      columnId: 'done',
      priority: 'high',
      dueDate: addDaysIso(referenceDate, -2),
      tagIds: ['tag-backend'],
      order: 0,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
    {
      id: 'task-9',
      title: 'Set up automated build and lint gates',
      description: 'Confirm TypeScript strict checks and Vite production bundle build cleanly.',
      columnId: 'done',
      priority: 'low',
      dueDate: addDaysIso(referenceDate, -3),
      tagIds: [],
      order: 1,
      createdAt: nowIso,
      updatedAt: nowIso,
    },
  ];
}

export function isValidTagColor(color: unknown): color is TagColorId {
  return typeof color === 'string' && Object.prototype.hasOwnProperty.call(TAG_COLORS, color);
}

export function sanitizeTagDraft(
  draft: TagDraft,
  existingTags: Tag[],
  ignoreTagId?: string
): {
  valid: boolean;
  error?: string;
  value?: { name: string; color: TagColorId };
} {
  const trimmedName = draft.name.trim();
  if (!trimmedName) {
    return { valid: false, error: 'Tag name is required.' };
  }
  if (trimmedName.length > 24) {
    return { valid: false, error: 'Tag name must be 24 characters or fewer.' };
  }
  const duplicate = existingTags.find(
    (t) => t.id !== ignoreTagId && t.name.toLowerCase() === trimmedName.toLowerCase()
  );
  if (duplicate) {
    return { valid: false, error: `Tag "${duplicate.name}" already exists.` };
  }
  const color: TagColorId = isValidTagColor(draft.color) ? draft.color : 'indigo';
  return { valid: true, value: { name: trimmedName, color } };
}

export function createTag(
  tags: Tag[],
  draft: TagDraft,
  idGenerator: () => string = () =>
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? `tag-${crypto.randomUUID().slice(0, 8)}`
      : `tag-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`
): { tags: Tag[]; created?: Tag; error?: string } {
  const sanitized = sanitizeTagDraft(draft, tags);
  if (!sanitized.valid || !sanitized.value) {
    return { tags, error: sanitized.error ?? 'Invalid tag.' };
  }
  const created: Tag = {
    id: idGenerator(),
    name: sanitized.value.name,
    color: sanitized.value.color,
  };
  return {
    tags: [...tags, created],
    created,
  };
}

export function updateTag(
  tags: Tag[],
  tagId: string,
  patch: Partial<TagDraft>
): { tags: Tag[]; error?: string } {
  const existing = tags.find((t) => t.id === tagId);
  if (!existing) {
    return { tags, error: 'Tag not found.' };
  }
  const sanitized = sanitizeTagDraft(
    {
      name: patch.name !== undefined ? patch.name : existing.name,
      color: patch.color !== undefined ? patch.color : existing.color,
    },
    tags,
    tagId
  );
  if (!sanitized.valid || !sanitized.value) {
    return { tags, error: sanitized.error ?? 'Invalid tag update.' };
  }
  return {
    tags: tags.map((t) => (t.id === tagId ? { ...t, ...sanitized.value } : t)),
  };
}

export function deleteTag(
  tags: Tag[],
  tasks: Task[],
  tagId: string
): { tags: Tag[]; tasks: Task[] } {
  return {
    tags: tags.filter((t) => t.id !== tagId),
    tasks: tasks.map((task) =>
      task.tagIds.includes(tagId)
        ? { ...task, tagIds: task.tagIds.filter((id) => id !== tagId) }
        : task
    ),
  };
}

export function sanitizeTaskDraft(draft: TaskDraft): {
  valid: boolean;
  error?: string;
  value?: {
    title: string;
    description: string;
    columnId: ColumnId;
    priority: Priority;
    dueDate: string | null;
    tagIds: string[];
  };
} {
  const trimmedTitle = draft.title.trim();
  if (!trimmedTitle) {
    return { valid: false, error: 'Task title is required.' };
  }
  if (trimmedTitle.length > 140) {
    return { valid: false, error: 'Task title must be 140 characters or fewer.' };
  }

  const trimmedDescription = (draft.description ?? '').trim().slice(0, 1000);
  const validColumn = COLUMNS.some((c) => c.id === draft.columnId) ? draft.columnId : 'backlog';
  const validPriority: Priority =
    draft.priority === 'urgent' ||
    draft.priority === 'high' ||
    draft.priority === 'medium' ||
    draft.priority === 'low'
      ? draft.priority
      : 'medium';

  const normalizedDueDate =
    draft.dueDate && parseLocalIsoDate(draft.dueDate) ? draft.dueDate : null;

  const uniqueTagIds = Array.from(
    new Set((draft.tagIds ?? []).filter((id): id is string => typeof id === 'string' && id.length > 0))
  );

  return {
    valid: true,
    value: {
      title: trimmedTitle,
      description: trimmedDescription,
      columnId: validColumn,
      priority: validPriority,
      dueDate: normalizedDueDate,
      tagIds: uniqueTagIds,
    },
  };
}

export function createTask(
  tasks: Task[],
  draft: TaskDraft,
  now: Date = new Date(),
  idGenerator: () => string = () =>
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? `task-${crypto.randomUUID().slice(0, 8)}`
      : `task-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
): { tasks: Task[]; created?: Task; error?: string } {
  const sanitized = sanitizeTaskDraft(draft);
  if (!sanitized.valid || !sanitized.value) {
    return { tasks, error: sanitized.error ?? 'Invalid task input.' };
  }

  const columnTasks = getColumnTasks(tasks, sanitized.value.columnId);
  const nowIso = now.toISOString();
  const newTask: Task = {
    id: idGenerator(),
    title: sanitized.value.title,
    description: sanitized.value.description,
    columnId: sanitized.value.columnId,
    priority: sanitized.value.priority,
    dueDate: sanitized.value.dueDate,
    tagIds: sanitized.value.tagIds,
    order: columnTasks.length,
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  return {
    tasks: [...tasks, newTask],
    created: newTask,
  };
}

export function updateTask(
  tasks: Task[],
  taskId: string,
  patch: Partial<TaskDraft>,
  now: Date = new Date()
): { tasks: Task[]; error?: string } {
  const existing = tasks.find((t) => t.id === taskId);
  if (!existing) {
    return { tasks, error: 'Task not found.' };
  }

  const mergedDraft: TaskDraft = {
    title: patch.title !== undefined ? patch.title : existing.title,
    description: patch.description !== undefined ? patch.description : existing.description,
    columnId: patch.columnId !== undefined ? patch.columnId : existing.columnId,
    priority: patch.priority !== undefined ? patch.priority : existing.priority,
    dueDate: patch.dueDate !== undefined ? patch.dueDate : existing.dueDate,
    tagIds: patch.tagIds !== undefined ? patch.tagIds : existing.tagIds,
  };

  const sanitized = sanitizeTaskDraft(mergedDraft);
  if (!sanitized.valid || !sanitized.value) {
    return { tasks, error: sanitized.error ?? 'Invalid task update.' };
  }

  const targetColumnChanged = sanitized.value.columnId !== existing.columnId;
  const nowIso = now.toISOString();

  let updated = tasks.map((t) =>
    t.id === taskId
      ? {
          ...t,
          ...sanitized.value,
          updatedAt: nowIso,
        }
      : t
  );

  if (targetColumnChanged) {
    const destTasks = getColumnTasks(
      updated.filter((t) => t.id !== taskId),
      sanitized.value.columnId
    );
    updated = moveTask(updated, taskId, sanitized.value.columnId, destTasks.length, now);
  }

  return { tasks: updated };
}

export function deleteTask(tasks: Task[], taskId: string): Task[] {
  const target = tasks.find((t) => t.id === taskId);
  if (!target) return tasks;
  const remaining = tasks.filter((t) => t.id !== taskId);
  return normalizeColumnOrders(remaining, target.columnId);
}

export function getColumnTasks(tasks: Task[], columnId: ColumnId): Task[] {
  return tasks
    .filter((task) => task.columnId === columnId)
    .sort((a, b) => a.order - b.order || a.createdAt.localeCompare(b.createdAt));
}

export function normalizeColumnOrders(tasks: Task[], columnId: ColumnId): Task[] {
  const orderedIds = getColumnTasks(tasks, columnId).map((t) => t.id);
  const orderMap = new Map<string, number>();
  orderedIds.forEach((id, idx) => orderMap.set(id, idx));

  return tasks.map((task) =>
    task.columnId === columnId
      ? { ...task, order: orderMap.get(task.id) ?? task.order }
      : task
  );
}

export function moveTask(
  tasks: Task[],
  taskId: string,
  targetColumnId: ColumnId,
  targetIndex?: number,
  now: Date = new Date()
): Task[] {
  const task = tasks.find((t) => t.id === taskId);
  if (!task) return tasks;

  const sourceColumnId = task.columnId;
  const nowIso = now.toISOString();

  if (sourceColumnId === targetColumnId) {
    const colTasks = getColumnTasks(tasks, sourceColumnId).filter((t) => t.id !== taskId);
    const clampedIndex = Math.max(0, Math.min(targetIndex ?? colTasks.length, colTasks.length));
    const updatedTask: Task = { ...task, updatedAt: nowIso };
    colTasks.splice(clampedIndex, 0, updatedTask);
    const orderById = new Map(colTasks.map((t, i) => [t.id, i]));
    return tasks.map((t) =>
      t.columnId === sourceColumnId
        ? {
            ...t,
            order: orderById.get(t.id) ?? t.order,
            updatedAt: t.id === taskId ? nowIso : t.updatedAt,
          }
        : t
    );
  }

  const sourceTasks = getColumnTasks(tasks, sourceColumnId).filter((t) => t.id !== taskId);
  const destTasks = getColumnTasks(tasks, targetColumnId).filter((t) => t.id !== taskId);
  const clampedIndex = Math.max(0, Math.min(targetIndex ?? destTasks.length, destTasks.length));
  const movedTask: Task = { ...task, columnId: targetColumnId, updatedAt: nowIso };
  destTasks.splice(clampedIndex, 0, movedTask);

  const sourceOrder = new Map(sourceTasks.map((t, i) => [t.id, i]));
  const destOrder = new Map(destTasks.map((t, i) => [t.id, i]));

  return tasks.map((t) => {
    if (t.id === taskId) {
      return {
        ...movedTask,
        order: destOrder.get(taskId) ?? 0,
      };
    }
    if (t.columnId === sourceColumnId) {
      return { ...t, order: sourceOrder.get(t.id) ?? t.order };
    }
    if (t.columnId === targetColumnId) {
      return { ...t, order: destOrder.get(t.id) ?? t.order };
    }
    return t;
  });
}

export function moveTaskByOffset(
  tasks: Task[],
  taskId: string,
  offset: { columnDelta?: number; rowDelta?: number },
  now: Date = new Date()
): Task[] {
  const task = tasks.find((t) => t.id === taskId);
  if (!task) return tasks;

  const colDelta = offset.columnDelta ?? 0;
  const rowDelta = offset.rowDelta ?? 0;

  const currentColIdx = COLUMNS.findIndex((c) => c.id === task.columnId);
  if (currentColIdx === -1) return tasks;

  const currentColTasks = getColumnTasks(tasks, task.columnId);
  const currentRowIdx = currentColTasks.findIndex((t) => t.id === taskId);

  if (colDelta !== 0) {
    const nextColIdx = Math.max(0, Math.min(COLUMNS.length - 1, currentColIdx + colDelta));
    if (nextColIdx === currentColIdx) return tasks;
    const targetColumnId = COLUMNS[nextColIdx].id;
    const destTasks = getColumnTasks(tasks, targetColumnId);
    const targetRowIdx = Math.min(currentRowIdx, destTasks.length);
    return moveTask(tasks, taskId, targetColumnId, targetRowIdx, now);
  }

  if (rowDelta !== 0) {
    const nextRowIdx = Math.max(0, Math.min(currentColTasks.length - 1, currentRowIdx + rowDelta));
    if (nextRowIdx === currentRowIdx) return tasks;
    return moveTask(tasks, taskId, task.columnId, nextRowIdx, now);
  }

  return tasks;
}

export function filterTasks(
  tasks: Task[],
  filter: FilterState,
  referenceDate: Date = new Date(),
  tags: Tag[] = []
): Task[] {
  const query = filter.query.trim().toLowerCase();
  const tagById = new Map(tags.map((t) => [t.id, t]));

  return tasks.filter((task) => {
    if (filter.priority !== 'all' && task.priority !== filter.priority) {
      return false;
    }

    const taskTags = task.tagIds
      .map((id) => tagById.get(id))
      .filter((t): t is Tag => Boolean(t));

    if (filter.tagColor !== 'all') {
      if (!taskTags.some((tag) => tag.color === filter.tagColor)) {
        return false;
      }
    }

    if (filter.tagId !== 'all') {
      if (!task.tagIds.includes(filter.tagId)) {
        return false;
      }
    }

    const dueDisplay = getDueDateDisplay(task.dueDate, referenceDate);

    if (filter.view === 'high-priority') {
      if (task.priority !== 'urgent' && task.priority !== 'high') {
        return false;
      }
    } else if (filter.view === 'due-soon') {
      if (
        dueDisplay.status !== 'overdue' &&
        dueDisplay.status !== 'today' &&
        dueDisplay.status !== 'soon'
      ) {
        return false;
      }
    }

    if (query) {
      const searchable = [
        task.title,
        task.description,
        task.priority,
        dueDisplay.label,
        task.dueDate ?? '',
        ...taskTags.map((t) => `${t.name} ${TAG_COLORS[t.color].label}`),
      ]
        .join(' ')
        .toLowerCase();
      if (!searchable.includes(query)) {
        return false;
      }
    }

    return true;
  });
}

export function getNextFocusTaskId(
  visibleTasks: Task[],
  currentTaskId: string | null,
  direction: 'up' | 'down' | 'left' | 'right'
): string | null {
  const columnsWithTasks = COLUMNS.map((col) => ({
    id: col.id,
    tasks: getColumnTasks(visibleTasks, col.id),
  }));

  const firstPopulated = columnsWithTasks.find((c) => c.tasks.length > 0);
  if (!firstPopulated) return null;

  if (!currentTaskId) {
    return firstPopulated.tasks[0].id;
  }

  let currentColIdx = -1;
  let currentRowIdx = -1;
  for (let i = 0; i < columnsWithTasks.length; i++) {
    const rowIdx = columnsWithTasks[i].tasks.findIndex((t) => t.id === currentTaskId);
    if (rowIdx !== -1) {
      currentColIdx = i;
      currentRowIdx = rowIdx;
      break;
    }
  }

  if (currentColIdx === -1) {
    return firstPopulated.tasks[0].id;
  }

  const currentColTasks = columnsWithTasks[currentColIdx].tasks;

  if (direction === 'up') {
    const nextRow = Math.max(0, currentRowIdx - 1);
    return currentColTasks[nextRow].id;
  }

  if (direction === 'down') {
    const nextRow = Math.min(currentColTasks.length - 1, currentRowIdx + 1);
    return currentColTasks[nextRow].id;
  }

  const step = direction === 'right' ? 1 : -1;
  for (let i = currentColIdx + step; i >= 0 && i < columnsWithTasks.length; i += step) {
    if (columnsWithTasks[i].tasks.length > 0) {
      const targetTasks = columnsWithTasks[i].tasks;
      const targetRow = Math.min(currentRowIdx, targetTasks.length - 1);
      return targetTasks[targetRow].id;
    }
  }

  return currentTaskId;
}

export function normalizeTaskRecord(candidate: unknown): Task | null {
  if (!candidate || typeof candidate !== 'object') return null;
  const obj = candidate as Record<string, unknown>;
  const validCol = COLUMNS.some((c) => c.id === obj.columnId);
  const validPriority =
    obj.priority === 'urgent' ||
    obj.priority === 'high' ||
    obj.priority === 'medium' ||
    obj.priority === 'low';
  if (
    typeof obj.id !== 'string' ||
    typeof obj.title !== 'string' ||
    obj.title.trim().length === 0 ||
    typeof obj.description !== 'string' ||
    !validCol ||
    !validPriority ||
    !(obj.dueDate === null || typeof obj.dueDate === 'string') ||
    typeof obj.order !== 'number' ||
    typeof obj.createdAt !== 'string' ||
    typeof obj.updatedAt !== 'string'
  ) {
    return null;
  }

  const tagIds = Array.isArray(obj.tagIds)
    ? Array.from(
        new Set(obj.tagIds.filter((id): id is string => typeof id === 'string' && id.length > 0))
      )
    : [];

  return {
    id: obj.id,
    title: obj.title,
    description: obj.description,
    columnId: obj.columnId as ColumnId,
    priority: obj.priority as Priority,
    dueDate: obj.dueDate,
    tagIds,
    order: obj.order,
    createdAt: obj.createdAt,
    updatedAt: obj.updatedAt,
  };
}

export function isValidTagRecord(candidate: unknown): candidate is Tag {
  if (!candidate || typeof candidate !== 'object') return false;
  const obj = candidate as Record<string, unknown>;
  return (
    typeof obj.id === 'string' &&
    obj.id.length > 0 &&
    typeof obj.name === 'string' &&
    obj.name.trim().length > 0 &&
    isValidTagColor(obj.color)
  );
}

export function loadTagsFromStorage(
  storage: Pick<Storage, 'getItem'> | null | undefined
): Tag[] {
  if (!storage) return createSeedTags();
  try {
    const raw = storage.getItem(TAGS_STORAGE_KEY);
    if (!raw) return createSeedTags();
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return createSeedTags();
    const validTags = parsed.filter(isValidTagRecord);
    if (validTags.length === 0 && parsed.length > 0) {
      return createSeedTags();
    }
    return validTags;
  } catch {
    return createSeedTags();
  }
}

export function saveTagsToStorage(
  storage: Pick<Storage, 'setItem'> | null | undefined,
  tags: Tag[]
): void {
  if (!storage) return;
  try {
    storage.setItem(TAGS_STORAGE_KEY, JSON.stringify(tags));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function loadBoardFromStorage(
  storage: Pick<Storage, 'getItem'> | null | undefined,
  referenceDate: Date = new Date()
): Task[] {
  if (!storage) return createSeedTasks(referenceDate);
  try {
    const raw = storage.getItem(STORAGE_KEY);
    if (!raw) return createSeedTasks(referenceDate);
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return createSeedTasks(referenceDate);
    const validTasks = parsed
      .map(normalizeTaskRecord)
      .filter((t): t is Task => Boolean(t));
    if (validTasks.length === 0 && parsed.length > 0) {
      return createSeedTasks(referenceDate);
    }
    return validTasks;
  } catch {
    return createSeedTasks(referenceDate);
  }
}

export function saveBoardToStorage(
  storage: Pick<Storage, 'setItem'> | null | undefined,
  tasks: Task[]
): void {
  if (!storage) return;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(tasks));
  } catch {
    // Ignore storage quota errors gracefully
  }
}
