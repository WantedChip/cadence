import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addDaysIso,
  createSeedTags,
  createSeedTasks,
  createTag,
  createTask,
  deleteTag,
  deleteTask,
  filterTasks,
  getColumnTasks,
  getDueDateDisplay,
  getNextFocusTaskId,
  loadBoardFromStorage,
  loadTagsFromStorage,
  moveTask,
  moveTaskByOffset,
  STORAGE_KEY,
  TAGS_STORAGE_KEY,
  updateTag,
  updateTask,
} from './kanbanLogic';

const REF_DATE = new Date(2026, 11, 16, 10, 0, 0); // Dec 16, 2026
const BASE_FILTER = {
  query: '',
  priority: 'all' as const,
  view: 'all' as const,
  tagColor: 'all' as const,
  tagId: 'all' as const,
};

test('createTask validates title and appends with dense order index and tagIds', () => {
  const initial = createSeedTasks(REF_DATE);
  const emptyResult = createTask(initial, {
    title: '   ',
    columnId: 'today',
    priority: 'high',
    dueDate: null,
  });
  assert.equal(emptyResult.error, 'Task title is required.');
  assert.equal(emptyResult.tasks.length, initial.length);

  const validResult = createTask(
    initial,
    {
      title: '  Write keyboard shortcut docs  ',
      description: 'Document Space drag mode',
      columnId: 'today',
      priority: 'urgent',
      dueDate: '2026-12-17',
      tagIds: ['tag-keyboard', 'tag-keyboard', 'tag-design'],
    },
    REF_DATE,
    () => 'task-new'
  );
  assert.equal(validResult.error, undefined);
  assert.equal(validResult.created?.id, 'task-new');
  assert.equal(validResult.created?.title, 'Write keyboard shortcut docs');
  assert.deepEqual(validResult.created?.tagIds, ['tag-keyboard', 'tag-design']);
  assert.equal(validResult.created?.order, 2);
});

test('moveTask moves across columns and maintains dense ordering', () => {
  const initial = createSeedTasks(REF_DATE);
  const moved = moveTask(initial, 'task-5', 'today', 1, REF_DATE);

  const backlog = getColumnTasks(moved, 'backlog');
  assert.deepEqual(
    backlog.map((t) => [t.id, t.order]),
    [
      ['task-6', 0],
      ['task-7', 1],
    ]
  );

  const today = getColumnTasks(moved, 'today');
  assert.deepEqual(
    today.map((t) => [t.id, t.order]),
    [
      ['task-1', 0],
      ['task-5', 1],
      ['task-4', 2],
    ]
  );
});

test('moveTask reorders within the same column cleanly', () => {
  const initial = createSeedTasks(REF_DATE);
  const reordered = moveTask(initial, 'task-7', 'backlog', 0, REF_DATE);
  const backlog = getColumnTasks(reordered, 'backlog');
  assert.deepEqual(
    backlog.map((t) => [t.id, t.order]),
    [
      ['task-7', 0],
      ['task-5', 1],
      ['task-6', 2],
    ]
  );
});

test('moveTaskByOffset handles Shift+Arrow keyboard moves and clamps boundaries', () => {
  const initial = createSeedTasks(REF_DATE);
  const stepRight = moveTaskByOffset(initial, 'task-5', { columnDelta: 1 }, REF_DATE);
  assert.equal(stepRight.find((t) => t.id === 'task-5')?.columnId, 'today');

  const clampLeft = moveTaskByOffset(initial, 'task-5', { columnDelta: -1 }, REF_DATE);
  assert.equal(clampLeft.find((t) => t.id === 'task-5')?.columnId, 'backlog');

  const stepUp = moveTaskByOffset(initial, 'task-6', { rowDelta: -1 }, REF_DATE);
  assert.deepEqual(
    getColumnTasks(stepUp, 'backlog').map((t) => t.id),
    ['task-6', 'task-5', 'task-7']
  );
});

test('getNextFocusTaskId navigates across rows and skips empty columns', () => {
  const initial = createSeedTasks(REF_DATE);
  const withoutToday = initial.filter((t) => t.columnId !== 'today');

  assert.equal(getNextFocusTaskId(withoutToday, 'task-5', 'right'), 'task-2');
  assert.equal(getNextFocusTaskId(withoutToday, 'task-5', 'down'), 'task-6');
  assert.equal(getNextFocusTaskId(withoutToday, 'task-6', 'down'), 'task-7');
  assert.equal(getNextFocusTaskId(withoutToday, 'task-7', 'down'), 'task-7');
  assert.equal(getNextFocusTaskId(withoutToday, 'task-6', 'up'), 'task-5');
});

