// Top bar showing the page title and the current period (month + day).
const Topbar = ({ title, subtitle }) => {
  const now = new Date();
  const month = now.toLocaleDateString('en-US', { month: 'long' });
  const day = now.toLocaleDateString('en-US', { weekday: 'long', day: 'numeric' });

  return (
    <header className="flex items-center justify-between border-b border-black/5 px-8 py-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-ink">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
      </div>
      <div className="text-right">
        <div className="label">{month}</div>
        <div className="text-lg font-semibold text-ink">{day}</div>
      </div>
    </header>
  );
};

export default Topbar;
