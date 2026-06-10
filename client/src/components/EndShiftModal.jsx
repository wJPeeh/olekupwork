import { useState } from 'react';

// Modal shown after "End Shift" — collects the revenue earned this shift.
const EndShiftModal = ({ open, onClose, onSubmit, submitting }) => {
  const [revenue, setRevenue] = useState('');
  const [error, setError] = useState('');

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const amount = Number(revenue);
    if (revenue === '' || Number.isNaN(amount) || amount < 0) {
      setError('Please enter a valid amount (0 or more).');
      return;
    }
    setError('');
    await onSubmit(amount);
    setRevenue('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="card w-full max-w-md p-8">
        <h2 className="text-xl font-bold text-ink">End Shift</h2>
        <p className="mt-1 text-sm text-muted">
          How much revenue did you earn during this shift?
        </p>

        <form onSubmit={handleSubmit} className="mt-6">
          <label className="label" htmlFor="revenue">
            Earned amount (EUR)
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
              {submitting ? 'Saving…' : 'Confirm'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EndShiftModal;
