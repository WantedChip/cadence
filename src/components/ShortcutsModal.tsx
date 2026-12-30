import { useEffect } from 'react';
import { X } from 'lucide-react';

interface ShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const SHORTCUT_GROUPS = [
  {
    title: 'Navigation & Filtering',
    items: [
      { keys: ['/', '⌘K'], label: 'Focus instant search' },
      { keys: ['↑', '↓', '←', '→'], label: 'Move focus across cards & columns' },
      { keys: ['J', 'K', 'H', 'L'], label: 'Vim-style card navigation' },
      { keys: ['Esc'], label: 'Clear search or close dialog' },
      { keys: ['?'], label: 'Toggle this shortcuts guide' },
    ],
  },
  {
    title: 'Task Actions & Reordering',
    items: [
      { keys: ['C'], label: 'Quick-create a new task' },
      { keys: ['Space'], label: 'Grab / drop focused card (keyboard drag)' },
      { keys: ['Shift', '←/→'], label: 'Move focused task left or right column' },
      { keys: ['Shift', '↑/↓'], label: 'Reorder focused task up or down' },
      { keys: ['1', '2', '3', '4'], label: 'Set priority (Urgent, High, Medium, Low)' },
      { keys: ['Enter'], label: 'Open focused task details' },
      { keys: ['Del'], label: 'Delete focused task (with Undo)' },
    ],
  },
];

export function ShortcutsModal({ isOpen, onClose }: ShortcutsModalProps) {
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

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-[1px] px-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="shortcuts-heading"
        className="w-full max-w-lg rounded-xl border border-slate-200 bg-white shadow-xl overflow-hidden"
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100">
          <h2 id="shortcuts-heading" className="font-display text-base font-semibold text-slate-900">
            Keyboard Shortcuts
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shortcuts dialog"
            className="p-1.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 space-y-5 max-h-[75vh] overflow-y-auto">
          {SHORTCUT_GROUPS.map((group) => (
            <div key={group.title}>
              <h3 className="text-xs font-semibold text-slate-500 mb-2.5">{group.title}</h3>
              <div className="divide-y divide-slate-100 border border-slate-200 rounded-lg">
                {group.items.map((item) => (
                  <div
                    key={item.label}
                    className="flex items-center justify-between gap-4 px-3.5 py-2.5 text-sm"
                  >
                    <span className="text-slate-700">{item.label}</span>
                    <div className="flex items-center gap-1 shrink-0">
                      {item.keys.map((key) => (
                        <kbd
                          key={key}
                          className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[11px] font-medium text-slate-700"
                        >
                          {key}
                        </kbd>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
