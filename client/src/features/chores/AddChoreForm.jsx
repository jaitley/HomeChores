import PropTypes from 'prop-types';
import { PlusCircle } from 'lucide-react';
import { WAGE_PER_MINUTE } from '../../shared/constants/choreSuggestions';
import { SuggestedChores } from './SuggestedChores';

export const AddChoreForm = ({ newChore, setNewChore, onSubmit, onCancel, editingChore, children, suggestions, onSelectSuggestion, onAddSuggestion, onDeleteSuggestion, saveAsSuggestion, setSaveAsSuggestion, currentUser }) => {
  const durationMin = newChore.durationMin ? parseFloat(newChore.durationMin) : '';
  const calculatedEarnings = typeof durationMin === 'number' && !isNaN(durationMin)
    ? (Math.round(durationMin * WAGE_PER_MINUTE * 100) / 100).toFixed(2)
    : '';
  const showCalc = editingChore ? false : !!calculatedEarnings;

  return (
    <div className="form-container">
      <h2><PlusCircle className="section-icon" /> {editingChore ? 'Edit Chore' : 'Add New Chore'}</h2>
      {!editingChore && suggestions && suggestions.length > 0 && (
        <SuggestedChores
          suggestions={suggestions}
          onSelect={onSelectSuggestion}
          onAdd={onAddSuggestion}
          onDelete={onDeleteSuggestion}
          user={currentUser}
        />
      )}
      <form onSubmit={onSubmit} className="chore-form">
        <div className="form-group">
          <label htmlFor="title">Title *</label>
          <input 
            type="text" 
            name="title" 
            value={newChore.title} 
            onChange={e => setNewChore({...newChore, title: e.target.value})} 
            required 
          />
        </div>
        <div className="form-group">
          <label htmlFor="description">Description</label>
          <textarea 
            name="description" 
            value={newChore.description} 
            onChange={e => setNewChore({...newChore, description: e.target.value})} 
            rows="3" 
          />
        </div>
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="dueDate">Due Date *</label>
            <input 
              type="date" 
              name="dueDate" 
              value={newChore.dueDate} 
              onChange={e => setNewChore({...newChore, dueDate: e.target.value})} 
              required 
              min={new Date().toISOString().split('T')[0]} 
            />
          </div>
          {!editingChore && (
            <div className="form-group">
              <label htmlFor="durationMin">Est. Duration (min) *</label>
              <input 
                type="number" 
                step="1" 
                min="1" 
                name="durationMin" 
                value={newChore.durationMin || ''} 
                onChange={e => {
                  const val = e.target.value;
                  setNewChore({...newChore, durationMin: val});
                  if (val && !isNaN(parseFloat(val))) {
                    const mins = parseFloat(val);
                    setNewChore(prev => ({...prev, earnings: (Math.round(mins * WAGE_PER_MINUTE * 100) / 100).toFixed(2)}));
                  }
                }} 
                required 
              />
            </div>
          )}
        </div>
        <div className="form-row">
          <div className="form-group">
            <label htmlFor="earnings">Reward ($) *</label>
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
          {showCalc && (
            <div className="form-group">
              <label htmlFor="est-earnings">Est. Earnings</label>
              <div className="readonly-field">${calculatedEarnings}</div>
            </div>
          )}
        </div>
        <div className="form-group">
          <label htmlFor="assignee">Assign to (optional)</label>
          <select 
            name="assignee" 
            value={newChore.assignee} 
            onChange={e => setNewChore({...newChore, assignee: e.target.value})}
          >
            <option value="">Leave open for anyone to claim</option>
            {children.map(child => <option key={child.id} value={child.id}>{child.displayName}</option>)}
          </select>
        </div>
        {!editingChore && (
          <div className="form-group">
            <label className="suggestion-checkbox">
              <input type="checkbox" checked={saveAsSuggestion}
                onChange={e => setSaveAsSuggestion(e.target.checked)} />
              Save as a suggestion for future use
            </label>
          </div>
        )}
        <div className="form-actions">
          <button type="button" className="btn-secondary" onClick={onCancel}>Cancel</button>
          <button type="submit" className="btn-primary">{editingChore ? 'Update Chore' : 'Add Chore'}</button>
        </div>
      </form>
    </div>
  );
};

AddChoreForm.propTypes = {
  newChore: PropTypes.shape({
    title: PropTypes.string.isRequired,
    description: PropTypes.string,
    dueDate: PropTypes.string.isRequired,
    earnings: PropTypes.string.isRequired,
    assignee: PropTypes.string,
    durationMin: PropTypes.string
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
  })),
  suggestions: PropTypes.array,
  onSelectSuggestion: PropTypes.func,
  onAddSuggestion: PropTypes.func,
  onDeleteSuggestion: PropTypes.func,
  saveAsSuggestion: PropTypes.bool,
  setSaveAsSuggestion: PropTypes.func,
  currentUser: PropTypes.object
};

AddChoreForm.defaultProps = {
  editingChore: null,
  children: [],
  suggestions: [],
  onSelectSuggestion: () => {},
  onAddSuggestion: () => {},
  onDeleteSuggestion: () => {},
  saveAsSuggestion: false,
  setSaveAsSuggestion: () => {},
  currentUser: null
};