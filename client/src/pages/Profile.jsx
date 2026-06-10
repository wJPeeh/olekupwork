import { useState } from 'react';
import Layout from '../components/Layout.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import api from '../api/client.js';

// A small inline alert used by both forms.
const Alert = ({ kind, children }) => {
  if (!children) return null;
  const styles =
    kind === 'error'
      ? 'bg-red-50 text-red-700 border-red-200'
      : 'bg-green-50 text-green-700 border-green-200';
  return (
    <p className={`rounded-xl border px-4 py-3 text-sm ${styles}`}>{children}</p>
  );
};

const Profile = () => {
  const { user, updateUser } = useAuth();

  // --- Profile details (name / email) ---
  const [details, setDetails] = useState({
    name: user?.name || '',
    email: user?.email || '',
    currentPassword: '',
  });
  const [detailsMsg, setDetailsMsg] = useState({ error: '', success: '' });
  const [savingDetails, setSavingDetails] = useState(false);

  const updateDetails = (key) => (e) =>
    setDetails((d) => ({ ...d, [key]: e.target.value }));

  const submitDetails = async (e) => {
    e.preventDefault();
    setDetailsMsg({ error: '', success: '' });
    setSavingDetails(true);
    try {
      const { data } = await api.patch('/auth/me', {
        name: details.name,
        email: details.email,
        currentPassword: details.currentPassword,
      });
      updateUser(data.user);
      setDetails((d) => ({ ...d, currentPassword: '' }));
      setDetailsMsg({ error: '', success: 'Profile updated successfully.' });
    } catch (err) {
      const apiErr = err.response?.data;
      setDetailsMsg({
        error: apiErr?.errors?.[0]?.message || apiErr?.message || 'Could not update profile.',
        success: '',
      });
    } finally {
      setSavingDetails(false);
    }
  };

  // --- Change password ---
  const [pwd, setPwd] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [pwdMsg, setPwdMsg] = useState({ error: '', success: '' });
  const [savingPwd, setSavingPwd] = useState(false);

  const updatePwd = (key) => (e) => setPwd((p) => ({ ...p, [key]: e.target.value }));

  const submitPassword = async (e) => {
    e.preventDefault();
    setPwdMsg({ error: '', success: '' });

    if (pwd.newPassword.length < 8) {
      setPwdMsg({ error: 'New password must be at least 8 characters.', success: '' });
      return;
    }
    if (pwd.newPassword !== pwd.confirm) {
      setPwdMsg({ error: 'New password and confirmation do not match.', success: '' });
      return;
    }

    setSavingPwd(true);
    try {
      await api.patch('/auth/password', {
        currentPassword: pwd.currentPassword,
        newPassword: pwd.newPassword,
      });
      setPwd({ currentPassword: '', newPassword: '', confirm: '' });
      setPwdMsg({ error: '', success: 'Password changed successfully.' });
    } catch (err) {
      const apiErr = err.response?.data;
      setPwdMsg({
        error: apiErr?.errors?.[0]?.message || apiErr?.message || 'Could not change password.',
        success: '',
      });
    } finally {
      setSavingPwd(false);
    }
  };

  return (
    <Layout title="Account" subtitle="Manage your profile and password">
      <div className="grid max-w-4xl gap-8 md:grid-cols-2">
        {/* Profile details */}
        <div className="card p-8">
          <h2 className="text-lg font-bold text-ink">Profile details</h2>
          <p className="mt-1 text-sm text-muted">Update your name and email address.</p>

          <form onSubmit={submitDetails} className="mt-6 space-y-4">
            <div>
              <label className="label">Name</label>
              <input
                className="input mt-2"
                value={details.name}
                onChange={updateDetails('name')}
                required
              />
            </div>
            <div>
              <label className="label">Email</label>
              <input
                type="email"
                className="input mt-2"
                value={details.email}
                onChange={updateDetails('email')}
                required
              />
            </div>
            <div>
              <label className="label">Current password</label>
              <input
                type="password"
                className="input mt-2"
                value={details.currentPassword}
                onChange={updateDetails('currentPassword')}
                placeholder="Confirm with your password"
                autoComplete="current-password"
                required
              />
            </div>

            <Alert kind="error">{detailsMsg.error}</Alert>
            <Alert kind="success">{detailsMsg.success}</Alert>

            <button type="submit" disabled={savingDetails} className="btn-gold w-full">
              {savingDetails ? 'Saving…' : 'Save changes'}
            </button>
          </form>
        </div>

        {/* Change password */}
        <div className="card p-8">
          <h2 className="text-lg font-bold text-ink">Change password</h2>
          <p className="mt-1 text-sm text-muted">Use at least 8 characters.</p>

          <form onSubmit={submitPassword} className="mt-6 space-y-4">
            <div>
              <label className="label">Current password</label>
              <input
                type="password"
                className="input mt-2"
                value={pwd.currentPassword}
                onChange={updatePwd('currentPassword')}
                autoComplete="current-password"
                required
              />
            </div>
            <div>
              <label className="label">New password</label>
              <input
                type="password"
                className="input mt-2"
                value={pwd.newPassword}
                onChange={updatePwd('newPassword')}
                autoComplete="new-password"
                required
              />
            </div>
            <div>
              <label className="label">Confirm new password</label>
              <input
                type="password"
                className="input mt-2"
                value={pwd.confirm}
                onChange={updatePwd('confirm')}
                autoComplete="new-password"
                required
              />
            </div>

            <Alert kind="error">{pwdMsg.error}</Alert>
            <Alert kind="success">{pwdMsg.success}</Alert>

            <button type="submit" disabled={savingPwd} className="btn-gold w-full">
              {savingPwd ? 'Saving…' : 'Change password'}
            </button>
          </form>
        </div>
      </div>
    </Layout>
  );
};

export default Profile;
