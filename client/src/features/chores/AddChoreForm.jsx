import PropTypes from 'prop-types';
import { PlusCircle } from 'lucide-react';

export const AddChoreForm = ({ newChore, setNewChore, onSubmit, onCancel, editingChore, children }) => (
  <div className="form-container">
    <h2><PlusCircle className="section-icon" /> {editingChore ? 'Edit Chore' : 'Add New Chore'}</h2>
    <form onSubmit={onSubmit} className="chore-form">
      <div className="form-group">
        <label>Title *</label>
        <input 
          type="text" 
          name="title" 
          value={newChore.title} 
          onChange={e => setNewChore({...newChore, title: e.target.value})} 
          required 
        />
      </div>
      <div className="form-group">
        <label>Description</label>
        <textarea 
          name="description" 
          value={newChore.description} 
          onChange={e => setNewChore({...newChore, description: e.target.value})} 
          rows="3" 
        />
      </div>
      <div className="form-row">
        <div className="form-group">
          <label>Due Date *</label>
          <input 
            type="date" 
            name="dueDate" 
            value={newChore.dueDate} 
            onChange={e => setNewChore({...newChore, dueDate: e.target.value})} 
            required 
            min={new Date().toISOString().split('T')[0]} 
          />
        </div>
        <div className="form-group">
          <label>Reward ($) *</label>
          <input 
            type="number" 
            step="0.01" 
            min="0" 
            name="earnings" 
            value={newChore.earnings} 
            onChange={e => setNewChore({...newChore, earnings: e.target.value})} 
            required 
          />
        </div>
      </div>
      <div className="form-group">
        <label>Assign to (optional)</label>
        <select 
          name="assignee" 
          value={newChore.assignee} 
          onChange={e => setNewChore({...newChore, assignee: e.target.value})}
        >
          <option value="">Leave open for anyone to claim</option>
          {children.map(child => <option key={child.id} value={child.id}>{child.displayName}</option>)}
        </select>
      </div>
      <div className="form-actions">
        <button type="button" className="btn-secondary" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn-primary">{editingChore ? 'Update Chore' : 'Add Chore'}</button>
      </div>
    </form>
  </div>
);

AddChoreForm.propTypes = {
  newChore: PropTypes.shape({
    title: PropTypes.string.isRequired,
    description: PropTypes.string,
    dueDate: PropTypes.string.isRequired,
    earnings: PropTypes.string.isRequired,
    assignee: PropTypes.string
  }).isRequired,
  setNewChore: PropTypes.func.isRequired,
  onSubmit: PropTypes.func.isRequired,
  onCancel: PropTypes.func.isRequired,
  editingChore: PropTypes.shape({
    id: PropTypes.string.isRequired
  }),
  children: PropTypes.arrayOf(PropTypes.shape({
    id: PropTypes.string.isRequired,
    displayName: PropTypes.string.isRequired
  }))
};

AddChoreForm.defaultProps = {
  editingChore: null,
  children: []
};