import PropTypes from 'prop-types';
import { PlusCircle, Trash2 } from 'lucide-react';

export const SuggestedChores = ({ suggestions, onSelect, onAdd, onDelete, user }) => {
  if (!suggestions || suggestions.length === 0) return null;
  return (
    <div className="suggested-chores-section">
      <h3>Quick Add Suggestions</h3>
      <div className="suggestions-list">
        {suggestions.map(s => (
          <button key={s.id} className="suggestion-card"
            onClick={() => onSelect(s)}>
            <span className="suggestion-title">{s.title}</span>
            {s.durationMin && <span className="suggestion-meta">{s.durationMin} min</span>}
            {s.earnings && <span className="suggestion-meta">${s.earnings.toFixed(2)}</span>}
            {!s.isDefault && user && s.createdBy === user.uid && (
              <button className="suggestion-delete" onClick={e => {
                e.stopPropagation();
                onDelete(s.id, s.isDefault);
              }} aria-label={`Delete ${s.title}`}>
                <Trash2 size={14} />
              </button>
            )}
          </button>
        ))}
        <button className="suggestion-card suggestion-add" onClick={onAdd}>
          <PlusCircle size={16} /> Add Custom
        </button>
      </div>
    </div>
  );
};

SuggestedChores.propTypes = {
  suggestions: PropTypes.arrayOf(PropTypes.shape({
    id: PropTypes.string.isRequired,
    title: PropTypes.string.isRequired,
    durationMin: PropTypes.number,
    earnings: PropTypes.number,
    category: PropTypes.string,
    isDefault: PropTypes.bool,
    createdBy: PropTypes.string
  })).isRequired,
  onSelect: PropTypes.func.isRequired,
  onAdd: PropTypes.func.isRequired,
  onDelete: PropTypes.func.isRequired,
  user: PropTypes.object
};

SuggestedChores.defaultProps = {
  user: null
};
