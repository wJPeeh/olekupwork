import { NavLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import {
  DashboardIcon,
  ClockIcon,
  UsersIcon,
  UserIcon,
  LogoutIcon,
  CloseIcon,
} from './icons.jsx';

const linkClass = ({ isActive }) =>
  [
    'flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium uppercase tracking-wide transition-colors',
    isActive ? 'bg-gold text-ink' : 'text-cream/70 hover:bg-sidebar-hover hover:text-cream',
  ].join(' ');

// Responsive sidebar: a static rail on large screens, an off-canvas drawer on mobile.
// `open` / `onClose` only drive the mobile drawer; on lg+ the rail is always visible.
const Sidebar = ({ open = false, onClose = () => {} }) => {
  const { user, logout } = useAuth();
  const isAdmin = user?.role === 'admin';

  // Close the mobile drawer after a navigation tap.
  const handleNav = () => onClose();

  return (
    <>
      {/* Backdrop (mobile only, when open) */}
      <div
        className={[
          'fixed inset-0 z-30 bg-black/50 transition-opacity lg:hidden',
          open ? 'opacity-100' : 'pointer-events-none opacity-0',
        ].join(' ')}
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        className={[
          'fixed inset-y-0 left-0 z-40 flex w-64 shrink-0 flex-col bg-sidebar text-cream',
          'transition-transform duration-200 ease-out',
          'pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]',
          open ? 'translate-x-0' : '-translate-x-full',
          // On large screens the sidebar is part of the flex layout and always shown.
          'lg:static lg:translate-x-0 lg:pt-0',
        ].join(' ')}
      >
        {/* Brand + mobile close button */}
        <div className="flex items-center justify-between gap-3 px-6 py-6">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gold text-ink">
              <ClockIcon width={20} height={20} />
            </div>
            <div className="text-lg font-bold tracking-tight">ShiftTrack</div>
          </div>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-cream/70 transition-colors hover:bg-sidebar-hover hover:text-cream lg:hidden"
            aria-label="Close menu"
          >
            <CloseIcon width={22} height={22} />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex flex-1 flex-col gap-1 px-4 py-4">
          <div className="label px-4 pb-2 text-cream/40">Menu</div>

          {isAdmin ? (
            <>
              <NavLink to="/admin" end className={linkClass} onClick={handleNav}>
                <DashboardIcon /> Overview
              </NavLink>
              <NavLink to="/admin/team" className={linkClass} onClick={handleNav}>
                <UsersIcon /> Team
              </NavLink>
            </>
          ) : (
            <NavLink to="/dashboard" className={linkClass} onClick={handleNav}>
              <DashboardIcon /> Dashboard
            </NavLink>
          )}

          <NavLink to="/profile" className={linkClass} onClick={handleNav}>
            <UserIcon /> Account
          </NavLink>
        </nav>

        {/* User + logout */}
        <div className="border-t border-white/10 px-4 py-4">
          <div className="px-4 pb-3">
            <div className="truncate text-sm font-semibold text-cream">{user?.name}</div>
            <div className="truncate text-xs text-cream/50">{user?.email}</div>
            <div className="mt-1 inline-block rounded-md bg-gold/20 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-gold">
              {user?.role}
            </div>
          </div>
          <button
            onClick={logout}
            className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium uppercase tracking-wide text-cream/70 transition-colors hover:bg-sidebar-hover hover:text-cream"
          >
            <LogoutIcon /> Logout
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
