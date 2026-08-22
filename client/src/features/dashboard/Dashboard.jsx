import React, { useMemo } from 'react';
import PropTypes from 'prop-types';
import { Users, ClipboardList, Clock, CheckCircle, PiggyBank, DollarSign, BarChart2, PieChart, Gift, Star } from 'lucide-react';
import { StatCard } from '../../shared/components/StatCard';
import { SimpleBarChart, SimpleDoughnutChart, SimpleLineChart } from '../../shared/components/Charts';
import { Avatar } from '../../shared/components/Avatar';
import { formatCurrency } from '../../shared/utils/formatters';

export const ParentDashboard = ({ stats, chores, onNavigate }) => {
  const totalChores = stats.totalChores;
  const pendingApprovals = chores.filter(c => c.status === 'pending_confirmation').length;
  const completionRate = totalChores > 0 ? Math.round((chores.filter(c => c.status === 'completed').length / totalChores) * 100) : 0;

  const completedByKidWeekly = useMemo(() => {
    if (!chores || !stats) return { labels: [], datasets: [] };
    
    const today = new Date();
    const weeks = [];
    for (let i = 4; i >= 0; i--) {
      const weekStart = new Date(today);
      weekStart.setDate(today.getDate() - (today.getDay() || 7) + 1 - (i * 7));
      weekStart.setHours(0, 0, 0, 0);
      weeks.push({ 
        start: weekStart, 
        label: weekStart.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) 
      });
    }

    const colors = ['#FF6B6B', '#4D96FF', '#6BCB77', '#FFD93D', '#B19CD9', '#9CA3AF'];
    
    const datasets = stats.kids.map(({ kid }, index) => {
      const data = weeks.map(w => {
        const weekEnd = new Date(w.start);
        weekEnd.setDate(w.start.getDate() + 7);
        return chores.filter(c => {
          if (c.status !== 'completed' || c.assignedTo !== kid.id) return false;
          const date = c.confirmedAt?.toDate ? c.confirmedAt.toDate() : (c.confirmedAt ? new Date(c.confirmedAt) : null);
          if (!date) return false;
          return date >= w.start && date < weekEnd;
        }).length;
      });
      return {
        label: kid.displayName,
        data,
        borderColor: colors[index % colors.length],
        backgroundColor: colors[index % colors.length]
      };
    });

    return { labels: weeks.map(w => w.label), datasets };
  }, [chores, stats]);

  return (
    <div className="dashboard">
      <div className="stats-grid">
        <StatCard icon={Users} label="Kids" value={stats.kids.length} onClick={() => onNavigate && onNavigate('all')} />
        <div className="stat-card chores-summary">
          <div className="stat-header">
            <ClipboardList className="stat-icon" />
            <span className="stat-label">Chores Summary</span>
          </div>
          <div className="combined-values">
            <div className="combined-row"><span>Total</span><strong>{totalChores}</strong></div>
            <div className="combined-row"><span>Pending</span><strong>{pendingApprovals}</strong></div>
            <div className="combined-row"><span>Done</span><strong>{completionRate}%</strong></div>
          </div>
        </div>
        <StatCard icon={DollarSign} label="Redemption This Month" value={formatCurrency(stats.redemptionThisMonth || 0)} color="warning" />
      </div>
      <div className="chart-container">
        <h2><BarChart2 className="section-icon" /> Completed Chores by Kid</h2>
        {completedByKidWeekly.labels.length > 0 && (
          <SimpleLineChart labels={completedByKidWeekly.labels} datasets={completedByKidWeekly.datasets} />
        )}
      </div>
      <div className="kids-summary">
        <h2><Users className="section-icon" /> Kids Overview</h2>
        <div className="kids-grid">
          {stats.kids.map(({ kid, ...s }) => (
            <div key={kid.id} className="kid-card">
              <div className="kid-header">
                <Avatar src={kid.photoURL} name={kid.displayName} size={48} />
                <div><strong>{kid.displayName}</strong> <span className="kid-balance">{formatCurrency(s.balance)}</span></div>
              </div>
              <div className="kid-stats">
                {s.open > 0 && <span className="stat open">Open: {s.open}</span>}
                {s.assigned > 0 && <span className="stat assigned">Assigned: {s.assigned}</span>}
                {s.pending > 0 && <span className="stat pending">Pending: {s.pending}</span>}
                {s.completed > 0 && <span className="stat completed">Done: {s.completed}</span>}
                {s.overdue > 0 && <span className="stat overdue">Overdue: {s.overdue}</span>}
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
    totalChores: PropTypes.number.isRequired,
    redemptionThisMonth: PropTypes.number
  }).isRequired,
  chores: PropTypes.arrayOf(PropTypes.shape({
    status: PropTypes.string.isRequired,
    confirmedAt: PropTypes.oneOfType([PropTypes.object, PropTypes.number, PropTypes.string]),
    assignedTo: PropTypes.string
  })).isRequired,
  onNavigate: PropTypes.func
};


export const ChildDashboard = ({ chores, allUsers, user }) => {
  const myChores = chores.filter(c => c.assignedTo === user.uid);
  const myCompleted = myChores.filter(c => c.status === 'completed').length;
  const myAssigned = myChores.filter(c => c.status === 'assigned').length;
  const myBalance = allUsers.find(u => u.id === user.uid)?.balance || 0;
  const availableChores = chores.filter(c => c.status === 'open' && !c.assignedTo).length;

  return (
    <div className="dashboard child-dashboard">
      <div className="stats-grid">
        <StatCard icon={PiggyBank} label="My Balance" value={formatCurrency(myBalance)} color="primary" />
        <StatCard icon={ClipboardList} label="Assigned Tasks" value={myAssigned} color="info" />
        <StatCard icon={CheckCircle} label="Completed" value={myCompleted} color="success" />
        <StatCard icon={Star} label="Available Chores" value={availableChores} />
      </div>
      <div className="chart-container">
        <h2><PieChart className="section-icon" /> My Chore Status</h2>
        <SimpleDoughnutChart 
          data={[myAssigned, myCompleted]}
          labels={['Assigned', 'Completed']}
          colors={['#3b82f6', '#22c55e']}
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

export const Dashboard = ({ user, userRole, stats, allUsers, chores, onNavigate }) => {
  if (userRole === 'parent' && stats) {
    return <ParentDashboard stats={stats} chores={chores} onNavigate={onNavigate} />;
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
    totalChores: PropTypes.number.isRequired,
    redemptionThisMonth: PropTypes.number
  }),
  allUsers: PropTypes.arrayOf(PropTypes.shape({
    id: PropTypes.string.isRequired,
    balance: PropTypes.number
  })).isRequired,
  chores: PropTypes.arrayOf(PropTypes.shape({
    assignedTo: PropTypes.string,
    status: PropTypes.string
  })).isRequired,
  onNavigate: PropTypes.func
};
