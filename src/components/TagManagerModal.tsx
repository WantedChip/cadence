import { useEffect, useState, type FormEvent } from 'react';
import { Check, Pencil, Plus, Trash2, X } from 'lucide-react';
import {
  TAG_COLOR_ORDER,
  TAG_COLORS,
  type Tag,
  type TagColorId,
  type TagDraft,
  type Task,
} from '../types/kanban';
import { TagBadge } from './TagBadge';

interface TagManagerModalProps {
  isOpen: boolean;
  tags: Tag[];
  tasks: Task[];
  onClose: () => void;
  onCreateTag: (draft: TagDraft) => { ok: boolean; created?: Tag; error?: string };
  onUpdateTag: (tagId: string, patch: Partial<TagDraft>) => { ok: boolean; error?: string };
  onDeleteTag: (tagId: string) => void;
}

export function TagManagerModal({
  isOpen,
  tags,
  tasks,
  onClose,
  onCreateTag,
  onUpdateTag,
  onDeleteTag,
}: TagManagerModalProps) {
  const [name, setName] = useState('');
  const [color, setColor] = useState<TagColorId>('indigo');
  const [createError, setCreateError] = useState<string | null>(null);

  const [editingTagId, setEditingTagId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editColor, setEditColor] = useState<TagColorId>('indigo');
  const [editError, setEditError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setName('');
      setColor('indigo');
      setCreateError(null);
      setEditingTagId(null);
      setEditError(null);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (editingTagId) {
          setEditingTagId(null);
          setEditError(null);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, editingTagId, onClose]);

  if (!isOpen) return null;

  const handleCreateSubmit = (e: FormEvent) => {
    e.preventDefault();
    const res = onCreateTag({ name, color });
    if (!res.ok) {
      setCreateError(res.error ?? 'Could not create label.');
      return;
    }
    setName('');
    setCreateError(null);
  };

  const startEdit = (tag: Tag) => {
    setEditingTagId(tag.id);
    setEditName(tag.name);
    setEditColor(tag.color);
    setEditError(null);
  };

  const handleSaveEdit = (tagId: string) => {
    const res = onUpdateTag(tagId, { name: editName, color: editColor });
    if (!res.ok) {
      setEditError(res.error ?? 'Could not update label.');
      return;
    }
    setEditingTagId(null);
    setEditError(null);
  };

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
        aria-labelledby="tag-manager-heading"
        className="w-full max-w-lg rounded-xl border border-slate-200 bg-white shadow-xl overflow-hidden"
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100">
          <h2 id="tag-manager-heading" className="font-display text-base font-semibold text-slate-900">
            Manage Labels
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close manage labels dialog"
            className="p-1.5 rounded-md text-slate-400 hover:text-slate-700 hover:bg-slate-100"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 space-y-5 max-h-[75vh] overflow-y-auto">
          <form onSubmit={handleCreateSubmit} className="space-y-2.5">
            <label htmlFor="manage-new-tag-name" className="block text-xs font-medium text-slate-700">
              Create custom label
            </label>
            <div className="flex items-center gap-2">
              <input
                id="manage-new-tag-name"
                type="text"
                autoFocus
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (createError) setCreateError(null);
                }}
                placeholder="Label name (e.g. Research, QA)"
                className="flex-1 h-9 rounded-lg border border-slate-200 px-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none focus:ring-2 focus:ring-indigo-600/20"
              />
              <button
                type="submit"
                className="h-9 px-3.5 rounded-lg bg-indigo-600 text-xs sm:text-sm font-medium text-white hover:bg-indigo-700 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add Label</span>
              </button>
            </div>

            <div role="group" aria-label="Choose label color" className="flex items-center gap-2 flex-wrap pt-0.5">
              {TAG_COLOR_ORDER.map((colorId) => {
                const meta = TAG_COLORS[colorId];
                const selected = color === colorId;
                return (
                  <button
                    key={colorId}
                    type="button"
                    aria-label={`Select ${meta.label} color`}
                    aria-pressed={selected}
                    onClick={() => setColor(colorId)}
                    className={`w-6 h-6 rounded-md border flex items-center justify-center transition-transform ${
                      selected
                        ? 'border-slate-900 ring-2 ring-slate-900/20 scale-105'
                        : 'border-slate-300 hover:scale-105'
                    }`}
                    style={{ backgroundColor: meta.swatchHex }}
                  >
                    {selected && <Check className="w-3.5 h-3.5 text-white" aria-hidden="true" />}
                  </button>
                );
              })}
            </div>

            {createError && (
              <p role="alert" className="text-xs text-red-600">
                {createError}
              </p>
            )}
          </form>

          <div className="border-t border-slate-100 pt-4">
            <h3 className="text-xs font-medium text-slate-700 mb-2.5">
              Existing labels ({tags.length})
            </h3>
            {tags.length === 0 ? (
              <p className="text-xs text-slate-500 py-4 text-center rounded-lg border border-dashed border-slate-200">
                No custom labels yet. Create one above to categorize tasks.
              </p>
            ) : (
              <ul className="divide-y divide-slate-100 rounded-lg border border-slate-200">
                {tags.map((tag) => {
                  const usageCount = tasks.filter((t) => t.tagIds.includes(tag.id)).length;
                  const isEditing = editingTagId === tag.id;

                  return (
                    <li key={tag.id} className="px-3.5 py-2.5">
                      {isEditing ? (
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <input
                              type="text"
                              aria-label={`Edit name for ${tag.name}`}
                              value={editName}
                              onChange={(e) => {
                                setEditName(e.target.value);
                                if (editError) setEditError(null);
                              }}
                              className="flex-1 h-8 rounded border border-slate-200 px-2.5 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none"
                            />
                            <button
                              type="button"
                              onClick={() => handleSaveEdit(tag.id)}
                              className="h-8 px-2.5 rounded bg-indigo-600 text-xs font-medium text-white hover:bg-indigo-700"
                            >
                              Save
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setEditingTagId(null);
                                setEditError(null);
                              }}
                              className="h-8 px-2 rounded text-xs font-medium text-slate-600 hover:bg-slate-100"
                            >
                              Cancel
                            </button>
                          </div>
                          <div className="flex items-center gap-1.5 flex-wrap">
                            {TAG_COLOR_ORDER.map((colorId) => {
                              const meta = TAG_COLORS[colorId];
                              const selected = editColor === colorId;
                              return (
                                <button
                                  key={colorId}
                                  type="button"
                                  aria-label={`Change color to ${meta.label}`}
                                  aria-pressed={selected}
                                  onClick={() => setEditColor(colorId)}
                                  className={`w-5 h-5 rounded border flex items-center justify-center ${
                                    selected
                                      ? 'border-slate-900 ring-2 ring-slate-900/20'
                                      : 'border-slate-300'
                                  }`}
                                  style={{ backgroundColor: meta.swatchHex }}
                                >
                                  {selected && (
                                    <Check className="w-3 h-3 text-white" aria-hidden="true" />
                                  )}
                                </button>
                              );
                            })}
                          </div>
                          {editError && (
                            <p role="alert" className="text-xs text-red-600">
                              {editError}
                            </p>
                          )}
                        </div>
                      ) : (
                        <div className="flex items-center justify-between gap-3">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <TagBadge tag={tag} />
                            <span className="text-xs text-slate-400 tabular-nums">
                              {usageCount} {usageCount === 1 ? 'task' : 'tasks'}
                            </span>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              onClick={() => startEdit(tag)}
                              aria-label={`Edit label "${tag.name}"`}
                              className="p-1.5 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                            >
                              <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteTag(tag.id)}
                              aria-label={`Delete label "${tag.name}"`}
                              className="p-1.5 rounded text-slate-400 hover:text-red-600 hover:bg-red-50"
                            >
                              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
