import ProgressBar from './ProgressBar';
import { getCategoryBadgeClass } from '../utils/formatters';

export default function SkillCard({ skill }) {
  const score = skill.latestScore ?? skill.scorePercentage ?? 0;

  return (
    <div className="card" style={{ padding: 18 }}>
      <div className="flex-between" style={{ marginBottom: 12 }}>
        <div>
          <h4 style={{ margin: 0, fontSize: '0.98rem' }}>{skill.topic}</h4>
          {skill.attempts !== undefined && (
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
              {skill.attempts} assessment{skill.attempts === 1 ? '' : 's'}
            </span>
          )}
        </div>
        <span className={`badge ${getCategoryBadgeClass(skill.category)}`}>
          {skill.category}
        </span>
      </div>

      <ProgressBar value={score} label="Latest Score" rightLabel={`${score}%`} />

      {skill.recommendation && (
        <p
          style={{
            marginTop: 12,
            marginBottom: 0,
            fontSize: '0.84rem',
            color: 'var(--text-secondary)',
          }}
        >
          {skill.recommendation}
        </p>
      )}
    </div>
  );
}