test('getDueDateDisplay classifies overdue, today, soon, upcoming, and none', () => {
  assert.equal(getDueDateDisplay(addDaysIso(REF_DATE, -1), REF_DATE).status, 'overdue');
  assert.equal(
    getDueDateDisplay(addDaysIso(REF_DATE, -1), REF_DATE, { isDone: true }).label,
    'Dec 15'
  );
  assert.equal(getDueDateDisplay(addDaysIso(REF_DATE, 0), REF_DATE).status, 'today');
  assert.equal(getDueDateDisplay(addDaysIso(REF_DATE, 1), REF_DATE).label, 'Tomorrow');
  assert.equal(getDueDateDisplay(addDaysIso(REF_DATE, 5), REF_DATE).status, 'upcoming');
  assert.equal(getDueDateDisplay(null, REF_DATE).status, 'none');
});

test('filterTasks supports instant search, priority, view, tag color, and tag ID filters', () => {
  const initial = createSeedTasks(REF_DATE);
  const tags = createSeedTags();

  const byQuery = filterTasks(
    initial,
    { ...BASE_FILTER, query: 'keyboard' },
    REF_DATE,
    tags
  );
  assert.equal(byQuery.some((t) => t.id === 'task-2'), true);
  assert.equal(byQuery.some((t) => t.id === 'task-3'), true); // matched via tag "Keyboard"

  const byTagColor = filterTasks(
    initial,
    { ...BASE_FILTER, tagColor: 'emerald' },
    REF_DATE,
    tags
  );
  assert.deepEqual(
    byTagColor.map((t) => t.id),
    ['task-7'] // only task-7 has tag-mobile (emerald)
  );

  const byTagId = filterTasks(
    initial,
    { ...BASE_FILTER, tagId: 'tag-design' },
    REF_DATE,
    tags
  );
  assert.deepEqual(
    byTagId.map((t) => t.id),
    ['task-1', 'task-4', 'task-7']
  );

  const dueSoon = filterTasks(
    initial,
    { ...BASE_FILTER, view: 'due-soon' },
    REF_DATE,
    tags
  );
  assert.equal(dueSoon.some((t) => t.id === 'task-1'), true);
  assert.equal(dueSoon.some((t) => t.id === 'task-2'), true);
  assert.equal(dueSoon.some((t) => t.id === 'task-6'), false);
});

test('createTag, updateTag, and deleteTag enforce uniqueness and cascade cleanup', () => {
  const seedTags = createSeedTags();
  const seedTasks = createSeedTasks(REF_DATE);

  const dup = createTag(seedTags, { name: 'design', color: 'rose' });
  assert.equal(dup.error, 'Tag "Design" already exists.');

  const empty = createTag(seedTags, { name: '   ', color: 'rose' });
  assert.equal(empty.error, 'Tag name is required.');

  const createdRes = createTag(seedTags, { name: 'Security', color: 'rose' }, () => 'tag-sec');
  assert.equal(createdRes.error, undefined);
  assert.equal(createdRes.created?.id, 'tag-sec');

  const updatedRes = updateTag(createdRes.tags, 'tag-sec', { name: 'AppSec', color: 'sky' });
  assert.equal(updatedRes.tags.find((t) => t.id === 'tag-sec')?.name, 'AppSec');
  assert.equal(updatedRes.tags.find((t) => t.id === 'tag-sec')?.color, 'sky');

  const deletedRes = deleteTag(updatedRes.tags, seedTasks, 'tag-design');
  assert.equal(deletedRes.tags.some((t) => t.id === 'tag-design'), false);
  assert.equal(
    deletedRes.tasks.some((t) => t.tagIds.includes('tag-design')),
    false
  );
});

test('updateTask and deleteTask keep board state consistent', () => {
  const initial = createSeedTasks(REF_DATE);
  const { tasks: updated } = updateTask(
    initial,
    'task-5',
    { priority: 'urgent', columnId: 'done', title: 'Migrated webhook queue', tagIds: ['tag-design'] },
    REF_DATE
  );
  const task5 = updated.find((t) => t.id === 'task-5');
  assert.equal(task5?.priority, 'urgent');
  assert.equal(task5?.columnId, 'done');
  assert.equal(task5?.title, 'Migrated webhook queue');
  assert.deepEqual(task5?.tagIds, ['tag-design']);

  const afterDelete = deleteTask(updated, 'task-5');
  assert.equal(afterDelete.some((t) => t.id === 'task-5'), false);
  assert.deepEqual(
    getColumnTasks(afterDelete, 'done').map((t) => t.order),
    [0, 1]
  );
});

test('storage loaders recover cleanly from empty or corrupted JSON', () => {
  const emptyStorage = { getItem: () => null };
  assert.equal(loadBoardFromStorage(emptyStorage, REF_DATE).length, 9);
  assert.equal(loadTagsFromStorage(emptyStorage).length, 4);

  const corruptStorage = {
    getItem: (key: string) =>
      key === STORAGE_KEY || key === TAGS_STORAGE_KEY ? '{bad json' : null,
  };
  assert.equal(loadBoardFromStorage(corruptStorage, REF_DATE).length, 9);
  assert.equal(loadTagsFromStorage(corruptStorage).length, 4);
});
