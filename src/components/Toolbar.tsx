import type { RefObject } from 'react';
import { Check, Keyboard, Search, SlidersHorizontal, X } from 'lucide-react';
import {
  PRIORITY_META,
  PRIORITY_ORDER,
  TAG_COLOR_ORDER,
  TAG_COLORS,
  type Priority,
  type Tag,
  type TagColorId,
  type ViewFilter,
} from '../types/kanban';

interface ToolbarProps {
  searchInputRef: RefObject<HTMLInputElement | null>;
  query: string;
  onQueryChange: (value: string) => void;
  priorityFilter: Priority | 'all';
  onPriorityFilterChange: (priority: Priority | 'all') => void;
  tagColorFilter: TagColorId | 'all';
  onTagColorFilterChange: (color: TagColorId | 'all') => void;
  tagIdFilter: string | 'all';
  onTagIdFilterChange: (tagId: string | 'all') => void;
  tags: Tag[];
  onOpenTagManager: () => void;
  activeView: ViewFilter;
  onSelectView: (view: ViewFilter) => void;
  onOpenShortcuts: () => void;
  visibleCount: number;
  totalCount: number;
  hasActiveFilters: boolean;
  onClearFilters: () => void;
}

export function Toolbar({
  searchInputRef,
  query,
  onQueryChange,
  priorityFilter,
  onPriorityFilterChange,
  tagColorFilter,
  onTagColorFilterChange,
  tagIdFilter,
  onTagIdFilterChange,
  tags,
  onOpenTagManager,
  activeView,
  onSelectView,
  onOpenShortcuts,
  visibleCount,
  totalCount,
  hasActiveFilters,
  onClearFilters,
}: ToolbarProps) {
  return (
    <section
      aria-label="Board controls"
      className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 pt-4 pb-3 flex flex-col gap-2.5"
    >
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 flex-1 min-w-0">
          <div className="relative w-full sm:w-72 lg:w-80 shrink-0">
            <label htmlFor="board-search" className="sr-only">
              Search tasks
            </label>
            <Search
              className="w-4 h-4 text-slate-400 pointer-events-none absolute left-3 top-1/2 -translate-y-1/2"
              aria-hidden="true"
            />
            <input
              ref={searchInputRef}
              id="board-search"
              type="search"
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="Search tasks..."
              className="w-full h-10 rounded-lg border border-slate-200 bg-white pl-9 pr-12 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
            />
            <div className="absolute right-2.5 top-1/2 -translate-y-1/2 flex items-center gap-1">
              {query ? (
                <button
                  type="button"
                  onClick={() => onQueryChange('')}
                  aria-label="Clear search query"
                  className="p-1 rounded text-slate-400 hover:text-slate-700 focus-visible:outline-2 focus-visible:outline-indigo-600"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              ) : (
                <kbd
                  aria-hidden="true"
                  className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[11px] text-slate-500"
                >
                  /
                </kbd>
              )}
            </div>
          </div>

          <div
            role="group"
            aria-label="Filter by priority"
            className="inline-flex items-center gap-1 rounded-lg bg-slate-200/75 p-1 overflow-x-auto max-w-full"
          >
            <button
              type="button"
              onClick={() => onPriorityFilterChange('all')}
              aria-pressed={priorityFilter === 'all'}
              className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-indigo-600 ${
                priorityFilter === 'all'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All
            </button>
            {PRIORITY_ORDER.map((priority) => {
              const meta = PRIORITY_META[priority];
              const isSelected = priorityFilter === priority;
              return (
                <button
                  key={priority}
                  type="button"
                  onClick={() => onPriorityFilterChange(priority)}
                  aria-pressed={isSelected}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-indigo-600 ${
                    isSelected
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="w-2 h-2 rounded-xs shrink-0"
                    style={{ backgroundColor: meta.accentHex }}
                  />
                  <span>{meta.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-between lg:justify-end gap-3 text-xs text-slate-500">
          <div className="flex items-center gap-2 md:hidden">
            <select
              aria-label="Board view filter"
              value={activeView}
              onChange={(e) => onSelectView(e.target.value as ViewFilter)}
              className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700"
            >
              <option value="all">All Tasks</option>
              <option value="due-soon">Due Soon</option>
              <option value="high-priority">High Priority</option>
            </select>
            <button
              type="button"
              onClick={onOpenShortcuts}
              aria-label="Open keyboard shortcuts"
              className="h-9 px-2.5 rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-slate-900 inline-flex items-center gap-1.5"
            >
              <Keyboard className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Keys</span>
            </button>
          </div>

          <div className="flex items-center gap-3 ml-auto">
            {hasActiveFilters && (
              <button
                type="button"
                onClick={onClearFilters}
                className="text-xs font-medium text-indigo-600 hover:text-indigo-700 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-indigo-600"
              >
                Reset filters
              </button>
            )}
            <span data-testid="task-count-summary" className="tabular-nums whitespace-nowrap shrink-0">
              {hasActiveFilters
                ? `${visibleCount} of ${totalCount} tasks`
                : `${totalCount} ${totalCount === 1 ? 'task' : 'tasks'}`}
            </span>
          </div>
        </div>
      </div>

      {/* Color & Label Filtering Row */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 pt-0.5">
        <div className="flex flex-wrap items-center gap-2.5 min-w-0">
          <div
            role="group"
            aria-label="Filter by label color"
            className="inline-flex items-center gap-1 rounded-lg bg-slate-200/75 p-1"
          >
            <button
              type="button"
              onClick={() => onTagColorFilterChange('all')}
              aria-pressed={tagColorFilter === 'all'}
              className={`px-2 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-indigo-600 ${
                tagColorFilter === 'all'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              All colors
            </button>
            {TAG_COLOR_ORDER.map((colorId) => {
              const meta = TAG_COLORS[colorId];
              const isSelected = tagColorFilter === colorId;
              return (
                <button
                  key={colorId}
                  type="button"
                  title={`${meta.label} labels`}
                  aria-label={`Filter by ${meta.label} color`}
                  aria-pressed={isSelected}
                  onClick={() =>
                    onTagColorFilterChange(isSelected ? 'all' : colorId)
                  }
                  className={`w-6 h-6 rounded-md flex items-center justify-center transition-all focus-visible:outline-2 focus-visible:outline-indigo-600 ${
                    isSelected
                      ? 'bg-white shadow-xs ring-1 ring-slate-300'
                      : 'hover:bg-white/60'
                  }`}
                >
                  <span
                    className="w-3.5 h-3.5 rounded-[3px] flex items-center justify-center"
                    style={{ backgroundColor: meta.swatchHex }}
                  >
                    {isSelected && (
                      <Check className="w-2.5 h-2.5 text-white" aria-hidden="true" />
                    )}
                  </span>
                </button>
              );
            })}
          </div>

          {tags.length > 0 && (
            <div
              role="group"
              aria-label="Filter by label"
              className="flex flex-wrap items-center gap-1.5"
            >
              {tags.map((tag) => {
                const color = TAG_COLORS[tag.color];
                const isSelected = tagIdFilter === tag.id;
                return (
                  <button
                    key={tag.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() =>
                      onTagIdFilterChange(isSelected ? 'all' : tag.id)
                    }
                    className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-indigo-600 ${
                      isSelected
                        ? `${color.bgClass} ${color.textClass} ${color.borderClass} ring-1 ring-current`
                        : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300 hover:text-slate-900'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="w-2 h-2 rounded-[1px] shrink-0"
                      style={{ backgroundColor: color.swatchHex }}
                    />
                    <span>{tag.name}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={onOpenTagManager}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 hover:border-slate-300 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-indigo-600"
        >
          <SlidersHorizontal className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
          <span>Manage Labels</span>
        </button>
      </div>
    </section>
  );
}
