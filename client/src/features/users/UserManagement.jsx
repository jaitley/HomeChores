import PropTypes from 'prop-types';
import { Users, Eye, Key, Crown, UserMinus, Settings } from 'lucide-react';
import { EmptyState } from '../../shared/components/EmptyState';
import { formatCurrency } from '../../shared/utils/formatters';

export const KidsManagement = ({ kids, onResetPassword, onPromote, onDemote, onViewDetails }) => (
  <div className="form-container">
    <h2><Users className="section-icon" /> Kids Management</h2>
    {kids.length === 0 ? (
      <EmptyState icon={Users} title="No kids yet" message="Kids will appear here after they sign in with Google." />
    ) : (
      <div className="kids-table">
        {kids.map(kid => (
          <div key={kid.id} className="kid-row">
            <div className="kid-info">
              <div className="kid-avatar">{kid.displayName?.[0]?.toUpperCase()}</div>
              <div><strong>{kid.displayName}</strong> <span className="kid-email">{kid.email}</span></div>
            </div>
            <div className="kid-balance">{formatCurrency(kid.balance || 0)}</div>
            <div className="kid-actions">
              <button className="btn-icon" onClick={() => onViewDetails(kid)} title="View Details"><Eye /></button>
              <button className="btn-icon" onClick={() => onResetPassword(kid.id)} title="Reset Password"><Key /></button>
            </div>
          </div>
        ))}
      </div>
    )}
  </div>
);

KidsManagement.propTypes = {
  kids: PropTypes.arrayOf(PropTypes.shape({
    id: PropTypes.string.isRequired,
    displayName: PropTypes.string.isRequired,
    email: PropTypes.string,
    balance: PropTypes.number
  })).isRequired,
  onResetPassword: PropTypes.func.isRequired,
  onPromote: PropTypes.func.isRequired,
  onDemote: PropTypes.func.isRequired,
  onViewDetails: PropTypes.func.isRequired
};

export const AdminPanel = ({ users, onResetPassword, onPromote, onDemote }) => (
  <div className="form-container">
    <h2><Settings className="section-icon" /> Admin Panel</h2>
    <div className="admin-section">
      <h3>Family Members</h3>
      <div className="admin-table">
        {users.map(u => (
          <div key={u.id} className="admin-row">
            <div className="user-info">
              <div className="user-avatar">{u.displayName?.[0]?.toUpperCase()}</div>
              <div><strong>{u.displayName}</strong> <span className="user-email">{u.email}</span></div>
            </div>
            <span className={`role-badge ${u.role}`}>{u.role === 'parent' ? '👑 Parent' : '👶 Child'}</span>
            <span className="user-balance">{formatCurrency(u.balance || 0)}</span>
            <div className="admin-actions">
              {u.role === 'child' && <button className="btn-icon" onClick={() => onPromote(u.id)} title="Promote to Parent"><Crown /></button>}
              {u.role === 'parent' && users.filter(x => x.role === 'parent').length > 1 && <button className="btn-icon" onClick={() => onDemote(u.id)} title="Demote to Child"><UserMinus /></button>}
              <button className="btn-icon" onClick={() => onResetPassword(u.id)} title="Reset Password"><Key /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

AdminPanel.propTypes = {
  users: PropTypes.arrayOf(PropTypes.shape({
    id: PropTypes.string.isRequired,
    displayName: PropTypes.string.isRequired,
    email: PropTypes.string,
    role: PropTypes.oneOf(['parent', 'child']).isRequired,
    balance: PropTypes.number
  })).isRequired,
  onResetPassword: PropTypes.func.isRequired,
  onPromote: PropTypes.func.isRequired,
  onDemote: PropTypes.func.isRequired
};