import React from 'react';
import PropTypes from 'prop-types';
import { Crown, PiggyBank, LogOut } from 'lucide-react';
import { formatCurrency } from '../utils/formatters';

export function Header({ user, userRole, balance, onSignOut }) {
  return (
    <header className="App-header">
      <div className="header-left">
        <h1>
          <Crown className="header-icon" />
          HomeChores
        </h1>
      </div>
      <div className="header-center">
        <p className="welcome">
          Welcome, {user?.displayName || 'User'} 
          <span className={`role-badge ${userRole}`}>
            {userRole === 'parent' ? '👑 Parent' : '👶 Child'}
          </span>
        </p>
      </div>
      <div className="header-right">
        {userRole === 'child' && (
          <div className="balance-display">
            <PiggyBank />
            <span className="balance-amount">{formatCurrency(balance || 0)}</span>
          </div>
        )}
        <button className="btn-signout" onClick={onSignOut}>
          <LogOut /> Sign Out
        </button>
      </div>
    </header>
  );
}

Header.propTypes = {
  user: PropTypes.shape({
    displayName: PropTypes.string
  }).isRequired,
  userRole: PropTypes.oneOf(['parent', 'child']).isRequired,
  balance: PropTypes.number,
  onSignOut: PropTypes.func.isRequired
};

Header.defaultProps = {
  balance: 0
};
