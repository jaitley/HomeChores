import React from 'react';
import PropTypes from 'prop-types';
import { 
  LayoutDashboard, ClipboardList, PlusCircle, 
  UserCheck, Settings, PiggyBank, Search, DollarSign
} from 'lucide-react';
import { Avatar } from '../components/Avatar';

export const TabNavigation = ({
  activeTab,
  userRole,
  onTabChange,
  onSearchChange,
  searchQuery = '',
  badgeCounts = {},
  childUsers = [],
  selectedKidId = null,
  onKidSelect = () => {}
}) => {
  const tabs = userRole === 'parent' 
    ? [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'all-chores', label: 'All Chores', icon: ClipboardList },
        { id: 'redemption-requests', label: 'Redemptions', icon: DollarSign },
        { id: 'admin', label: 'Admin', icon: Settings }
      ]
    : [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'chores', label: 'Chores', icon: ClipboardList },
        { id: 'account', label: 'My Account', icon: PiggyBank }
      ];

  const showControls = activeTab === 'all-chores' && userRole === 'parent';

  return (
    <div className="tab-navigation-container">
      <nav className="tab-nav" role="tablist">
        {tabs.map(tab => (
          <button key={tab.id} role="tab" aria-selected={activeTab === tab.id} aria-controls="tab-panel"
            className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => onTabChange(tab.id)}>
            <tab.icon className="tab-icon" /> {tab.label}
            {badgeCounts[tab.id] > 0 && (
              <span className="tab-badge">{badgeCounts[tab.id]}</span>
            )}
          </button>
        ))}
      </nav>
      
      {showControls && (
        <div className="tab-controls">
          <div className="kid-filter-row">
            {childUsers.map(kid => (
              <button
                key={kid.id}
                className={`kid-filter-btn ${selectedKidId === kid.id ? 'active' : ''}`}
                onClick={() => onKidSelect(selectedKidId === kid.id ? null : kid.id)}
              >
                <Avatar src={kid.photoURL} name={kid.displayName} size={32} />
                <span className="kid-name">{(kid.displayName || '').split(' ')[0]}</span>
              </button>
            ))}
          </div>
          <div className="search-box">
            <Search className="control-icon" />
          <label htmlFor="search-chores" className="sr-only">Search chores</label>
          <input 
            id="search-chores"
            type="text" 
            placeholder="Search chores..." 
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
          />
          </div>
        </div>
      )}
    </div>
  );
};

TabNavigation.propTypes = {
  activeTab: PropTypes.string.isRequired,
  userRole: PropTypes.oneOf(['parent', 'child']).isRequired,
  onTabChange: PropTypes.func.isRequired,
  onSearchChange: PropTypes.func.isRequired,
  searchQuery: PropTypes.string,
  badgeCounts: PropTypes.object,
  childUsers: PropTypes.array,
  selectedKidId: PropTypes.string,
  onKidSelect: PropTypes.func
};

export default TabNavigation;
