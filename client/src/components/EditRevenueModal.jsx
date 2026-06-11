import { useState } from 'react';
import api from '../api/client.js';
import { formatDateTime } from '../utils/format.js';

// Modal for an admin to correct the revenue recorded on a completed shift.
const EditRevenueModal = ({ open, shift, onClose, onSaved }) => {
  const [revenue, setRevenue] = useState(shift ? String(shift.revenue) : '');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!open || !shift) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const amount = Number(revenue);
    if (revenue === '' || Number.isNaN(amount) || amount < 0) {
      setError('Please enter a valid amount (0 or more).');
      return;
    }
    setError('');
    setSubmitting(true);
    try {
      const { data } = await api.patch(`/admin/shifts/${shift._id}/revenue`, { revenue: amount });
      await onSaved(data.shift);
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
        <h2 className="text-xl font-bold text-ink">Edit shift revenue</h2>
        <p className="mt-1 text-sm text-muted">
          Shift on {formatDateTime(shift.startTime)}.
        </p>

        <form onSubmit={handleSubmit} className="mt-6">
          <label className="label" htmlFor="revenue">
            Revenue earned (EUR)
          </label>
          <div className="relative mt-2">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted">€</span>
            <input
              id="revenue"
              type="number"
              min="0"
              step="0.01"
              autoFocus
              value={revenue}
              onChange={(e) => setRevenue(e.target.value)}
              placeholder="0.00"
              className="input pl-8"
            />
          </div>
          {error && <p className="mt-2 text-sm text-red-600">{error}</p>}

          <div className="mt-6 flex gap-3">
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

export default EditRevenueModal;
