import PropTypes from 'prop-types';

export const Modal = ({ isOpen, onClose, title, children, size = 'md' }) => {
  if (!isOpen) return null;
  const titleId = 'modal-title-' + Math.random().toString(36).slice(2, 9);
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className={`modal-container ${size}`} onClick={e => e.stopPropagation()} role="dialog" aria-modal="true" aria-labelledby={titleId}>
        <div className="modal-header">
          <h2 id={titleId}>{title}</h2>
          <button className="modal-close" onClick={onClose} aria-label="Close">×</button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
};

Modal.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  title: PropTypes.string.isRequired,
  children: PropTypes.node.isRequired,
  size: PropTypes.oneOf(['sm', 'md', 'lg'])
};

Modal.defaultProps = {
  size: 'md'
};

export const ConfirmDialog = ({ isOpen, onClose, onConfirm, title, message, confirmText = 'Confirm', variant = 'danger' }) => (
  <Modal isOpen={isOpen} onClose={onClose} title={title} size="sm">
    <p>{message}</p>
    <div className="modal-actions">
      <button className="btn-secondary" onClick={onClose}>Cancel</button>
      <button className={`btn-${variant}`} onClick={onConfirm}>{confirmText}</button>
    </div>
  </Modal>
);

ConfirmDialog.propTypes = {
  isOpen: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onConfirm: PropTypes.func.isRequired,
  title: PropTypes.string.isRequired,
  message: PropTypes.string.isRequired,
  confirmText: PropTypes.string,
  variant: PropTypes.oneOf(['danger', 'primary', 'success'])
};

ConfirmDialog.defaultProps = {
  confirmText: 'Confirm',
  variant: 'danger'
};