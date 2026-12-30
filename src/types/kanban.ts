export type ColumnId = 'backlog' | 'today' | 'in_progress' | 'done';

export type Priority = 'urgent' | 'high' | 'medium' | 'low';

export type ViewFilter = 'all' | 'due-soon' | 'high-priority';

export type TagColorId =
  | 'slate'
  | 'indigo'
  | 'sky'
  | 'emerald'
  | 'amber'
  | 'rose'
  | 'violet'
  | 'teal';

export interface TagColorMeta {
  id: TagColorId;
  label: string;
  swatchHex: string;
  bgClass: string;
  textClass: string;
  borderClass: string;
}

export const TAG_COLOR_ORDER: readonly TagColorId[] = [
  'indigo',
  'sky',
  'teal',
  'emerald',
  'amber',
  'rose',
  'violet',
  'slate',
] as const;

export const TAG_COLORS: Record<TagColorId, TagColorMeta> = {
  indigo: {
    id: 'indigo',
    label: 'Indigo',
    swatchHex: '#4F46E5',
    bgClass: 'bg-indigo-50',
    textClass: 'text-indigo-700',
    borderClass: 'border-indigo-200',
  },
  sky: {
    id: 'sky',
    label: 'Sky',
    swatchHex: '#0284C7',
    bgClass: 'bg-sky-50',
    textClass: 'text-sky-700',
    borderClass: 'border-sky-200',
  },
  teal: {
    id: 'teal',
    label: 'Teal',
    swatchHex: '#0D9488',
    bgClass: 'bg-teal-50',
    textClass: 'text-teal-700',
    borderClass: 'border-teal-200',
  },
  emerald: {
    id: 'emerald',
    label: 'Emerald',
    swatchHex: '#059669',
    bgClass: 'bg-emerald-50',
    textClass: 'text-emerald-700',
    borderClass: 'border-emerald-200',
  },
  amber: {
    id: 'amber',
    label: 'Amber',
    swatchHex: '#D97706',
    bgClass: 'bg-amber-50',
    textClass: 'text-amber-700',
    borderClass: 'border-amber-200',
  },
  rose: {
    id: 'rose',
    label: 'Rose',
    swatchHex: '#E11D48',
    bgClass: 'bg-rose-50',
    textClass: 'text-rose-700',
    borderClass: 'border-rose-200',
  },
  violet: {
    id: 'violet',
    label: 'Violet',
    swatchHex: '#7C3AED',
    bgClass: 'bg-violet-50',
    textClass: 'text-violet-700',
    borderClass: 'border-violet-200',
  },
  slate: {
    id: 'slate',
    label: 'Slate',
    swatchHex: '#475569',
    bgClass: 'bg-slate-100',
    textClass: 'text-slate-700',
    borderClass: 'border-slate-200',
  },
};

export interface Tag {
  id: string;
  name: string;
  color: TagColorId;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  columnId: ColumnId;
  priority: Priority;
  dueDate: string | null; // YYYY-MM-DD
  tagIds: string[];
  order: number;
  createdAt: string;
  updatedAt: string;
}

export interface ColumnDef {
  id: ColumnId;
  title: string;
  description: string;
}

export interface PriorityMeta {
  id: Priority;
  label: string;
  shortcut: '1' | '2' | '3' | '4';
  textClass: string;
  bgClass: string;
  borderClass: string;
  barCount: 4 | 3 | 2 | 1;
  accentHex: string;
}

export const COLUMNS: readonly ColumnDef[] = [
  { id: 'backlog', title: 'Backlog', description: 'Queued and triaged work' },
  { id: 'today', title: 'Today', description: 'Committed for today' },
  { id: 'in_progress', title: 'In Progress', description: 'Actively being worked on' },
  { id: 'done', title: 'Done', description: 'Completed items' },
] as const;

export const PRIORITY_META: Record<Priority, PriorityMeta> = {
  urgent: {
    id: 'urgent',
    label: 'Urgent',
    shortcut: '1',
    textClass: 'text-red-700',
    bgClass: 'bg-red-50',
    borderClass: 'border-red-200',
    barCount: 4,
    accentHex: '#DC2626',
  },
  high: {
    id: 'high',
    label: 'High',
    shortcut: '2',
    textClass: 'text-amber-700',
    bgClass: 'bg-amber-50',
    borderClass: 'border-amber-200',
    barCount: 3,
    accentHex: '#D97706',
  },
  medium: {
    id: 'medium',
    label: 'Medium',
    shortcut: '3',
    textClass: 'text-indigo-700',
    bgClass: 'bg-indigo-50',
    borderClass: 'border-indigo-200',
    barCount: 2,
    accentHex: '#4F46E5',
  },
  low: {
    id: 'low',
    label: 'Low',
    shortcut: '4',
    textClass: 'text-slate-600',
    bgClass: 'bg-slate-100',
    borderClass: 'border-slate-200',
    barCount: 1,
    accentHex: '#64748B',
  },
};

export const PRIORITY_ORDER: readonly Priority[] = ['urgent', 'high', 'medium', 'low'];

export interface FilterState {
  query: string;
  priority: Priority | 'all';
  view: ViewFilter;
  tagColor: TagColorId | 'all';
  tagId: string | 'all';
}

export interface TaskDraft {
  title: string;
  description?: string;
  columnId: ColumnId;
  priority: Priority;
  dueDate: string | null;
  tagIds?: string[];
}

export interface TagDraft {
  name: string;
  color: TagColorId;
}
