import { Link } from 'react-router-dom';
import { Home } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div
      style={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        textAlign: 'center',
        padding: 24,
      }}
    >
      <div
        style={{
          fontSize: '4.5rem',
          fontWeight: 800,
          background: 'var(--brand-gradient)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          lineHeight: 1,
          marginBottom: 12,
        }}
      >
        404
      </div>
      <h1 style={{ fontSize: '1.6rem', marginBottom: 8 }}>Page not found</h1>
      <p style={{ color: 'var(--text-secondary)', maxWidth: 420, marginBottom: 24 }}>
        The SkillBridge page you are looking for does not exist or has been moved.
      </p>
      <Link to="/dashboard" className="btn btn-gradient">
        <Home size={16} />
        <span>Return to Dashboard</span>
      </Link>
    </div>
  );
}
