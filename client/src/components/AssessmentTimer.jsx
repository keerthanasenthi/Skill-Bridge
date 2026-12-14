import { useEffect, useState } from 'react';
import { Clock } from 'lucide-react';
import { formatDuration } from '../utils/formatters';

export default function AssessmentTimer({
  initialSeconds,
  onTimeUp,
  onTick,
  paused = false,
}) {
  const [secondsLeft, setSecondsLeft] = useState(initialSeconds);

  useEffect(() => {
    setSecondsLeft(initialSeconds);
  }, [initialSeconds]);

  useEffect(() => {
    if (paused) return undefined;
    if (secondsLeft <= 0) {
      if (onTimeUp) onTimeUp();
      return undefined;
    }

    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        const next = Math.max(0, prev - 1);
        if (onTick) onTick(initialSeconds - next);
        return next;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [secondsLeft, paused, initialSeconds, onTimeUp, onTick]);

  const isLow = secondsLeft <= 60;

  return (
    <div className={`timer-pill ${isLow ? 'timer-warning' : ''}`}>
      <Clock size={16} />
      <span>{formatDuration(secondsLeft)}</span>
    </div>
  );
}
