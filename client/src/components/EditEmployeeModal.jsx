import { useState } from 'react';
import api from '../api/client.js';

// Modal for editing an employee's name, email and group.
const EditEmployeeModal = ({ open, employee, groups = [], onClose, onSaved }) => {
  const [form, setForm] = useState({
    name: employee?.name || '',
    email: employee?.email || '',
    groupId: employee?.group?.id || '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!open || !employee) return null;

  const update = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const payload = { ...form, groupId: form.groupId === '' ? null : form.groupId };
      const { data } = await api.put(`/admin/employees/${employee.id}`, payload);
      onSaved(data.employee);
      onClose();
    } catch (err) {
      const apiErr = err.response?.data;
      setError(apiErr?.errors?.[0]?.message || apiErr?.message || 'Could not save changes.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="card w-full max-w-md p-8">
        <h2 className="text-xl font-bold text-ink">Edit employee</h2>
        <p className="mt-1 text-sm text-muted">Update this team member's details.</p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="label">Name</label>
            <input className="input mt-2" value={form.name} onChange={update('name')} required />
          </div>
          <div>
            <label className="label">Email</label>
            <input
              type="email"
              className="input mt-2"
              value={form.email}
              onChange={update('email')}
              required
            />
          </div>
          <div>
            <label className="label">Group</label>
            <select className="input mt-2" value={form.groupId} onChange={update('groupId')}>
              <option value="">No group</option>
              {groups.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </select>
          </div>

          {error && <p className="text-sm text-red-600">{error}</p>}

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="btn flex-1 border border-black/10 bg-white text-ink hover:bg-black/5"
            >
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="btn-gold flex-1">
              {submitting ? 'Saving…' : 'Save changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditEmployeeModal;
