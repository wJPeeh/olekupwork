import { useState } from 'react';
import api from '../api/client.js';

// Modal allowing an admin to create a new employee (or admin) account.
const AddEmployeeModal = ({ open, onClose, onCreated }) => {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'employee' });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!open) return null;

  const update = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      await api.post('/auth/employees', form);
      setForm({ name: '', email: '', password: '', role: 'employee' });
      onCreated();
      onClose();
    } catch (err) {
      const apiErr = err.response?.data;
      setError(apiErr?.errors?.[0]?.message || apiErr?.message || 'Could not create account.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="card w-full max-w-md p-8">
        <h2 className="text-xl font-bold text-ink">Add team member</h2>
        <p className="mt-1 text-sm text-muted">Create a new account for an employee or admin.</p>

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
            <label className="label">Temporary password</label>
            <input
              type="text"
              className="input mt-2"
              value={form.password}
              onChange={update('password')}
              placeholder="At least 8 characters"
              required
            />
          </div>
          <div>
            <label className="label">Role</label>
            <select className="input mt-2" value={form.role} onChange={update('role')}>
              <option value="employee">Employee</option>
              <option value="admin">Admin</option>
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
              {submitting ? 'Creating…' : 'Create'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddEmployeeModal;
