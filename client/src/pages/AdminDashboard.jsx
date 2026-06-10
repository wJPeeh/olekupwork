import { useCallback, useEffect, useState } from 'react';
import api from '../api/client.js';
import Layout from '../components/Layout.jsx';
import StatCard from '../components/StatCard.jsx';
import RevenueChart from '../components/RevenueChart.jsx';
import AddEmployeeModal from '../components/AddEmployeeModal.jsx';
import { RevenueIcon, UsersIcon, ClockIcon, PlusIcon } from '../components/icons.jsx';
import { formatCurrency, formatShare, formatDuration, formatDateTime } from '../utils/format.js';

const AdminDashboard = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [modalOpen, setModalOpen] = useState(false);

  const load = useCallback(async () => {
    try {
      const { data: res } = await api.get('/admin/overview');
      setData(res);
    } catch (err) {
      setError('Could not load team data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const totals = data?.totals;
  const employees = data?.employees || [];

  return (
    <Layout title="Team Overview" subtitle="All employees & shift activity">
      {error && (
        <div className="mb-6 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      {/* Action row */}
      <div className="mb-6 flex justify-end">
        <button onClick={() => setModalOpen(true)} className="btn-dark">
          <PlusIcon width={16} height={16} /> Add team member
        </button>
      </div>

      {/* Total revenue + shares */}
      <div className="mb-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          label="Team Revenue (Total)"
          value={formatCurrency(totals?.teamRevenue)}
          icon={<RevenueIcon />}
          accent
        />
        <StatCard
          label="5% Share"
          value={formatShare(totals?.teamRevenue, 0.05)}
          icon={<RevenueIcon />}
        />
        <StatCard
          label="30% Share"
          value={formatShare(totals?.teamRevenue, 0.3)}
          icon={<RevenueIcon />}
        />
      </div>

      {/* MTD revenue + shares */}
      <div className="mb-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <StatCard
          label="Team Revenue MTD"
          value={formatCurrency(totals?.teamRevenueMTD)}
          icon={<RevenueIcon />}
        />
        <StatCard
          label="5% Share"
          value={formatShare(totals?.teamRevenueMTD, 0.05)}
          icon={<RevenueIcon />}
        />
        <StatCard
          label="30% Share"
          value={formatShare(totals?.teamRevenueMTD, 0.3)}
          icon={<RevenueIcon />}
        />
      </div>

      {/* Headcount */}
      <div className="mb-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
        <StatCard label="Employees" value={totals?.employeeCount ?? 0} icon={<UsersIcon />} />
        <StatCard
          label="Active Now"
          value={
            <span className="flex items-center gap-2">
              {totals?.activeCount ?? 0}
              {totals?.activeCount > 0 && (
                <span className="inline-block h-2.5 w-2.5 animate-pulse rounded-full bg-green-500" />
              )}
            </span>
          }
          icon={<ClockIcon />}
        />
      </div>

      {/* Chart */}
      <div className="mb-6">
        <RevenueChart data={data?.series || []} />
      </div>

      {/* Employees table */}
      <div className="card overflow-hidden">
        <div className="border-b border-black/5 px-6 py-4">
          <div className="label">Team</div>
          <div className="text-lg font-semibold text-ink">Employees &amp; shift data</div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-black/5 text-muted">
                <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wider">Employee</th>
                <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wider">Last shift</th>
                <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wider">Duration</th>
                <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wider">Shifts</th>
                <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wider">Hours</th>
                <th className="px-6 py-3 text-right text-xs font-semibold uppercase tracking-wider">
                  Revenue
                </th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-10 text-center text-muted">
                    Loading…
                  </td>
                </tr>
              ) : employees.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-10 text-center text-muted">
                    No employees yet. Add your first team member.
                  </td>
                </tr>
              ) : (
                employees.map((e) => (
                  <tr key={e.id} className="border-b border-black/5 last:border-0 hover:bg-black/[0.02]">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-ink">{e.name}</div>
                      <div className="text-xs text-muted">{e.email}</div>
                    </td>
                    <td className="px-6 py-4">
                      {e.activeShift ? (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-green-100 px-2.5 py-1 text-xs font-semibold text-green-700">
                          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-green-500" />
                          On shift
                        </span>
                      ) : (
                        <span className="inline-flex rounded-full bg-black/5 px-2.5 py-1 text-xs font-semibold text-muted">
                          Off
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-ink">
                      {e.activeShift
                        ? `Since ${formatDateTime(e.activeShift.startTime)}`
                        : e.lastShift
                        ? formatDateTime(e.lastShift.startTime)
                        : '—'}
                    </td>
                    <td className="px-6 py-4 font-mono text-ink">
                      {e.lastShift ? formatDuration(e.lastShift.durationSeconds) : '—'}
                    </td>
                    <td className="px-6 py-4 text-ink">{e.totalShifts}</td>
                    <td className="px-6 py-4 text-ink">{e.hoursWorked}h</td>
                    <td className="px-6 py-4 text-right font-semibold text-ink">
                      {formatCurrency(e.totalRevenue)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <AddEmployeeModal open={modalOpen} onClose={() => setModalOpen(false)} onCreated={load} />
    </Layout>
  );
};

export default AdminDashboard;
