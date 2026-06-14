import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/client.js';
import Layout from '../components/Layout.jsx';
import AddEmployeeModal from '../components/AddEmployeeModal.jsx';
import EditEmployeeModal from '../components/EditEmployeeModal.jsx';
import ConfirmDeleteModal from '../components/ConfirmDeleteModal.jsx';
import ManageGroupsModal from '../components/ManageGroupsModal.jsx';
import GroupBadge from '../components/GroupBadge.jsx';
import { SearchIcon, EditIcon, TrashIcon, EyeIcon, PlusIcon, UsersIcon } from '../components/icons.jsx';
import { formatCurrency, formatDate } from '../utils/format.js';

// Status pill: Inactive (deleted) / On Shift (active green) / Offline.
const StatusBadge = ({ employee }) => {
  if (!employee.isActive) {
    return (
      <span className="inline-flex rounded-full bg-red-100 px-2.5 py-1 text-xs font-semibold text-red-700">
        Inactive
      </span>
    );
  }
  if (employee.activeShift) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-green-100 px-2.5 py-1 text-xs font-semibold text-green-700">
        <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-green-500" />
        On Shift
      </span>
    );
  }
  return (
    <span className="inline-flex rounded-full bg-black/5 px-2.5 py-1 text-xs font-semibold text-muted">
      Offline
    </span>
  );
};

