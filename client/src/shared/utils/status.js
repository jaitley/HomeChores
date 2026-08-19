import { 
  Clock, Activity, AlertCircle, CheckCircle, XCircle 
} from 'lucide-react';

export const getStatusIcon = (status) => {
  switch (status) {
    case 'open': return <Clock className="status-icon open" />;
    case 'assigned': return <Activity className="status-icon assigned" />;
    case 'pending_confirmation': return <AlertCircle className="status-icon pending" />;
    case 'completed': return <CheckCircle className="status-icon completed" />;
    case 'overdue': return <XCircle className="status-icon overdue" />;
    default: return <Clock className="status-icon" />;
  }
};

export const getStatusLabel = (status) => {
  const labels = {
    open: 'Open',
    assigned: 'Assigned',
    pending_confirmation: 'Pending Approval',
    completed: 'Completed',
    overdue: 'Overdue'
  };
  return labels[status] || status;
};

export const getStatusBadgeClass = (status) => {
  return `status-badge ${status}`;
};