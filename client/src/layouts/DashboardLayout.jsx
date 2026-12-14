import { useState } from 'react';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';

export default function DashboardLayout({ title = 'SkillBridge', children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="app-shell">
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />
      <div className="main-wrapper">
        <Navbar pageTitle={title} onOpenSidebar={() => setSidebarOpen(true)} />
        <main className="main-content">{children}</main>
      </div>
    </div>
  );
}
