import { TAG_COLORS, type Tag } from '../types/kanban';

interface TagBadgeProps {
  tag: Tag;
}

export function TagBadge({ tag }: TagBadgeProps) {
  const color = TAG_COLORS[tag.color];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded border px-1.5 py-0.5 text-[11px] font-medium leading-tight whitespace-nowrap shrink-0 ${color.bgClass} ${color.textClass} ${color.borderClass}`}
    >
      <span
        aria-hidden="true"
        className="w-1.5 h-1.5 rounded-[1px] shrink-0"
        style={{ backgroundColor: color.swatchHex }}
      />
      <span>{tag.name}</span>
    </span>
  );
}
