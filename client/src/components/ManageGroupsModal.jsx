import { useState } from 'react';
import api from '../api/client.js';
import { GROUP_COLORS, groupColor } from './GroupBadge.jsx';
import { PlusIcon, TrashIcon } from './icons.jsx';

// Row of selectable colour swatches.
const ColorPicker = ({ value, onChange }) => (
  <div className="flex flex-wrap gap-2">
    {GROUP_COLORS.map((c) => (
      <button
        key={c.key}
        type="button"
        onClick={() => onChange(c.key)}
        aria-label={c.label}
        className={[
          'h-7 w-7 rounded-full ring-2 ring-offset-2 transition',
          c.dot,
          value === c.key ? 'ring-ink' : 'ring-transparent',
        ].join(' ')}
      />
    ))}
  </div>
);

// Lets admins create, rename, recolour and delete the groups employees can join.
const ManageGroupsModal = ({ open, groups, onClose, onChanged }) => {
  const [name, setName] = useState('');
  const [color, setColor] = useState('gold');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  if (!open) return null;

  const fail = (err, fallback) => {
    const apiErr = err.response?.data;
    setError(apiErr?.errors?.[0]?.message || apiErr?.message || fallback);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await api.post('/admin/groups', { name: name.trim(), color });
      setName('');
      setColor('gold');
      onChanged();
    } catch (err) {
      fail(err, 'Could not create group.');
    } finally {
      setBusy(false);
    }
  };

  const handleRecolor = async (group, newColor) => {
    setError('');
    try {
      await api.put(`/admin/groups/${group.id}`, { color: newColor });
      onChanged();
    } catch (err) {
      fail(err, 'Could not update group.');
    }
  };

  const handleDelete = async (group) => {
    if (!window.confirm(`Delete "${group.name}"? Members will be unassigned.`)) return;
    setError('');
    try {
      await api.delete(`/admin/groups/${group.id}`);
      onChanged();
    } catch (err) {
      fail(err, 'Could not delete group.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="card flex max-h-[90vh] w-full max-w-md flex-col p-6 sm:p-8">
        <h2 className="text-xl font-bold text-ink">Manage groups</h2>
        <p className="mt-1 text-sm text-muted">
          Create groups (e.g. “Outreach”, “Analysis”) and assign members from their Edit screen.
        </p>

        {/* Create form */}
        <form onSubmit={handleCreate} className="mt-5 space-y-3">
          <div>
            <label className="label">New group name</label>
            <input
              className="input mt-2"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Outreach"
              maxLength={40}
              required
            />
          </div>
          <div>
            <label className="label">Colour</label>
            <div className="mt-2">
              <ColorPicker value={color} onChange={setColor} />
            </div>
          </div>
          <button type="submit" disabled={busy || !name.trim()} className="btn-dark w-full">
            <PlusIcon width={16} height={16} /> {busy ? 'Adding…' : 'Add group'}
          </button>
        </form>

        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

        {/* Existing groups */}
        <div className="mt-6 min-h-0 flex-1 overflow-y-auto">
          <div className="label mb-2">Existing groups</div>
          {groups.length === 0 ? (
            <p className="py-6 text-center text-sm text-muted">No groups yet.</p>
          ) : (
            <ul className="space-y-2">
              {groups.map((g) => (
                <li
                  key={g.id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-black/5 px-3 py-2.5"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${groupColor(g.color).dot}`} />
                      <span className="truncate font-semibold text-ink">{g.name}</span>
                    </div>
                    <div className="mt-0.5 text-xs text-muted">
                      {g.memberCount} {g.memberCount === 1 ? 'member' : 'members'}
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <ColorPicker value={g.color} onChange={(c) => handleRecolor(g, c)} />
                    <button
                      title="Delete group"
                      onClick={() => handleDelete(g)}
                      className="rounded-lg p-2 text-muted transition-colors hover:bg-red-50 hover:text-red-600"
                    >
                      <TrashIcon width={18} height={18} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="mt-6 flex justify-end">
          <button onClick={onClose} className="btn border border-black/10 bg-white text-ink hover:bg-black/5">
            Done
          </button>
        </div>
      </div>
    </div>
  );
};

export default ManageGroupsModal;
