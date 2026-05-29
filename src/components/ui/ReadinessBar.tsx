interface ReadinessBarProps {
  value: number; // 0-100
  size?: 'sm' | 'md';
  showLabel?: boolean;
}

function getReadinessColor(v: number) {
  if (v >= 80) return '#00E5A0';
  if (v >= 60) return '#FFD166';
  return '#FF4D6A';
}

export function ReadinessBar({ value, size = 'md', showLabel = true }: ReadinessBarProps) {
  const color = getReadinessColor(value);
  const h = size === 'sm' ? 'h-1' : 'h-1.5';
  return (
    <div className="flex items-center gap-2 w-full">
      <div className={`flex-1 bg-bg-elevated rounded-full ${h} overflow-hidden`}>
        <div
          className={`${h} rounded-full transition-all duration-500`}
          style={{ width: `${value}%`, backgroundColor: color }}
        />
      </div>
      {showLabel && (
        <span className="text-xs font-semibold w-8 text-right" style={{ color }}>
          {value}
        </span>
      )}
    </div>
  );
}

export function ReadinessDot({ value }: { value: number }) {
  const color = getReadinessColor(value);
  return (
    <span
      className="inline-block w-2 h-2 rounded-full flex-shrink-0"
      style={{ backgroundColor: color }}
    />
  );
}
