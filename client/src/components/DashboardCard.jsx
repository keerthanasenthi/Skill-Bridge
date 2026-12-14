export default function DashboardCard({
  title,
  value,
  helper,
  icon: Icon,
  tone = 'blue',
}) {
  return (
    <div className="stat-card">
      <div>
        <div className="stat-label">{title}</div>
        <div className="stat-value">{value}</div>
        {helper && <div className="stat-helper">{helper}</div>}
      </div>
      {Icon && (
        <div className={`stat-icon-box tone-${tone}`}>
          <Icon size={22} />
        </div>
      )}
    </div>
  );
}
