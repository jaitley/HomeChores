import PropTypes from 'prop-types';

export const EmptyState = ({ icon: Icon, title, message, action }) => (
  <div className="empty-state">
    <Icon className="empty-icon" aria-hidden="true" />
    <h3>{title}</h3>
    <p>{message}</p>
    {action && <button className="btn-primary" onClick={action.onClick}>{action.label}</button>}
  </div>
);

EmptyState.propTypes = {
  icon: PropTypes.elementType.isRequired,
  title: PropTypes.string.isRequired,
  message: PropTypes.string.isRequired,
  action: PropTypes.shape({
    label: PropTypes.string.isRequired,
    onClick: PropTypes.func.isRequired
  })
};

EmptyState.defaultProps = {
  action: null
};