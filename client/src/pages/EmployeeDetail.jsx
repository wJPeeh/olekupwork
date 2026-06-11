import { useCallback, useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api/client.js';
import Layout from '../components/Layout.jsx';
import StatCard from '../components/StatCard.jsx';
import RevenueChart from '../components/RevenueChart.jsx';
import EditRevenueModal from '../components/EditRevenueModal.jsx';
import { RevenueIcon, ClockIcon, DashboardIcon, ArrowLeftIcon, EditIcon } from '../components/icons.jsx';
import { formatCurrency, formatShare, formatDuration, formatDateTime, formatDate } from '../utils/format.js';

const EmployeeDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editShift, setEditShift] = useState(null);

  // Fetch the employee detail (profile + freshly aggregated stats/series).
  const load = useCallback(async () => {
    const { data: res } = await api.get(`/admin/employees/${id}`);
    setData(res);
  }, [id]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    load()
      .catch((err) => {
        if (active) setError(err.response?.data?.message || 'Could not load employee.');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [load]);

  const employee = data?.employee;
  const stats = data?.stats;
  const shifts = data?.shifts || [];

  const status = !employee
    ? null
    : !employee.isActive
    ? { text: 'Inactive', cls: 'bg-red-100 text-red-700' }
    : employee.activeShift
    ? { text: 'On Shift', cls: 'bg-green-100 text-green-700' }
    : { text: 'Offline', cls: 'bg-black/5 text-muted' };

  return (
    <Layout title="Employee Profile" subtitle="Individual shift activity">
      <button
        onClick={() => navigate('/admin/team')}
        className="mb-6 inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-wide text-muted transition-colors hover:text-ink"
      >
        <ArrowLeftIcon width={18} height={18} /> Back to team
      </button>

      {error && (
        <div className="mb-6 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      {loading ? (
        <div className="card p-10 text-center text-muted">Loading…</div>
      ) : !employee ? null : (
        <>
          {/* Header */}
          <div className="card mb-6 flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-ink text-xl font-bold text-gold">
                {employee.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <h2 className="text-xl font-bold text-ink">{employee.name}</h2>
                <p className="text-sm text-muted">{employee.email}</p>
                <p className="mt-1 text-xs text-muted">Joined {formatDate(employee.createdAt)}</p>
              </div>
            </div>
            <span
              className={`inline-flex w-fit rounded-full px-3 py-1 text-xs font-semibold ${status.cls}`}
            >
              {status.text}
            </span>
          </div>

          {/* Stats */}
          <div className="mb-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <StatCard label="Total Shifts" value={stats.totalShifts} icon={<DashboardIcon />} />
            <StatCard label="Total Hours" value={`${stats.totalHours}h`} icon={<ClockIcon />} />
            <StatCard
              label="Avg Shift Duration"
              value={formatDuration(stats.avgShiftSeconds)}
              icon={<ClockIcon />}
            />
          </div>

          {/* Revenue + shares */}
          <div className="mb-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <StatCard
              label="Total Revenue"
              value={formatCurrency(stats.totalRevenue)}
              icon={<RevenueIcon />}
              accent
            />
            <StatCard
              label="5% Share"
              value={formatShare(stats.totalRevenue, 0.05)}
              icon={<RevenueIcon />}
            />
            <StatCard
              label="30% Share"
              value={formatShare(stats.totalRevenue, 0.3)}
              icon={<RevenueIcon />}
            />
          </div>

          {/* Chart */}
          <div className="mb-6">
            <RevenueChart data={data.series} />
          </div>

          {/* Shift history */}
          <div className="card overflow-hidden">
            <div className="border-b border-black/5 px-6 py-4">
              <div className="label">History</div>
              <div className="text-lg font-semibold text-ink">Shift history</div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-black/5 text-muted">
                    <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wider">Start</th>
                    <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wider">End</th>
                    <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wider">Duration</th>
                    <th className="px-6 py-3 text-right text-xs font-semibold uppercase tracking-wider">
                      Revenue
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {shifts.length === 0 ? (
                    <tr>
                      <td colSpan={4} className="px-6 py-10 text-center text-muted">
                        No completed shifts yet.
                      </td>
                    </tr>
                  ) : (
                    shifts.map((s) => (
                      <tr key={s._id} className="border-b border-black/5 last:border-0 hover:bg-black/[0.02]">
                        <td className="px-6 py-4 text-ink">{formatDateTime(s.startTime)}</td>
                        <td className="px-6 py-4 text-ink">{formatDateTime(s.endTime)}</td>
                        <td className="px-6 py-4 font-mono text-ink">{formatDuration(s.durationSeconds)}</td>
                        <td className="px-6 py-4 text-right font-semibold text-ink">
                          <div className="flex items-center justify-end gap-2">
                            <span>{formatCurrency(s.revenue)}</span>
                            <button
                              title="Edit revenue"
                              onClick={() => setEditShift(s)}
                              className="rounded-lg p-1.5 text-muted transition-colors hover:bg-black/5 hover:text-ink"
                            >
                              <EditIcon width={16} height={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      {/* Edit a completed shift's revenue, then refetch so every stat updates. */}
      <EditRevenueModal
        key={editShift?._id || 'edit-revenue'}
        open={!!editShift}
        shift={editShift}
        onClose={() => setEditShift(null)}
        onSaved={load}
      />
    </Layout>
  );
};

export default EmployeeDetail;
