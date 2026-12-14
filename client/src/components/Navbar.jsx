import { Link } from 'react-router-dom';
import { Briefcase, Menu } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { getInitials } from '../utils/formatters';

export default function Navbar({ pageTitle, onOpenSidebar }) {
  const { user } = useAuth();

  return (
    <header className="top-navbar">
      <div className="navbar-left">
        <button
          type="button"
          className="mobile-menu-btn"
          onClick={onOpenSidebar}
          aria-label="Open navigation menu"
        >
          <Menu size={20} />
        </button>
        <h2 className="navbar-title">{pageTitle}</h2>
      </div>

      <div className="navbar-right">
        <span className="role-pill">
          <Briefcase size={14} />
          <span>{user?.targetRole || 'Full Stack Developer'}</span>
        </span>
        <Link to="/profile" className="navbar-profile-link" title="View Profile">
          <div className="user-avatar" style={{ width: 28, height: 28, fontSize: '0.75rem' }}>
            {getInitials(user?.name)}
          </div>
          <span className="navbar-user-name">{user?.name}</span>
        </Link>
      </div>
    </header>
  );
}
