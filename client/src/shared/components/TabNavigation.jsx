import React from 'react';
import PropTypes from 'prop-types';
import { 
  LayoutDashboard, ClipboardList, PlusCircle, 
  UserCheck, Settings, PiggyBank, Search, Filter, DollarSign
} from 'lucide-react';

export const TabNavigation = ({
  activeTab,
  userRole,
  onTabChange,
  onSearchChange,
  onFilterChange,
  searchQuery = '',
  filterStatus = 'all',
  badgeCounts = {}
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
          <button key={tab.id} role="tab" aria-selected={activeTab === tab.id}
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
          <div className="search-box">
            <Search className="control-icon" />
            <input 
              type="text" 
              placeholder="Search chores..." 
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
            />
          </div>
          
          <div className="filter-box">
            <Filter className="control-icon" />
            <select value={filterStatus} onChange={(e) => onFilterChange(e.target.value)}>
              <option value="all">All Statuses</option>
              <option value="open">Open</option>
              <option value="assigned">Assigned</option>
              <option value="pending_confirmation">Pending Confirmation</option>
              <option value="completed">Completed</option>
            </select>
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
  onFilterChange: PropTypes.func.isRequired,
  searchQuery: PropTypes.string,
  filterStatus: PropTypes.string,
  badgeCounts: PropTypes.object
};

export default TabNavigation;
