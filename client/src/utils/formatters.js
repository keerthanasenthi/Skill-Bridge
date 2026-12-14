export function formatDate(dateString) {
  if (!dateString) return '—';
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatDuration(seconds) {
  const total = Math.max(0, Math.floor(Number(seconds) || 0));
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function getCategoryBadgeClass(category) {
  switch (category) {
    case 'Strong':
      return 'badge-strong';
    case 'Good':
      return 'badge-good';
    case 'Needs Improvement':
      return 'badge-needs';
    case 'Weak':
      return 'badge-weak';
    default:
      return 'badge-neutral';
  }
}

export function getScoreTone(score) {
  if (score >= 80) return 'green';
  if (score >= 60) return 'blue';
  if (score >= 40) return 'orange';
  return 'red';
}

export function getInitials(name) {
  if (!name) return 'SB';
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}
