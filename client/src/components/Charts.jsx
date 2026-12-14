import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';

export function WeeklyActivityChart({ data = [] }) {
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={data} margin={{ top: 10, right: 10, left: -16, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
        <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#64748b' }} />
        <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#64748b' }} />
        <Tooltip />
        <Legend wrapperStyle={{ fontSize: 12 }} />
        <Bar dataKey="assessments" name="Assessments" fill="#2563eb" radius={[4, 4, 0, 0]} />
        <Bar
          dataKey="practiceSessions"
          name="Practice"
          fill="#7c3aed"
          radius={[4, 4, 0, 0]}
        />
        <Bar
          dataKey="tasksCompleted"
          name="Tasks Done"
          fill="#16a34a"
          radius={[4, 4, 0, 0]}
        />
      </BarChart>
    </ResponsiveContainer>
  );
}

export function ScoreTrendChart({ data = [] }) {
  return (
    <ResponsiveContainer width="100%" height={270}>
      <LineChart data={data} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
        <XAxis dataKey="date" tick={{ fontSize: 12, fill: '#64748b' }} />
        <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#64748b' }} />
        <Tooltip formatter={(value) => [`${value}%`, 'Score']} />
        <Legend wrapperStyle={{ fontSize: 12 }} />
        <Line
          type="monotone"
          dataKey="score"
          name="Assessment Score (%)"
          stroke="#2563eb"
          strokeWidth={3}
          dot={{ r: 5, fill: '#7c3aed' }}
          activeDot={{ r: 7 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}

export function SkillRadarChart({ data = [] }) {
  const chartData = data.map((d) => ({
    topic: d.topic.length > 14 ? `${d.topic.slice(0, 13)}…` : d.topic,
    fullTopic: d.topic,
    score: d.latestScore ?? d.scorePercentage ?? 0,
  }));

  return (
    <ResponsiveContainer width="100%" height={300}>
      <RadarChart cx="50%" cy="50%" outerRadius="72%" data={chartData}>
        <PolarGrid stroke="#e2e8f0" />
        <PolarAngleAxis dataKey="topic" tick={{ fontSize: 11, fill: '#475569' }} />
        <PolarRadiusAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#64748b' }} />
        <Radar
          name="Proficiency %"
          dataKey="score"
          stroke="#2563eb"
          fill="#7c3aed"
          fillOpacity={0.35}
        />
        <Tooltip formatter={(value) => [`${value}%`, 'Proficiency']} />
      </RadarChart>
    </ResponsiveContainer>
  );
}

export function TopicBarChart({ data = [], showAverage = false }) {
  return (
    <ResponsiveContainer width="100%" height={290}>
      <BarChart data={data} margin={{ top: 10, right: 14, left: -14, bottom: 20 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
        <XAxis
          dataKey="topic"
          tick={{ fontSize: 11, fill: '#64748b' }}
          interval={0}
          angle={-18}
          textAnchor="end"
          height={56}
        />
        <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#64748b' }} />
        <Tooltip formatter={(value) => `${value}%`} />
        <Legend wrapperStyle={{ fontSize: 12 }} />
        <Bar dataKey="latestScore" name="Latest Score (%)" fill="#2563eb" radius={[4, 4, 0, 0]} />
        {showAverage && (
          <Bar
            dataKey="averageScore"
            name="Average Score (%)"
            fill="#7c3aed"
            radius={[4, 4, 0, 0]}
          />
        )}
      </BarChart>
    </ResponsiveContainer>
  );
}

export function TaskBreakdownPieChart({ data = [] }) {
  const nonEmpty = data.filter((d) => d.value > 0);
  if (nonEmpty.length === 0) {
    return (
      <div className="empty-state" style={{ padding: '48px 16px' }}>
        No learning tasks created yet.
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Pie
          data={nonEmpty}
          dataKey="value"
          nameKey="name"
          cx="50%"
          cy="50%"
          innerRadius={56}
          outerRadius={88}
          paddingAngle={3}
        >
          {nonEmpty.map((entry) => (
            <Cell key={entry.name} fill={entry.color} />
          ))}
        </Pie>
        <Tooltip />
        <Legend wrapperStyle={{ fontSize: 12 }} />
      </PieChart>
    </ResponsiveContainer>
  );
}
