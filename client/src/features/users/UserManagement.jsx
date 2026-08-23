import PropTypes from 'prop-types';
import React, { useMemo, useState } from 'react';
import { Crown, UserMinus, Settings, CheckCircle, XCircle, DollarSign, Eye } from 'lucide-react';
import { Avatar } from '../../shared/components/Avatar';
import { Modal } from '../../shared/components/Modal';
import { formatCurrency } from '../../shared/utils/formatters';
import { formatDateTime } from '../../shared/utils/formatters';

const formatLastLogin = (lastLogin) => {
  if (!lastLogin) return 'Never';
  const date = lastLogin.toDate ? lastLogin.toDate() : new Date(lastLogin);
  const now = new Date();
  const diff = now - date;
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  return date.toLocaleDateString();
};

export const AdminPanel = ({ users, chores, onPromote, onDemote, onApplyPenalty }) => {
  const [selectedKid, setSelectedKid] = useState(null);
  const [penaltyValues, setPenaltyValues] = useState({});
  const sortedUsers = useMemo(() => {
    return [...users].sort((a, b) => {
      const aLast = a.lastLogin?.toDate ? a.lastLogin.toDate() : new Date(a.lastLogin || 0);
      const bLast = b.lastLogin?.toDate ? b.lastLogin.toDate() : new Date(b.lastLogin || 0);
      if (!a.lastLogin && !b.lastLogin) return 0;
      if (!a.lastLogin) return 1;
      if (!b.lastLogin) return -1;
      return bLast - aLast;
    });
  }, [users]);

  return (
  <div className="form-container">
    <h2><Settings className="section-icon" /> Admin Panel</h2>
    <div className="admin-section family-members">
      <h3>Family Members</h3>
      <div className="admin-table">
        {sortedUsers.map(u => (
          <div key={u.id} className="admin-row">
            <div className="user-info">
              <Avatar src={u.photoURL} name={u.displayName} size={40} />
              <div><strong>{u.displayName}</strong> <span className="user-email">{u.email}</span></div>
            </div>
            <span className={`role-badge ${u.role}`}>{u.role === 'parent' ? '👑 Parent' : '👶 Child'}</span>
            {u.role === 'child' && <span className="user-balance">{formatCurrency(u.balance || 0)}</span>}
            {u.role === 'parent' && <span className="user-balance">—</span>}
            <span className="user-balance last-login">{formatLastLogin(u.lastLogin)}</span>
            <div className="admin-actions">
              {u.role === 'child' && <button className="btn-icon" onClick={() => onPromote(u.id)}><Crown /> Promote</button>}
              {u.role === 'parent' && users.filter(x => x.role === 'parent').length > 1 && <button className="btn-icon" onClick={() => onDemote(u.id)}><UserMinus /> Demote</button>}
              <button className="btn-icon" onClick={() => setSelectedKid(u)}><Eye /> View</button>
            </div>
          </div>
        ))}
      </div>
    </div>
    {selectedKid && (
      <Modal isOpen={!!selectedKid} onClose={() => setSelectedKid(null)} title={`${selectedKid.displayName} Details`} size="lg">
        <div className="kid-details">
          <div className="kid-details-header">
            <Avatar src={selectedKid.photoURL || ''} name={selectedKid.displayName} size={48} />
            <div>
              <strong>{selectedKid.displayName}</strong>
              <span className="kid-details-email">{selectedKid.email}</span>
            </div>
          </div>
          <div className="kid-details-grid">
            {selectedKid.role === 'child' && (
              <div className="detail-item"><span className="detail-label">Balance</span><span className="detail-value">{formatCurrency(selectedKid.balance || 0)}</span></div>
            )}
            <div className="detail-item"><span className="detail-label">Role</span><span className="detail-value">{selectedKid.role === 'parent' ? 'Parent' : 'Child'}</span></div>
            <div className="detail-item"><span className="detail-label">Last Login</span><span className="detail-value">{formatLastLogin(selectedKid.lastLogin)}</span></div>
          </div>
          <div className="kid-chores">
            <h4>Assigned Chores</h4>
            {chores && chores.filter(c => c.assignedTo === selectedKid.id && c.status !== 'completed').length === 0 ? (
              <p className="admin-empty">No active chores assigned.</p>
            ) : (
              chores.filter(c => c.assignedTo === selectedKid.id && c.status !== 'completed').map(chore => (
                <div key={chore.id} className="penalty-row">
                  <span className="penalty-chore-title">{chore.title}</span>
                   <label htmlFor={`penalty-${chore.id}`} className="sr-only">Penalty amount</label>
                   <input id={`penalty-${chore.id}`} type="number" min="0" step="0.01" placeholder="Penalty $" className="penalty-input" value={penaltyValues[chore.id] || ''} onChange={e => setPenaltyValues(prev => ({...prev, [chore.id]: e.target.value}))} />
                   <button className="btn-penalty-apply" onClick={() => {
                     const amount = parseFloat(penaltyValues[chore.id]);
                     if (isNaN(amount) || amount <= 0) {
                       alert('Please enter a valid penalty amount');
                       return;
                     }
                     onApplyPenalty(chore.id, amount);
                     setPenaltyValues(prev => ({...prev, [chore.id]: ''}));
                   }}>Apply</button>
                </div>
              ))
            )}
          </div>
        </div>
      </Modal>
    )}
  </div>
  );
};

