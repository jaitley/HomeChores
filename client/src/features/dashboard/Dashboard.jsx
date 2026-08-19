import PropTypes from 'prop-types';
import { Users, ClipboardList, Clock, CheckCircle, PiggyBank, DollarSign, BarChart2, PieChart } from 'lucide-react';
import { StatCard } from '../../shared/components/StatCard';
import { SimpleBarChart, SimpleDoughnutChart } from '../../shared/components/Charts';
import { formatCurrency } from '../../shared/utils/formatters';

export const ParentDashboard = ({ stats, chores }) => {
  const totalBalance = stats.kids.reduce((sum, k) => sum + k.balance, 0);
  const pendingApprovals = chores.filter(c => c.status === 'pending_confirmation').length;
  const totalChores = stats.totalChores;
  const completionRate = totalChores > 0 ? Math.round((chores.filter(c => c.status === 'completed').length / totalChores) * 100) : 0;

  const chartData = {
    labels: stats.kids.map(k => k.kid.displayName),
    datasets: [{
      label: 'Open', data: stats.kids.map(k => k.open), backgroundColor: '#f59e0b',
    }, { label: 'Assigned', data: stats.kids.map(k => k.assigned), backgroundColor: '#3b82f6',
    }, { label: 'Pending', data: stats.kids.map(k => k.pending), backgroundColor: '#f97316',
    }, { label: 'Completed', data: stats.kids.map(k => k.completed), backgroundColor: '#22c55e',
    }, { label: 'Overdue', data: stats.kids.map(k => k.overdue), backgroundColor: '#ef4444',
    }]
  };

  return (
    <div className="dashboard">
      <div className="stats-grid">
        <StatCard icon={Users} label="Kids" value={stats.kids.length} />
        <StatCard icon={ClipboardList} label="Total Chores" value={totalChores} />
        <StatCard icon={Clock} label="Pending Approval" value={pendingApprovals} color="warning" />
        <StatCard icon={CheckCircle} label="Completion Rate" value={`${completionRate}%`} color="success" />
        <StatCard icon={PiggyBank} label="Total Balance" value={formatCurrency(totalBalance)} color="primary" />
        <StatCard icon={DollarSign} label="Avg per Kid" value={stats.kids.length ? formatCurrency(totalBalance / stats.kids.length) : '$0'} />
      </div>
      <div className="chart-container">
        <h2><BarChart2 className="section-icon" /> Chores by Status per Kid</h2>
        <SimpleBarChart 
          labels={stats.kids.map(k => k.kid.displayName)}
          data={[
            { label: 'Open', data: stats.kids.map(k => k.open), backgroundColor: '#f59e0b' },
            { label: 'Assigned', data: stats.kids.map(k => k.assigned), backgroundColor: '#3b82f6' },
            { label: 'Pending', data: stats.kids.map(k => k.pending), backgroundColor: '#f97316' },
            { label: 'Completed', data: stats.kids.map(k => k.completed), backgroundColor: '#22c55e' },
            { label: 'Overdue', data: stats.kids.map(k => k.overdue), backgroundColor: '#ef4444' }
          ]}
        />
      </div>
      <div className="kids-summary">
        <h2><Users className="section-icon" /> Kids Overview</h2>
        <div className="kids-grid">
          {stats.kids.map(({ kid, ...s }) => (
            <div key={kid.id} className="kid-card">
              <div className="kid-header">
                <div className="kid-avatar">{kid.displayName?.[0]?.toUpperCase()}</div>
                <div><strong>{kid.displayName}</strong> <span className="kid-balance">{formatCurrency(s.balance)}</span></div>
              </div>
              <div className="kid-stats">
                <span className="stat open">Open: {s.open}</span>
                <span className="stat assigned">Assigned: {s.assigned}</span>
                <span className="stat pending">Pending: {s.pending}</span>
                <span className="stat completed">Done: {s.completed}</span>
                <span className="stat overdue">Overdue: {s.overdue}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

ParentDashboard.propTypes = {
  stats: PropTypes.shape({
    kids: PropTypes.arrayOf(PropTypes.shape({
      kid: PropTypes.shape({
        id: PropTypes.string.isRequired,
        displayName: PropTypes.string.isRequired,
        balance: PropTypes.number
      }).isRequired,
      total: PropTypes.number,
      open: PropTypes.number,
      assigned: PropTypes.number,
      pending: PropTypes.number,
      completed: PropTypes.number,
      overdue: PropTypes.number,
      balance: PropTypes.number
    })).isRequired,
    totalChores: PropTypes.number.isRequired
  }).isRequired,
  chores: PropTypes.arrayOf(PropTypes.shape({
    status: PropTypes.string.isRequired
  })).isRequired
};

import { PiggyBank, Gift, ClipboardList, Star, CheckCircle, Clock, PieChart } from 'lucide-react';
import { StatCard } from '../../shared/components/StatCard';
import { SimpleDoughnutChart } from '../../shared/components/Charts';
import { formatCurrency } from '../../shared/utils/formatters';

export const ChildDashboard = ({ chores, allUsers, user }) => {
  const myChores = chores.filter(c => c.assignedTo === user.uid);
  const myCompleted = myChores.filter(c => c.status === 'completed').length;
  const myPending = myChores.filter(c => c.status === 'pending_confirmation').length;
  const myAssigned = myChores.filter(c => c.status === 'assigned').length;
  const myBalance = allUsers.find(u => u.id === user.uid)?.balance || 0;
  const availableChores = chores.filter(c => c.status === 'open' && !c.assignedTo).length;

  return (
    <div className="dashboard">
      <div className="stats-grid">
        <StatCard icon={PiggyBank} label="My Balance" value={formatCurrency(myBalance)} color="primary" />
        <StatCard icon={Gift} label="Total Earned" value={formatCurrency(myBalance)} color="success" />
        <StatCard icon={ClipboardList} label="Assigned Tasks" value={myAssigned} color="info" />
        <StatCard icon={Clock} label="Pending Approval" value={myPending} color="warning" />
        <StatCard icon={CheckCircle} label="Completed" value={myCompleted} color="success" />
        <StatCard icon={Star} label="Available Chores" value={availableChores} />
      </div>
      <div className="chart-container">
        <h2><PieChart className="section-icon" /> My Chore Status</h2>
        <SimpleDoughnutChart 
          data={[myAssigned, myPending, myCompleted]}
          labels={['Assigned', 'Pending Approval', 'Completed']}
          colors={['#3b82f6', '#f97316', '#22c55e']}
        />
      </div>
    </div>
  );
};

ChildDashboard.propTypes = {
  chores: PropTypes.arrayOf(PropTypes.shape({
    assignedTo: PropTypes.string,
    status: PropTypes.string
  })).isRequired,
  allUsers: PropTypes.arrayOf(PropTypes.shape({
    id: PropTypes.string.isRequired,
    balance: PropTypes.number
  })).isRequired,
  user: PropTypes.shape({
    uid: PropTypes.string.isRequired,
    displayName: PropTypes.string
  }).isRequired
};

export const Dashboard = ({ user, userRole, stats, allUsers, chores }) => {
  if (userRole === 'parent' && stats) {
    return <ParentDashboard stats={stats} chores={chores} />;
  }
  return <ChildDashboard chores={chores} allUsers={allUsers} user={user} />;
};

Dashboard.propTypes = {
  user: PropTypes.shape({
    uid: PropTypes.string.isRequired,
    displayName: PropTypes.string
  }).isRequired,
  userRole: PropTypes.oneOf(['parent', 'child']).isRequired,
  stats: PropTypes.shape({
    kids: PropTypes.arrayOf(PropTypes.shape({
      kid: PropTypes.shape({
        id: PropTypes.string.isRequired,
        displayName: PropTypes.string.isRequired,
        balance: PropTypes.number
      }).isRequired,
      total: PropTypes.number,
      open: PropTypes.number,
      assigned: PropTypes.number,
      pending: PropTypes.number,
      completed: PropTypes.number,
      overdue: PropTypes.number,
      balance: PropTypes.number
    })).isRequired,
    totalChores: PropTypes.number.isRequired
  }),
  allUsers: PropTypes.arrayOf(PropTypes.shape({
    id: PropTypes.string.isRequired,
    balance: PropTypes.number
  })).isRequired,
  chores: PropTypes.arrayOf(PropTypes.shape({
    assignedTo: PropTypes.string,
    status: PropTypes.string
  })).isRequired
};