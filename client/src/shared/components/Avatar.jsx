import PropTypes from 'prop-types';

export const Avatar = ({ src, name, size = 40, className = '' }) => {
  const initials = (name?.[0] || '?').toUpperCase();
  const style = { '--avatar-size': `${size}px` };

  if (src) {
    return <img src={src} alt={name || 'User'} className={`avatar avatar--img ${className}`} style={style} width={size} height={size} />;
  }
  return (
    <div className={`avatar avatar--fallback ${className}`} style={style}>
      {initials}
    </div>
  );
};

Avatar.propTypes = {
  src: PropTypes.string,
  name: PropTypes.string.isRequired,
  size: PropTypes.number,
  className: PropTypes.string
};

Avatar.defaultProps = {
  src: '',
  size: 40,
  className: ''
};
