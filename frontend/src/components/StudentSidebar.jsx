import { NavLink } from 'react-router-dom';
import { LayoutDashboard, ClipboardList, PlusCircle, Search } from 'lucide-react';

export default function StudentSidebar() {
  return (
    <aside className="portal-sidebar" aria-label="Student portal navigation">
      <div className="sidebar-heading">Student Menu</div>
      <NavLink
        to="/dashboard"
        className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
      >
        <LayoutDashboard size={17} />
        <span>Overview</span>
      </NavLink>
      <NavLink
        to="/my-claims"
        className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
      >
        <ClipboardList size={17} />
        <span>My Claims</span>
      </NavLink>
      <NavLink
        to="/report"
        className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
      >
        <PlusCircle size={17} />
        <span>Report Item</span>
      </NavLink>
      <NavLink
        to="/browse"
        className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
      >
        <Search size={17} />
        <span>Browse Campus Items</span>
      </NavLink>
    </aside>
  );
}