const TeamManagement = () => {
  const navigate = useNavigate();
  const [employees, setEmployees] = useState([]);
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [showInactive, setShowInactive] = useState(false); // false = "Active Only" (default)

  const [addOpen, setAddOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [groupsOpen, setGroupsOpen] = useState(false);

  const load = useCallback(async () => {
    try {
      const { data } = await api.get('/admin/employees');
      setEmployees(data.employees);
    } catch (err) {
      setError('Could not load employees.');
    } finally {
      setLoading(false);
    }
  }, []);

  const loadGroups = useCallback(async () => {
    try {
      const { data } = await api.get('/admin/groups');
      setGroups(data.groups);
    } catch (err) {
      // Non-fatal: the page still works without the groups list.
    }
  }, []);

  useEffect(() => {
    load();
    loadGroups();
  }, [load, loadGroups]);

  // A group change can reassign members, so refresh both lists.
  const handleGroupsChanged = () => {
    loadGroups();
    load();
  };

  // Filter by active status, then by name/email (case-insensitive).
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return employees.filter((e) => {
      if (!showInactive && !e.isActive) return false;
      if (!q) return true;
      return e.name.toLowerCase().includes(q) || e.email.toLowerCase().includes(q);
    });
  }, [employees, query, showInactive]);

  const inactiveCount = useMemo(
    () => employees.filter((e) => !e.isActive).length,
    [employees]
  );

  // Reflect an edit locally without a full refetch.
  const handleSaved = (updated) =>
    setEmployees((list) => list.map((e) => (e.id === updated.id ? { ...e, ...updated } : e)));

  // Soft delete -> mark inactive locally.
  const handleDeleted = (id) =>
    setEmployees((list) => list.map((e) => (e.id === id ? { ...e, isActive: false } : e)));

  return (
    <Layout title="Team" subtitle="Manage employees & accounts">
      {error && (
        <div className="mb-6 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>
      )}

      {/* Toolbar: search + filter toggle + add */}
      <div className="mb-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:max-w-xs">
          <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted">
            <SearchIcon width={18} height={18} />
          </span>
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name or email…"
            className="input pl-10"
          />
        </div>

        <div className="flex items-center gap-3">
          {/* Active / All segmented toggle */}
          <div className="inline-flex rounded-xl border border-black/10 bg-white p-1">
            <button
              onClick={() => setShowInactive(false)}
              className={[
                'rounded-lg px-3 py-2 text-xs font-semibold uppercase tracking-wide transition-colors',
                !showInactive ? 'bg-gold text-ink' : 'text-muted hover:text-ink',
              ].join(' ')}
            >
              Active Only
            </button>
            <button
              onClick={() => setShowInactive(true)}
              className={[
                'rounded-lg px-3 py-2 text-xs font-semibold uppercase tracking-wide transition-colors',
                showInactive ? 'bg-gold text-ink' : 'text-muted hover:text-ink',
              ].join(' ')}
            >
              All Members
              {inactiveCount > 0 && (
                <span className="ml-1.5 rounded-full bg-black/10 px-1.5 py-0.5 text-[10px] text-ink">
                  {inactiveCount}
                </span>
              )}
            </button>
          </div>

          <button
            onClick={() => setGroupsOpen(true)}
            className="btn shrink-0 border border-black/10 bg-white text-ink hover:bg-black/5"
          >
            <UsersIcon width={16} height={16} /> Manage groups
          </button>

          <button onClick={() => setAddOpen(true)} className="btn-dark shrink-0">
            <PlusIcon width={16} height={16} /> Add team member
          </button>
        </div>
      </div>

      {/* Employees table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-black/5 text-muted">
                <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wider">Name</th>
                <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wider">Email</th>
                <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wider">Group</th>
                <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wider">Status</th>
                <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wider">Shifts</th>
                <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wider">Revenue</th>
                <th className="px-6 py-3 text-xs font-semibold uppercase tracking-wider">Joined</th>
                <th className="px-6 py-3 text-right text-xs font-semibold uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={8} className="px-6 py-10 text-center text-muted">
                    Loading…
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-6 py-10 text-center text-muted">
                    {query
                      ? 'No employees match your search.'
                      : !showInactive && inactiveCount > 0
                      ? 'No active employees. Switch to “All Members” to see inactive ones.'
                      : 'No employees yet.'}
                  </td>
                </tr>
              ) : (
                filtered.map((e) => (
                  <tr
                    key={e.id}
                    className={[
                      'border-b border-black/5 last:border-0 hover:bg-black/[0.02]',
                      e.isActive ? '' : 'opacity-60',
                    ].join(' ')}
                  >
                    <td className="px-6 py-4 font-semibold text-ink">{e.name}</td>
                    <td className="px-6 py-4 text-muted">{e.email}</td>
                    <td className="px-6 py-4">
                      {e.group ? (
                        <GroupBadge group={e.group} />
                      ) : (
                        <span className="text-xs text-muted/60">—</span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <StatusBadge employee={e} />
                    </td>
                    <td className="px-6 py-4 text-ink">{e.totalShifts}</td>
                    <td className="px-6 py-4 text-ink">{formatCurrency(e.totalRevenue)}</td>
                    <td className="px-6 py-4 text-ink">{formatDate(e.createdAt)}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          title="View profile"
                          onClick={() => navigate(`/admin/employees/${e.id}`)}
                          className="rounded-lg p-2 text-muted transition-colors hover:bg-black/5 hover:text-ink"
                        >
                          <EyeIcon width={18} height={18} />
                        </button>
                        <button
                          title="Edit"
                          onClick={() => setEditTarget(e)}
                          className="rounded-lg p-2 text-muted transition-colors hover:bg-black/5 hover:text-ink"
                        >
                          <EditIcon width={18} height={18} />
                        </button>
                        <button
                          title="Remove"
                          disabled={!e.isActive}
                          onClick={() => setDeleteTarget(e)}
                          className="rounded-lg p-2 text-muted transition-colors hover:bg-red-50 hover:text-red-600 disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-muted"
                        >
                          <TrashIcon width={18} height={18} />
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

      <AddEmployeeModal open={addOpen} onClose={() => setAddOpen(false)} onCreated={load} />
      <EditEmployeeModal
        key={editTarget?.id || 'edit'}
        open={!!editTarget}
        employee={editTarget}
        groups={groups}
        onClose={() => setEditTarget(null)}
        onSaved={handleSaved}
      />
      <ManageGroupsModal
        open={groupsOpen}
        groups={groups}
        onClose={() => setGroupsOpen(false)}
        onChanged={handleGroupsChanged}
      />
      <ConfirmDeleteModal
        open={!!deleteTarget}
        employee={deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onDeleted={handleDeleted}
      />
    </Layout>
  );
};

export default TeamManagement;
