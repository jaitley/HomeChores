import PropTypes from 'prop-types';
import { getStatusIcon, getStatusLabel, getStatusBadgeClass } from '../../shared/utils/status';
import { 
  Calendar, DollarSign, User, ArrowRight, CheckCircle, AlertCircle, 
  Edit2, UserPlus, Trash2, UserMinus, Clock,
  MoreVertical, Check, X
} from 'lucide-react';
import { formatDate, formatCurrency } from '../../shared/utils/formatters';
import { Modal } from '../../shared/components/Modal';
import { Avatar } from '../../shared/components/Avatar';
import { useState } from 'react';

export const ChoreCard = ({ chore, userRole, currentUser, onClaim, onComplete, onEdit, onDelete, onAssign, onConfirm, onReject, onUnassign, childUsers, compact }) => {
  const [showReassignModal, setShowReassignModal] = useState(false);
  const [showActions, setShowActions] = useState(false);
  const assignedKid = childUsers?.find(c => c.id === chore.assignedTo);

  const handleDropdownToggle = (e) => {
    e.stopPropagation();
    setShowActions(!showActions);
  };

  // Render context-appropriate primary action
  const renderPrimaryAction = () => {
    if (userRole === 'child' && chore.status === 'open' && !chore.assignedTo) {
      return <button className="btn-primary-cta" onClick={() => onClaim(chore.id)}><ArrowRight /> Claim</button>;
    }
    if (userRole === 'child' && chore.assignedTo === currentUser?.uid && (chore.status === 'assigned' || chore.status === 'overdue')) {
      return <button className="btn-primary-cta" onClick={() => onComplete(chore.id)}><CheckCircle /> mark complete</button>;
    }
    if (userRole === 'child' && chore.assignedTo === currentUser?.uid && chore.status === 'pending_confirmation') {
      return <span className="chore-status-note"><AlertCircle /> Waiting for parent approval…</span>;
    }
    if (userRole === 'parent' && chore.status === 'pending_confirmation') {
      return (
        <div className="action-group">
          <button className="btn-primary-cta" onClick={() => onConfirm(chore.id, chore.earnings)}><Check /> Approve</button>
          <button className="btn-secondary-cta" onClick={() => onReject(chore.id)}><X /> Reject</button>
        </div>
      );
    }
    return null;
  };

  // Render secondary actions in a dropdown (parent view)
  const renderSecondaryActions = () => {
    if (userRole === 'child') {
      if (chore.assignedTo === currentUser?.uid) {
        return <button className="chore-action-btn" onClick={() => onUnassign && onUnassign(chore.id)}><UserMinus /> Drop</button>;
      }
      return null;
    }
    if (userRole === 'parent' && chore.status !== 'completed') {
      return (
        <div className="chore-action-dropdown" data-open={showActions}>
          <button className="chore-action-btn" onClick={handleDropdownToggle}><MoreVertical /> More</button>
          {showActions && (
            <div className="chore-dropdown-menu">
              <button className="dropdown-item" onClick={() => { onEdit(chore); setShowActions(false); }}><Edit2 /> Edit</button>
              <button className="dropdown-item" onClick={() => { setShowReassignModal(true); setShowActions(false); }}><UserPlus /> Reassign</button>
              <button className="dropdown-item danger" onClick={() => { onDelete(chore.id); setShowActions(false); }}><Trash2 /> Delete</button>
            </div>
          )}
        </div>
      );
    }
    return null;
  };

  return (
    <div className={`chore-card ${chore.status}`} data-category={chore.category || 'custom'} data-compact={compact ? "true" : undefined}>
      <div className="chore-card-inner">
        <div className="chore-card-main">
          <div className="chore-title-row">
            <h3>{chore.title}</h3>
            <span className={getStatusBadgeClass(chore.status)}>{getStatusIcon(chore.status)} {getStatusLabel(chore.status)}</span>
          </div>
          <div className="chore-meta">
            <span><Calendar className="meta-icon" /> {formatDate(chore.dueDate)}</span>
            {chore.durationMin && <span><Clock className="meta-icon" /> {chore.durationMin} min</span>}
            <span><DollarSign className="meta-icon" /> {formatCurrency(chore.earnings || 0)}</span>
            {chore.assignedTo && (
              <span className="assigned-kid-meta">
                {assignedKid ? (
                  <>
                    <Avatar src={assignedKid.photoURL || ''} name={assignedKid.displayName} size={20} />
                    {(assignedKid.displayName || '').split(' ')[0] || 'Assigned'}
                  </>
                ) : (
                  <>
                    <User className="meta-icon" /> Assigned
                  </>
                )}
              </span>
            )}
          </div>
          {chore.description && <p className="chore-description">{chore.description}</p>}
        </div>
        <div className="chore-card-actions">
          {renderPrimaryAction()}
          {renderSecondaryActions()}
        </div>
      </div>
      {showReassignModal && (
        <Modal isOpen={showReassignModal} onClose={() => setShowReassignModal(false)} title="Reassign Chore" size="sm">
          <div className="reassign-list">
            {(!childUsers || childUsers.length === 0) ? (
              <p className="admin-empty">No children available.</p>
            ) : (
              childUsers.map(child => (
                <button 
                  key={child.id} 
                  className={`reassign-option ${chore.assignedTo === child.id ? 'current' : ''}`}
                  onClick={() => { onAssign(chore.id, child.id); setShowReassignModal(false); }}
                >
                  <span>{child.displayName}</span>
                  {chore.assignedTo === child.id && <span className="current-badge">Current</span>}
                </button>
              ))
            )}
          </div>
        </Modal>
      )}
    </div>
  );
};

