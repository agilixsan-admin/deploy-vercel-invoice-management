import { useState } from 'react';
import { Plus, Pencil, Trash2, ChevronLeft, ChevronRight, X, Mail, Send } from 'lucide-react';
import { useUsers } from '../../hooks/useUsers';
import { getStatusBadgeClass } from '../../lib/formatters';
import SuccessModal from '../../components/Modal/SuccessModal';
import { getEmailError, isValidEmail } from '../../lib/validators';
import '../style.css';

const getErrorMessage = (err, fallback) => {
  const msg = err?.response?.data?.message;
  if (Array.isArray(msg) && msg.length > 0) return msg.join(', ');
  if (typeof msg === 'string' && msg) return msg;
  return fallback;
};

// A user is "pending" while they haven't set a password from the invitation email yet
const isPendingInvitation = (user) => user.isActive && !user.passwordSetAt;

// Add User Modal
function AddUserModal({ onClose, onSubmit }) {
  const [form, setForm] = useState({
    name: '',
    email: '',
    role: '',
    status: 'Active',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [emailTouched, setEmailTouched] = useState(false);
  const emailError = emailTouched ? getEmailError(form.email) : '';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setEmailTouched(true);
    if (!form.name || !isValidEmail(form.email)) return;
    setIsSubmitting(true);
    setError(null);
    try {
      await onSubmit(form);
    } catch (err) {
      setError(getErrorMessage(err, 'Failed to create user. Please try again.'));
      setIsSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && !isSubmitting && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2 className="modal-title">Add New User</h2>
          {!isSubmitting && (
            <button className="modal-close" onClick={onClose} type="button">
              <X size={18} />
            </button>
          )}
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">
              Full Name <span className="required">*</span>
            </label>
            <input
              type="text"
              className="form-control"
              placeholder="e.g. Ahmad Fauzi"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">
              Email Address <span className="required">*</span>
            </label>
            <input
              type="email"
              className="form-control"
              placeholder="user@example.com"
              autoComplete="off"
              value={form.email}
              onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
              onBlur={() => setEmailTouched(true)}
              aria-invalid={Boolean(emailError)}
              required
            />
            {emailError && <div className="field-error" role="alert">{emailError}</div>}
            <div className="email-spam-note">
              <Mail size={12} />
              <span>Link untuk mengatur password akan dikirim ke email user. Ingatkan untuk cek folder <strong>Spam / Junk</strong>.</span>
            </div>
          </div>
          <div className="select-row">
            <div className="form-group">
              <label className="form-label">Role</label>
              <select
                className="form-control form-select"
                value={form.role}
                onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}
                required
              >
                <option value="" disabled>Select Role</option>
                <option value="Super Admin">Super Admin</option>
                <option value="Tenant Admin">Tenant Admin</option>
                <option value="Cashier">Cashier</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Status</label>
              <select
                className="form-control form-select"
                value={form.status}
                onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
                disabled
                style={{ appearance: 'none', WebkitAppearance: 'none', MozAppearance: 'none', backgroundImage: 'none' }}
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>
          {error && <div className="modal-error-alert">{error}</div>}
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting || Boolean(emailError)}>
              {isSubmitting ? 'Creating...' : 'Create User'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

// Edit User Modal
function EditUserModal({ user, onClose, onSubmit }) {
  const [form, setForm] = useState({
    name: user.fullName || user.name || '',
    email: user.email || '',
    role: user.role === 'SUPER_ADMIN' ? 'Super Admin' : 
          user.role === 'TENANT_ADMIN' ? 'Tenant Admin' : 
          user.role === 'CASHIER' ? 'Cashier' : user.role || '',
    status: user.isActive ? 'Active' : 'Inactive',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      await onSubmit(user.id, form);
    } catch (err) {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && !isSubmitting && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2 className="modal-title">Edit User</h2>
          {!isSubmitting && (
            <button className="modal-close" onClick={onClose} type="button">
              <X size={18} />
            </button>
          )}
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Full Name</label>
            <input
              type="text"
              className="form-control"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Email Address (Read Only)</label>
            <input
              type="email"
              className="form-control"
              value={form.email}
              disabled
              title="Email address cannot be changed"
            />
          </div>
          <div className="select-row">
            <div className="form-group">
              <label className="form-label">Role</label>
              <select
                className="form-control form-select"
                value={form.role}
                onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))}
              >
                <option value="Super Admin">Super Admin</option>
                <option value="Tenant Admin">Tenant Admin</option>
                <option value="Cashier">Cashier</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Status (Read Only)</label>
              <select
                className="form-control form-select"
                value={form.status}
                disabled
                title="Status must be changed via Lock/Unlock actions"
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>
          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={isSubmitting}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
              {isSubmitting ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function UserManagement() {
  const {
    users,
    totalCount,
    loading,
    searchTerm,
    filterRole,
    filterStatus,
    currentPage,
    totalPages,
    itemsPerPage,
    showAddModal,
    successModalData,
    setSuccessModalData,
    editingUser,
    deletingUserId,
    setSearchTerm,
    setFilterRole,
    setFilterStatus,
    setCurrentPage,
    setShowAddModal,
    setEditingUser,
    setDeletingUserId,
    handleAddUser,
    handleEditUser,
    handleDeleteUser,
    handleResendInvitation,
  } = useUsers();

  const [isDeleting, setIsDeleting] = useState(false);
  const [resendingUserId, setResendingUserId] = useState(null);
  const [resendFeedback, setResendFeedback] = useState(null);

  const onResendInvitation = async (user) => {
    if (resendingUserId) return;
    setResendingUserId(user.id);
    try {
      await handleResendInvitation(user.id);
      setResendFeedback({ type: 'success', user });
    } catch (err) {
      setResendFeedback({
        type: 'error',
        user,
        message: getErrorMessage(err, 'Gagal mengirim ulang undangan. Silakan coba lagi.'),
      });
    } finally {
      setResendingUserId(null);
    }
  };

  const onDeleteConfirm = async () => {
    setIsDeleting(true);
    try {
      await handleDeleteUser(deletingUserId);
    } catch (err) {
      // error handled
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="user-management">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title">User Management</h1>
          <p className="page-subtitle">Manage accounts, system roles, and access rights.</p>
        </div>
        <div className="page-actions">
          <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
            <Plus size={14} />
            Add User
          </button>
        </div>
      </div>

      {/* Main Table Card */}
      <div className="card table-card">

        {/* Table */}
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>FULL NAME</th>
                <th>EMAIL</th>
                <th>ROLE</th>
                <th>STATUS</th>
                <th>LAST LOGIN</th>
                <th className="text-right">ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={`skeleton-${i}`}>
                    <td colSpan={6} style={{ padding: '8px 16px' }}>
                      <div className="skeleton skeleton-table-row"></div>
                    </td>
                  </tr>
                ))
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={6} className="table-empty">
                    No users found matching your criteria.
                  </td>
                </tr>
              ) : (
                users.map((user) => (
                  <tr key={user.id}>
                    <td>
                      <span className="user-name">{user.fullName}</span>
                    </td>
                    <td>
                      <span className="user-email">{user.email}</span>
                    </td>
                    <td>
                      <span className="role-badge">{user.role}</span>
                    </td>
                    <td>
                      {isPendingInvitation(user) ? (
                        <span
                          className="badge badge-amber"
                          title="Menunggu user mengatur password dari email undangan"
                        >
                          <span className="badge-dot" />
                          Pending
                        </span>
                      ) : (
                        <span className={`badge ${getStatusBadgeClass(user.isActive ? 'Active' : 'Inactive')}`}>
                          <span className="badge-dot" />
                          {user.isActive ? 'Active' : 'Inactive'}
                        </span>
                      )}
                    </td>
                    <td>
                      <span className="last-login-text">{user.lastLoginAt ? new Date(user.lastLoginAt).toLocaleString() : 'Never'}</span>
                    </td>
                    <td>
                      <div className="action-buttons text-right">
                        {isPendingInvitation(user) && (
                          <button
                            className="action-btn"
                            title="Kirim ulang undangan"
                            aria-label="Kirim ulang undangan"
                            onClick={() => onResendInvitation(user)}
                            disabled={resendingUserId === user.id}
                            style={resendingUserId === user.id ? { opacity: 0.5, cursor: 'wait' } : undefined}
                          >
                            <Send size={14} />
                          </button>
                        )}
                        <button
                          className="action-btn"
                          title="Edit User"
                          onClick={() => setEditingUser(user)}
                        >
                          <Pencil size={14} />
                        </button>
                        <button
                          className="action-btn action-btn-danger"
                          title="Delete User"
                          onClick={() => setDeletingUserId(user.id)}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="table-footer">
          <div className="pagination-info">
            Showing {users.length > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0} to{' '}
            {Math.min(currentPage * itemsPerPage, totalCount)} of {totalCount} users
          </div>
          <div className="pagination">
            <button
              className="pagination-btn"
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            >
              <ChevronLeft size={16} />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
              <button
                key={page}
                className={`pagination-btn ${page === currentPage ? 'active' : ''}`}
                onClick={() => setCurrentPage(page)}
              >
                {page}
              </button>
            ))}
            <button
              className="pagination-btn"
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Add Modal */}
      {showAddModal && (
        <AddUserModal onClose={() => setShowAddModal(false)} onSubmit={handleAddUser} />
      )}

      {/* Edit Modal */}
      {editingUser && (
        <EditUserModal
          user={editingUser}
          onClose={() => setEditingUser(null)}
          onSubmit={handleEditUser}
        />
      )}

      {/* Delete Confirmation Modal */}
      {deletingUserId && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && !isDeleting && setDeletingUserId(null)}>
          <div className="modal modal-sm">
            <div className="modal-header">
              <h2 className="modal-title">Confirm Delete</h2>
              {!isDeleting && (
                <button className="modal-close" onClick={() => setDeletingUserId(null)}>
                  <X size={18} />
                </button>
              )}
            </div>
            <div className="modal-body" style={{ padding: '24px 0', textAlign: 'center' }}>
              <p>Are you sure you want to delete this user?</p>
              <p style={{ fontSize: '13px', color: '#64748b', marginTop: '8px' }}>This action cannot be undone.</p>
            </div>
            <div className="modal-footer" style={{ borderTop: 'none', paddingTop: 0 }}>
              <button className="btn btn-secondary" onClick={() => setDeletingUserId(null)} disabled={isDeleting}>
                Cancel
              </button>
              <button className="btn btn-danger" onClick={onDeleteConfirm} disabled={isDeleting}>
                {isDeleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Success Modal */}
      <SuccessModal
        isOpen={!!successModalData}
        onClose={() => setSuccessModalData(null)}
        title="User Created Successfully"
        message={
          <>
            User <strong>{successModalData?.fullName || successModalData?.name}</strong> has been created.
            A link to set their password has been sent to <strong>{successModalData?.email}</strong>.
          </>
        }
        primaryButtonText="Close"
        onPrimaryClick={() => setSuccessModalData(null)}
        secondaryButtonText={null}
      />

      {/* Resend Invitation Feedback */}
      <SuccessModal
        isOpen={resendFeedback?.type === 'success'}
        onClose={() => setResendFeedback(null)}
        title="Undangan Terkirim"
        message={
          <>
            Link untuk mengatur password telah dikirim ulang ke <strong>{resendFeedback?.user?.email}</strong>.
            Ingatkan user untuk cek folder Spam / Junk.
          </>
        }
        primaryButtonText="Close"
        onPrimaryClick={() => setResendFeedback(null)}
        secondaryButtonText={null}
      />
      {resendFeedback?.type === 'error' && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setResendFeedback(null)}>
          <div className="modal modal-sm">
            <div className="modal-header">
              <h2 className="modal-title">Gagal Mengirim Undangan</h2>
              <button className="modal-close" onClick={() => setResendFeedback(null)} type="button">
                <X size={18} />
              </button>
            </div>
            <div className="modal-body" style={{ padding: '16px 0' }}>
              <div className="modal-error-alert">{resendFeedback.message}</div>
            </div>
            <div className="modal-footer" style={{ borderTop: 'none', paddingTop: 0 }}>
              <button className="btn btn-secondary" onClick={() => setResendFeedback(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default UserManagement;
