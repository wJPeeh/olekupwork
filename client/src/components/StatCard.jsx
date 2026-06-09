// Stat card used on both dashboards.
const StatCard = ({ label, value, icon, accent = false }) => (
  <div className="card flex items-center justify-between p-6">
    <div>
      <div className="label">{label}</div>
      <div className="mt-2 text-3xl font-bold tracking-tight text-ink">{value}</div>
    </div>
    <div
      className={[
        'flex h-12 w-12 items-center justify-center rounded-xl',
        accent ? 'bg-gold text-ink' : 'bg-ink/5 text-ink',
      ].join(' ')}
    >
      {icon}
    </div>
  </div>
);

export default StatCard;
