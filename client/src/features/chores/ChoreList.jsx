import PropTypes from 'prop-types';
import { getStatusIcon, getStatusLabel, getStatusBadgeClass } from '../../shared/utils/status';
import { 
  Calendar, DollarSign, User, ArrowRight, CheckCircle, AlertCircle, 
  Edit2, UserPlus, Trash2, XCircle, UserMinus, Clock
} from 'lucide-react';
import { formatDate, formatCurrency } from '../../shared/utils/formatters';
import { Modal } from '../../shared/components/Modal';
import { Avatar } from '../../shared/components/Avatar';
import { useState } from 'react';

export const ChoreCard = ({ chore, userRole, currentUser, onClaim, onComplete, onEdit, onDelete, onAssign, onConfirm, onReject, onUnassign, childUsers, compact }) => {
  const [showReassignModal, setShowReassignModal] = useState(false);
  const assignedKid = childUsers?.find(c => c.id === chore.assignedTo);

  return (
    <div className={`chore-card ${chore.status}`} data-category={chore.category || 'custom'} data-compact={compact ? "true" : undefined}>
      <div className="chore-header">
        <div className="chore-title-row">
          <h3>{chore.title}</h3>
          <span className={getStatusBadgeClass(chore.status)}>{getStatusIcon(chore.status)} {getStatusLabel(chore.status)}</span>
        </div>
        <div className="chore-meta">
          <span><Calendar className="meta-icon" /> Due: {formatDate(chore.dueDate)}</span>
          {chore.durationMin && <span><Clock className="meta-icon" /> {chore.durationMin} min</span>}
          <span><DollarSign className="meta-icon" /> {formatCurrency(chore.earnings || 0)}</span>
           {chore.assignedTo && (
              <span className="assigned-kid-meta">
                {assignedKid ? (
                  <>
                    <Avatar src={assignedKid.photoURL || ''} name={assignedKid.displayName} size={24} />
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
      </div>
      {chore.description && <p className="chore-description">{chore.description}</p>}
      <div className="chore-actions">
        {userRole === 'child' && chore.status === 'open' && !chore.assignedTo && (
          <button className="btn-claim" onClick={() => onClaim(chore.id)}><ArrowRight /> Claim</button>
        )}
        {userRole === 'child' && chore.assignedTo === currentUser?.uid && chore.status === 'assigned' && (
          <>
            <button className="btn-complete" onClick={() => onComplete(chore.id)}><CheckCircle /> Submit for Approval</button>
            <button className="btn-unassign" onClick={() => onUnassign && onUnassign(chore.id)}><UserMinus /> Drop</button>
          </>
        )}
        {userRole === 'child' && chore.assignedTo === currentUser?.uid && chore.status === 'pending_confirmation' && (
          <span className="pending-badge"><AlertCircle /> Waiting for parent approval...</span>
        )}
        {userRole === 'parent' && (
          <>
            {chore.status === 'pending_confirmation' && (
              <>
                <button className="btn-approve" onClick={() => onConfirm(chore.id, chore.earnings)}><CheckCircle /> Approve</button>
                <button className="btn-reject" onClick={() => onReject(chore.id)}><XCircle /> Reject</button>
              </>
            )}
            {chore.status !== 'completed' && (
              <>
                <button className="btn-edit" onClick={() => onEdit(chore)}><Edit2 /> Edit</button>
                <button className="btn-assign" onClick={() => setShowReassignModal(true)}><UserPlus /> Reassign</button>
                <button className="btn-delete" onClick={() => onDelete(chore.id)}><Trash2 /> Delete</button>
              </>
            )}
          </>
        )}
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
