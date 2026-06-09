import { useCallback, useEffect, useRef, useState } from 'react';
import api from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import Layout from '../components/Layout.jsx';
import StatCard from '../components/StatCard.jsx';
import RevenueChart from '../components/RevenueChart.jsx';
import EndShiftModal from '../components/EndShiftModal.jsx';
import { RevenueIcon, ClockIcon, DashboardIcon, PlayIcon, StopIcon } from '../components/icons.jsx';
import { formatCurrency, formatDuration, formatDateTime } from '../utils/format.js';

const EmployeeDashboard = () => {
  const { user } = useAuth();
  const [activeShift, setActiveShift] = useState(null);
  const [stats, setStats] = useState(null);
  const [series, setSeries] = useState([]);
  const [history, setHistory] = useState([]);
  const [elapsed, setElapsed] = useState(0);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [error, setError] = useState('');
  const timerRef = useRef(null);

  // Fetch everything the dashboard needs.
  const loadAll = useCallback(async () => {
    try {
      const [activeRes, statsRes, historyRes] = await Promise.all([
        api.get('/shifts/active'),
        api.get('/shifts/stats'),
        api.get('/shifts/history'),
      ]);
      setActiveShift(activeRes.data.shift);
      setStats(statsRes.data.stats);
      setSeries(statsRes.data.series);
      setHistory(historyRes.data.shifts);
    } catch (err) {
      setError('Could not load dashboard data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  // Live timer: ticks every second while a shift is active.
  useEffect(() => {
    clearInterval(timerRef.current);
    if (!activeShift) {
      setElapsed(0);
      return undefined;
    }
    const start = new Date(activeShift.startTime).getTime();
    const tick = () => setElapsed(Math.floor((Date.now() - start) / 1000));
    tick();
    timerRef.current = setInterval(tick, 1000);
    return () => clearInterval(timerRef.current);
  }, [activeShift]);

  const handleStart = async () => {
    setBusy(true);
    setError('');
    try {
      const { data } = await api.post('/shifts/start');
      setActiveShift(data.shift);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not start shift.');
    } finally {
      setBusy(false);
    }
  };

  const handleEnd = async (revenue) => {
    setBusy(true);
    setError('');
    try {
      await api.post('/shifts/end', { revenue });
      setActiveShift(null);
      setModalOpen(false);
      await loadAll();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not end shift.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Layout title={`Welcome, ${user?.name?.split(' ')[0] || 'there'}`} subtitle="Your shift dashboard">
      {error && (
        <div className="mb-6 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      {/* Timer + shift control */}
      <div className="card mb-6 flex flex-col items-center gap-6 p-8 md:flex-row md:justify-between">
        <div className="text-center md:text-left">
          <div className="label">{activeShift ? 'Current shift' : 'No active shift'}</div>
          <div className="mt-2 font-mono text-5xl font-bold tracking-tight text-ink md:text-6xl">
            {formatDuration(elapsed)}
          </div>
          {activeShift && (
            <div className="mt-2 text-sm text-muted">
              Started {formatDateTime(activeShift.startTime)}
            </div>
          )}
        </div>

        {activeShift ? (
          <button onClick={() => setModalOpen(true)} disabled={busy} className="btn-danger px-8 py-4 text-base">
            <StopIcon width={18} height={18} /> End Shift
          </button>
        ) : (
          <button onClick={handleStart} disabled={busy || loading} className="btn-gold px-8 py-4 text-base">
            <PlayIcon width={18} height={18} /> Start Shift
          </button>
        )}
      </div>

      {/* Stats */}
      <div className="mb-6 grid grid-cols-1 gap-5 sm:grid-cols-3">
        <StatCard
          label="Total Revenue MTD"
          value={formatCurrency(stats?.revenueMTD)}
          icon={<RevenueIcon />}
          accent
        />
        <StatCard label="Total Shifts" value={stats?.totalShifts ?? 0} icon={<DashboardIcon />} />
        <StatCard
          label="Hours Worked"
          value={`${stats?.hoursWorked ?? 0}h`}
          icon={<ClockIcon />}
        />
      </div>

      {/* Chart */}
      <div className="mb-6">
        <RevenueChart data={series} />
      </div>

      {/* History */}
      <div className="card overflow-hidden">
        <div className="border-b border-black/5 px-6 py-4">
          <div className="label">History</div>
          <div className="text-lg font-semibold text-ink">Shift history</div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-black/5 text-muted">
                <th className="px-6 py-3 font-semibold uppercase tracking-wider text-xs">Start</th>
                <th className="px-6 py-3 font-semibold uppercase tracking-wider text-xs">End</th>
                <th className="px-6 py-3 font-semibold uppercase tracking-wider text-xs">Duration</th>
                <th className="px-6 py-3 text-right font-semibold uppercase tracking-wider text-xs">
                  Revenue
                </th>
              </tr>
            </thead>
            <tbody>
              {history.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-6 py-10 text-center text-muted">
                    No completed shifts yet. Start your first shift above.
                  </td>
                </tr>
              ) : (
                history.map((s) => (
                  <tr key={s._id} className="border-b border-black/5 last:border-0 hover:bg-black/[0.02]">
                    <td className="px-6 py-4 text-ink">{formatDateTime(s.startTime)}</td>
                    <td className="px-6 py-4 text-ink">{formatDateTime(s.endTime)}</td>
                    <td className="px-6 py-4 font-mono text-ink">{formatDuration(s.durationSeconds)}</td>
                    <td className="px-6 py-4 text-right font-semibold text-ink">
                      {formatCurrency(s.revenue)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <EndShiftModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onSubmit={handleEnd}
        submitting={busy}
      />
    </Layout>
  );
};

export default EmployeeDashboard;
