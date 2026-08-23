import PropTypes from 'prop-types';

export const StatCard = ({ icon: Icon, label, value, color = 'primary', trend, onClick }) => {
  const handleKeyDown = (e) => {
    if (onClick && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      onClick();
    }
  };
  return (
    <div className={`stat-card ${color}${onClick ? ' clickable' : ''}`} onClick={onClick} role={onClick ? 'button' : undefined} tabIndex={onClick ? 0 : undefined} onKeyDown={handleKeyDown}>
    <div className="stat-header">
      <Icon className="stat-icon" />
      <span className="stat-label">{label}</span>
    </div>
    <div className="stat-value">{value}</div>
    {trend && <div className={`stat-trend ${trend > 0 ? 'positive' : 'negative'}`}>{trend > 0 ? '↑' : '↓'} {Math.abs(trend)}%</div>}
  </div>
  );
};

StatCard.propTypes = {
  icon: PropTypes.elementType.isRequired,
  label: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  color: PropTypes.oneOf(['primary', 'success', 'warning', 'info']),
  trend: PropTypes.number,
  onClick: PropTypes.func
};

StatCard.defaultProps = {
  color: 'primary',
  trend: null,
  onClick: null
};