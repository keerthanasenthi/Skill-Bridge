import { NavLink } from 'react-router-dom';
import {
  Award,
  BarChart3,
  BookOpen,
  ClipboardCheck,
  LayoutDashboard,
  LogOut,
  Map,
  Target,
  User,
  X,
  Zap,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { getInitials } from '../utils/formatters';

const NAV_ITEMS = [
  { section: 'Overview' },
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/assessments', label: 'Skill Assessment', icon: ClipboardCheck },
  { to: '/practice', label: 'Practice Arena', icon: Zap },
  { section: 'Insights & Planning' },
  { to: '/skill-gap', label: 'Skill Gap Analysis', icon: Target },
  { to: '/job-readiness', label: 'Job Readiness', icon: Award },
  { to: '/roadmap', label: 'Learning Roadmap', icon: Map },
  { to: '/analytics', label: 'Progress Analytics', icon: BarChart3 },
  { section: 'Account' },
  { to: '/profile', label: 'Profile', icon: User },
];

export default function Sidebar({ isOpen, onClose }) {
  const { user, logout } = useAuth();

  return (
    <>
      {isOpen && <div className="sidebar-backdrop" onClick={onClose} />}
      <aside className={`sidebar ${isOpen ? 'open' : ''}`}>
        <div className="sidebar-brand">
          <div className="brand-logo">
            <div className="brand-icon">
              <BookOpen size={18} />
            </div>
            <div>
              <span className="brand-title">SkillBridge</span>
              <span className="brand-subtitle">Interview Readiness</span>
            </div>
          </div>
          <button
            type="button"
            className="sidebar-close-btn"
            onClick={onClose}
            aria-label="Close navigation"
          >
            <X size={20} />
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="Main navigation">
          {NAV_ITEMS.map((item, idx) => {
            if (item.section) {
              return (
                <div key={`sec-${idx}`} className="sidebar-section-label">
                  {item.section}
                </div>
              );
            }
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={onClose}
                className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-user-chip">
            <div className="user-avatar">{getInitials(user?.name)}</div>
            <div className="sidebar-user-meta">
              <div className="sidebar-user-name">{user?.name || 'Student'}</div>
              <div className="sidebar-user-role">
                {user?.targetRole || 'Full Stack Developer'}
              </div>
            </div>
          </div>
          <button type="button" className="sidebar-logout-btn" onClick={logout}>
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
    </>
  );
}