ChoreCard.propTypes = {
  chore: PropTypes.shape({
    id: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
    description: PropTypes.string,
    dueDate: PropTypes.oneOfType([PropTypes.object, PropTypes.number, PropTypes.string]),
    earnings: PropTypes.number,
    assignedTo: PropTypes.string,
    status: PropTypes.string,
    category: PropTypes.string,
    durationMin: PropTypes.number
  }).isRequired,
  userRole: PropTypes.oneOf(['parent', 'child']).isRequired,
  currentUser: PropTypes.shape({
    uid: PropTypes.string.isRequired
  }),
  onClaim: PropTypes.func,
  onComplete: PropTypes.func,
  onEdit: PropTypes.func,
  onDelete: PropTypes.func,
  onAssign: PropTypes.func,
  onConfirm: PropTypes.func,
  onReject: PropTypes.func,
  onUnassign: PropTypes.func,
  childUsers: PropTypes.array,
  compact: PropTypes.bool
};

ChoreCard.defaultProps = {
  currentUser: null,
  onClaim: () => {},
  onComplete: () => {},
  onEdit: () => {},
  onDelete: () => {},
  onAssign: () => {},
  onConfirm: () => {},
  onReject: () => {},
  onUnassign: () => {},
  childUsers: [],
  compact: false
};

export const ChoreList = ({ chores, userRole, currentUser, onClaim, onComplete, onEdit, onDelete, onAssign, onConfirm, onReject, onUnassign, childUsers, activeTab, error }) => {
  if (error) {
    return (
      <div className="empty-state">
        <h3>Unable to load chores</h3>
        <p>{error.message || 'Please check your connection and try again.'}</p>
      </div>
    );
  }
  if (!chores || chores.length === 0) {
    return (
      <div className="empty-state">
        <h3>No chores found</h3>
        <p>
          {activeTab === 'open-chores' ? 'All caught up! No open chores available.' : 
           activeTab === 'my-chores' ? 'No chores assigned to you yet.' : 
           activeTab === 'pending-approval' ? 'No chores waiting for approval.' : 
           'No chores in this view.'}
        </p>
      </div>
    );
  }
  
  return (
    <div className="chore-list">
      {chores.map(chore => (
        <ChoreCard 
          key={chore.id} 
          chore={chore} 
          userRole={userRole} 
          currentUser={currentUser}
          onClaim={onClaim}
          onComplete={onComplete}
          onEdit={onEdit}
          onDelete={onDelete}
          onAssign={onAssign}
          onConfirm={onConfirm}
          onReject={onReject}
          onUnassign={onUnassign}
          childUsers={childUsers}
          compact
        />
      ))}
    </div>
  );
};

ChoreList.propTypes = {
  chores: PropTypes.arrayOf(PropTypes.shape({
    id: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
    description: PropTypes.string,
    dueDate: PropTypes.oneOfType([PropTypes.object, PropTypes.number, PropTypes.string]),
    earnings: PropTypes.number,
    assignedTo: PropTypes.string,
    status: PropTypes.string,
    category: PropTypes.string,
    durationMin: PropTypes.number
  })).isRequired,
  userRole: PropTypes.oneOf(['parent', 'child']).isRequired,
  currentUser: PropTypes.shape({
    uid: PropTypes.string.isRequired
  }),
  onClaim: PropTypes.func,
  onComplete: PropTypes.func,
  onEdit: PropTypes.func,
  onDelete: PropTypes.func,
  onAssign: PropTypes.func,
  onConfirm: PropTypes.func,
  onReject: PropTypes.func,
  onUnassign: PropTypes.func,
  childUsers: PropTypes.array,
  activeTab: PropTypes.string,
  error: PropTypes.string
};

ChoreList.defaultProps = {
  currentUser: null,
  onClaim: () => {},
  onComplete: () => {},
  onEdit: () => {},
  onDelete: () => {},
  onAssign: () => {},
  onConfirm: () => {},
  onReject: () => {},
  onUnassign: () => {},
  childUsers: [],
  activeTab: 'my-chores'
};
