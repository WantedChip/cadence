import { useState } from 'react';
import { Check, Plus } from 'lucide-react';
import {
  TAG_COLOR_ORDER,
  TAG_COLORS,
  type Tag,
  type TagColorId,
  type TagDraft,
} from '../types/kanban';

interface TagPickerProps {
  tags: Tag[];
  selectedTagIds: string[];
  onToggleTag: (tagId: string) => void;
  onCreateTag: (draft: TagDraft) => { ok: boolean; created?: Tag; error?: string };
}

export function TagPicker({
  tags,
  selectedTagIds,
  onToggleTag,
  onCreateTag,
}: TagPickerProps) {
  const [isCreating, setIsCreating] = useState(false);
  const [newName, setNewName] = useState('');
  const [newColor, setNewColor] = useState<TagColorId>('indigo');
  const [error, setError] = useState<string | null>(null);

  const handleAddTag = () => {
    const res = onCreateTag({ name: newName, color: newColor });
    if (!res.ok || !res.created) {
      setError(res.error ?? 'Could not create tag.');
      return;
    }
    onToggleTag(res.created.id);
    setNewName('');
    setError(null);
    setIsCreating(false);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <span className="text-xs font-medium text-slate-700">Labels</span>
        {!isCreating && (
          <button
            type="button"
            onClick={() => {
              setIsCreating(true);
              setError(null);
            }}
            className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 hover:text-indigo-700"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>New label</span>
          </button>
        )}
      </div>

      {tags.length === 0 && !isCreating ? (
        <p className="text-xs text-slate-400">No labels defined yet.</p>
      ) : (
        <div role="group" aria-label="Task labels" className="flex flex-wrap gap-1.5">
          {tags.map((tag) => {
            const selected = selectedTagIds.includes(tag.id);
            const color = TAG_COLORS[tag.color];
            return (
              <button
                key={tag.id}
                type="button"
                aria-pressed={selected}
                onClick={() => onToggleTag(tag.id)}
                className={`inline-flex items-center gap-1.5 rounded border px-2 py-1 text-xs font-medium transition-colors ${
                  selected
                    ? `${color.bgClass} ${color.textClass} ${color.borderClass} ring-1 ring-current`
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                <span
                  aria-hidden="true"
                  className="w-2 h-2 rounded-[1px] shrink-0"
                  style={{ backgroundColor: color.swatchHex }}
                />
                <span>{tag.name}</span>
                {selected && <Check className="w-3 h-3 shrink-0" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      )}

      {isCreating && (
        <div className="mt-2.5 rounded-lg border border-slate-200 bg-slate-50/80 p-3 space-y-2.5">
          <div className="flex items-center gap-2">
            <label htmlFor="inline-new-tag-name" className="sr-only">
              New label name
            </label>
            <input
              id="inline-new-tag-name"
              type="text"
              autoFocus
              value={newName}
              onChange={(e) => {
                setNewName(e.target.value);
                if (error) setError(null);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  handleAddTag();
                } else if (e.key === 'Escape') {
                  e.stopPropagation();
                  setIsCreating(false);
                  setError(null);
                }
              }}
              placeholder="Label name (e.g. Security)"
              className="flex-1 h-8 rounded-md border border-slate-200 bg-white px-2.5 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:outline-none"
            />
            <button
              type="button"
              onClick={handleAddTag}
              className="h-8 px-2.5 rounded-md bg-indigo-600 text-xs font-medium text-white hover:bg-indigo-700 whitespace-nowrap shrink-0"
            >
              Add label
            </button>
            <button
              type="button"
              onClick={() => {
                setIsCreating(false);
                setError(null);
              }}
              className="h-8 px-2 rounded-md text-xs font-medium text-slate-600 hover:bg-slate-200/70 whitespace-nowrap shrink-0"
            >
              Cancel
            </button>
          </div>

          <div role="group" aria-label="New label color" className="flex items-center gap-1.5 flex-wrap">
            {TAG_COLOR_ORDER.map((colorId) => {
              const meta = TAG_COLORS[colorId];
              const isSelected = newColor === colorId;
              return (
                <button
                  key={colorId}
                  type="button"
                  aria-label={`Color ${meta.label}`}
                  aria-pressed={isSelected}
                  onClick={() => setNewColor(colorId)}
                  className={`w-6 h-6 rounded-md border flex items-center justify-center transition-transform ${
                    isSelected
                      ? 'border-slate-900 ring-2 ring-slate-900/20 scale-105'
                      : 'border-slate-300 hover:scale-105'
                  }`}
                  style={{ backgroundColor: meta.swatchHex }}
                >
                  {isSelected && <Check className="w-3.5 h-3.5 text-white" aria-hidden="true" />}
                </button>
              );
            })}
          </div>

          {error && (
            <p role="alert" className="text-xs text-red-600">
              {error}
            </p>
          )}
        </div>
      )}
    </div>
  );
}
