import { useState } from 'react';
import api from '../api/client.js';
import { TrashIcon } from './icons.jsx';

// Confirmation modal for soft-deleting (deactivating) an employee.
const ConfirmDeleteModal = ({ open, employee, onClose, onDeleted }) => {
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!open || !employee) return null;

  const handleDelete = async () => {
    setError('');
    setSubmitting(true);
    try {
      await api.delete(`/admin/employees/${employee.id}`);
      onDeleted(employee.id);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not remove employee.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="card w-full max-w-md p-8">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-100 text-red-600">
          <TrashIcon />
        </div>
        <h2 className="mt-4 text-xl font-bold text-ink">Remove {employee.name}?</h2>
        <p className="mt-2 text-sm text-muted">
          They'll be marked <span className="font-semibold text-ink">inactive</span> and
          hidden from the main team view (still visible under{' '}
          <span className="font-semibold text-ink">“All Members”</span>), and can no
          longer sign in.
        </p>

        {/* Reassure that this is non-destructive for records */}
        <div className="mt-4 flex items-start gap-2 rounded-xl bg-cream px-4 py-3 text-sm text-ink">
          <span className="mt-0.5 text-gold">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                 strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 12l2 2 4-4" />
              <circle cx="12" cy="12" r="9" />
            </svg>
          </span>
          <span>
            Their <span className="font-semibold">shift history is preserved</span> — nothing
            is deleted from the database, and you can review it anytime from their profile.
          </span>
        </div>

        {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

        <div className="mt-6 flex gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="btn flex-1 border border-black/10 bg-white text-ink hover:bg-black/5"
          >
            Cancel
          </button>
          <button type="button" onClick={handleDelete} disabled={submitting} className="btn-danger flex-1">
            {submitting ? 'Removing…' : 'Remove'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDeleteModal;