AdminPanel.propTypes = {
  users: PropTypes.arrayOf(PropTypes.shape({
    id: PropTypes.string.isRequired,
    displayName: PropTypes.string.isRequired,
    email: PropTypes.string,
    role: PropTypes.oneOf(['parent', 'child']).isRequired,
    balance: PropTypes.number,
    lastLogin: PropTypes.any
  })).isRequired,
  chores: PropTypes.arrayOf(PropTypes.object),
  onPromote: PropTypes.func.isRequired,
  onDemote: PropTypes.func.isRequired,
  onApplyPenalty: PropTypes.func
};

export const RedemptionRequestsPage = ({ requests, allUsers, onProcess }) => {
  const [filter, setFilter] = React.useState('all');
  const filtered = filter === 'all' ? requests : requests.filter(r => r.status === filter);

  return (
    <div className="form-container">
      <h2><DollarSign className="section-icon" /> Redemption Requests</h2>
      <div className="tab-controls" style={{ marginBottom: 'var(--space-4)' }}>
        <select value={filter} onChange={e => setFilter(e.target.value)} className="filter-select">
          <option value="all">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>
      {filtered.length === 0 ? (
        <p className="admin-empty">No redemption requests found.</p>
      ) : (
        <div className="admin-table">
          {filtered.map(req => (
            <div key={req.id} className="admin-row">
              <div className="user-info">
                <Avatar src={allUsers?.find(u => u.id === req.userId)?.photoURL || ''} name={req.userName || 'Unknown'} size={40} />
                <div>
                  <strong>{req.userName || 'Unknown'}</strong>
                  <span className="user-email">{formatCurrency(req.amount || 0)}</span>
                </div>
              </div>
              <span className={`redemption-status-badge ${req.status}`}>{req.status}</span>
              <span className="user-balance">{formatDateTime(req.createdAt)}</span>
              {req.status === 'pending' && (
                <div className="admin-actions">
                  <button className="btn-icon approve" onClick={() => onProcess(req.id, true)}><CheckCircle /> Approve</button>
                  <button className="btn-icon reject" onClick={() => onProcess(req.id, false)}><XCircle /> Reject</button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

RedemptionRequestsPage.propTypes = {
  requests: PropTypes.arrayOf(PropTypes.shape({
    id: PropTypes.string.isRequired,
    userName: PropTypes.string,
    amount: PropTypes.number.isRequired,
    status: PropTypes.string.isRequired,
    createdAt: PropTypes.any
  })).isRequired,
  allUsers: PropTypes.array,
  onProcess: PropTypes.func.isRequired
};
