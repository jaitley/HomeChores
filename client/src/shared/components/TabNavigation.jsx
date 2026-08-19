import React from 'react';
import PropTypes from 'prop-types';
import { 
  LayoutDashboard, Users, ClipboardList, PlusCircle, 
  UserCheck, ListTodo, Settings, PiggyBank, Search, Filter 
} from 'lucide-react';

export const TabNavigation = ({ 
  activeTab, 
  userRole, 
  onTabChange, 
  onSearchChange, 
  onFilterChange,
  searchQuery = '',
  filterStatus = 'all'
}) => {
  const tabs = userRole === 'parent' 
    ? [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'my-chores', label: 'My Chores', icon: ClipboardList },
        { id: 'open-chores', label: 'Open Chores', icon: PlusCircle },
        { id: 'assigned-chores', label: 'Assigned', icon: UserCheck },
        { id: 'all-chores', label: 'All Chores', icon: ListTodo },
        { id: 'add-chore', label: 'Add Chore', icon: PlusCircle },
        { id: 'kids', label: 'Kids', icon: Users },
        { id: 'admin', label: 'Admin', icon: Settings }
      ]
    : [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'my-chores', label: 'My Chores', icon: ClipboardList },
        { id: 'open-chores', label: 'Available', icon: PlusCircle },
        { id: 'assigned-chores', label: 'My Tasks', icon: UserCheck },
        { id: 'account', label: 'My Account', icon: PiggyBank }
      ];

  return (
    <div className="tab-navigation-container">
      <nav className="tab-nav" role="tablist">
        {tabs.map(tab => (
          <button key={tab.id} role="tab" aria-selected={activeTab === tab.id}
            className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => onTabChange(tab.id)}>
            <tab.icon className="tab-icon" /> {tab.label}
          </button>
        ))}
      </nav>
      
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
  filterStatus: PropTypes.string
};

export default TabNavigation;
