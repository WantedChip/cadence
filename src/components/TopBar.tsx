import { Plus } from 'lucide-react';
import type { ViewFilter } from '../types/kanban';

interface TopBarProps {
  activeView: ViewFilter;
  onSelectView: (view: ViewFilter) => void;
  onOpenShortcuts: () => void;
  onOpenNewTask: () => void;
}

export function TopBar({
  activeView,
  onSelectView,
  onOpenShortcuts,
  onOpenNewTask,
}: TopBarProps) {
  const navBtnClass = (isActive: boolean) =>
    `py-1.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 border-b-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-600 ${
      isActive
        ? 'border-indigo-600 text-slate-900'
        : 'border-transparent text-slate-600 hover:text-slate-900'
    }`;

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-slate-200">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4 sm:gap-8">
        <a
          href="#board"
          onClick={(e) => {
            e.preventDefault();
            onSelectView('all');
          }}
          className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-600"
        >
          Cadence
        </a>

        <nav aria-label="Board views" className="hidden md:flex items-center gap-6">
          <button
            type="button"
            onClick={() => onSelectView('all')}
            aria-current={activeView === 'all' ? 'page' : undefined}
            className={navBtnClass(activeView === 'all')}
          >
            All Tasks
          </button>
          <button
            type="button"
            onClick={() => onSelectView('due-soon')}
            aria-current={activeView === 'due-soon' ? 'page' : undefined}
            className={navBtnClass(activeView === 'due-soon')}
          >
            Due Soon
          </button>
          <button
            type="button"
            onClick={() => onSelectView('high-priority')}
            aria-current={activeView === 'high-priority' ? 'page' : undefined}
            className={navBtnClass(activeView === 'high-priority')}
          >
            High Priority
          </button>
          <button
            type="button"
            onClick={onOpenShortcuts}
            className="py-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors whitespace-nowrap shrink-0 border-b-2 border-transparent focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-indigo-600"
          >
            Shortcuts
          </button>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenNewTask}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs sm:text-sm font-medium text-white hover:bg-indigo-700 active:bg-indigo-800 transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
          >
            <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>New Task</span>
            <kbd className="hidden sm:inline-block rounded bg-indigo-500/80 px-1.5 py-0.5 font-mono text-[11px] font-medium text-indigo-50">
              C
            </kbd>
          </button>
        </div>
      </div>
    </header>
  );
}
