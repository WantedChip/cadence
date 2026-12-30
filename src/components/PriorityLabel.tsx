import { PRIORITY_META, type Priority } from '../types/kanban';

interface PriorityLabelProps {
  priority: Priority;
  compact?: boolean;
}

export function PrioritySignalIcon({ priority }: { priority: Priority }) {
  const meta = PRIORITY_META[priority];
  const bars = [1, 2, 3, 4] as const;

  return (
    <svg
      width="12"
      height="12"
      viewBox="0 0 12 12"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      {bars.map((bar) => {
        const active = bar <= meta.barCount;
        const height = 2 + bar * 2;
        const y = 11 - height;
        const x = (bar - 1) * 3 + 0.5;
        return (
          <rect
            key={bar}
            x={x}
            y={y}
            width="2"
            height={height}
            rx="0.5"
            fill={active ? meta.accentHex : '#CBD5E1'}
          />
        );
      })}
    </svg>
  );
}

export function PriorityLabel({ priority, compact = false }: PriorityLabelProps) {
  const meta = PRIORITY_META[priority];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded border px-1.5 py-0.5 text-xs font-medium whitespace-nowrap shrink-0 ${meta.bgClass} ${meta.textClass} ${meta.borderClass}`}
    >
      <PrioritySignalIcon priority={priority} />
      {!compact && <span>{meta.label}</span>}
    </span>
  );
}
