import { getScoreTone } from '../utils/formatters';

export default function ProgressBar({
  value = 0,
  label,
  rightLabel,
  tone,
  showHeader = true,
}) {
  const clamped = Math.min(100, Math.max(0, Number(value) || 0));
  const resolvedTone = tone || getScoreTone(clamped);

  return (
    <div className="progress-wrapper">
      {showHeader && (
        <div className="progress-header">
          <span>{label}</span>
          <strong>{rightLabel !== undefined ? rightLabel : `${clamped}%`}</strong>
        </div>
      )}
      <div className="progress-track">
        <div
          className={`progress-fill fill-${resolvedTone}`}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}
