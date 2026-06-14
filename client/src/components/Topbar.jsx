import { MenuIcon } from './icons.jsx';

// Top bar showing the page title and the current period (month + day).
// On mobile it also hosts the hamburger button that opens the sidebar drawer.
const Topbar = ({ title, subtitle, onMenuClick }) => {
  const now = new Date();
  const month = now.toLocaleDateString('en-US', { month: 'long' });
  const day = now.toLocaleDateString('en-US', { weekday: 'long', day: 'numeric' });

  return (
    <header className="flex items-center justify-between gap-3 border-b border-black/5 px-4 pt-[calc(env(safe-area-inset-top)+1rem)] pb-4 sm:px-8 sm:pt-6 sm:pb-6">
      <div className="flex min-w-0 items-center gap-3">
        <button
          onClick={onMenuClick}
          className="-ml-1 shrink-0 rounded-lg p-2 text-ink transition-colors hover:bg-black/5 lg:hidden"
          aria-label="Open menu"
        >
          <MenuIcon width={24} height={24} />
        </button>
        <div className="min-w-0">
          <h1 className="truncate text-xl font-bold tracking-tight text-ink sm:text-2xl">{title}</h1>
          {subtitle && <p className="mt-0.5 truncate text-sm text-muted sm:mt-1">{subtitle}</p>}
        </div>
      </div>
      <div className="shrink-0 text-right">
        <div className="label">{month}</div>
        <div className="text-base font-semibold text-ink sm:text-lg">{day}</div>
      </div>
    </header>
  );
};

export default Topbar;
