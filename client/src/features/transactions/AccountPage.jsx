import PropTypes from 'prop-types';
import { PiggyBank, ArrowDownLeft, History } from 'lucide-react';
import { EmptyState } from '../../shared/components/EmptyState';
import { TransactionIcon } from '../../shared/utils/transaction';
import { formatCurrency, formatDateTime } from '../../shared/utils/formatters';

export const AccountPage = ({ 
  user, 
  transactions, 
  redemptionRequests, 
  balance, 
  onRequestRedemption,
  redemptionAmount, 
  setRedemptionAmount,
  showRedemptionModal, 
  setShowRedemptionModal 
}) => (
  <div className="form-container">
    <div className="account-header">
      <div className="balance-card">
        <PiggyBank className="balance-icon" />
        <div>
          <span className="balance-label">Current Balance</span>
          <span className="balance-amount-large">{formatCurrency(balance)}</span>
        </div>
      </div>
      <button className="btn-primary" onClick={() => setShowRedemptionModal(true)}>
        <ArrowDownLeft /> Redeem
      </button>
    </div>
    
    <div className="account-tabs">
      <button className="account-tab active">Transactions</button>
      <button className="account-tab">Redemption History</button>
    </div>

    <div className="transactions-list">
      {transactions.length === 0 ? (
        <EmptyState icon={History} title="No transactions yet" message="Complete chores to earn rewards!" />
      ) : (
        transactions.map(tx => (
          <div key={tx.id} className={`transaction-item ${tx.amount >= 0 ? 'credit' : 'debit'}`}>
            <TransactionIcon type={tx.type} />
            <div className="tx-details">
              <strong>{tx.description}</strong>
              <span className="tx-date">{formatDateTime(tx.createdAt)}</span>
            </div>
            <span className={`tx-amount ${tx.amount >= 0 ? 'credit' : 'debit'}`}>
              {tx.amount >= 0 ? '+' : ''}{formatCurrency(tx.amount)}
            </span>
          </div>
        ))
      )}
    </div>

    <div className="redemption-requests">
      <h3>Redemption Requests</h3>
      {redemptionRequests.length === 0 ? (
        <EmptyState icon={History} title="No redemption requests" message="Request a redemption to see it here." />
      ) : (
        redemptionRequests.map(req => (
          <div key={req.id} className={`redemption-item ${req.status}`}>
            <div className="redemption-info">
              <strong>${req.amount.toFixed(2)}</strong>
              <span className="redemption-status">{req.status}</span>
              <span className="redemption-date">{formatDateTime(req.createdAt)}</span>
            </div>
          </div>
        ))
      )}
    </div>
  </div>
);

AccountPage.propTypes = {
  user: PropTypes.shape({
    uid: PropTypes.string.isRequired,
    displayName: PropTypes.string
  }).isRequired,
  transactions: PropTypes.arrayOf(PropTypes.shape({
    id: PropTypes.string.isRequired,
    type: PropTypes.string.isRequired,
    amount: PropTypes.number.isRequired,
    description: PropTypes.string.isRequired,
    createdAt: PropTypes.oneOfType([PropTypes.object, PropTypes.number, PropTypes.string])
  })).isRequired,
  redemptionRequests: PropTypes.arrayOf(PropTypes.shape({
    id: PropTypes.string.isRequired,
    amount: PropTypes.number.isRequired,
    status: PropTypes.string.isRequired,
    createdAt: PropTypes.oneOfType([PropTypes.object, PropTypes.number, PropTypes.string])
  })).isRequired,
  balance: PropTypes.number.isRequired,
  onRequestRedemption: PropTypes.func.isRequired,
  redemptionAmount: PropTypes.string.isRequired,
  setRedemptionAmount: PropTypes.func.isRequired,
  showRedemptionModal: PropTypes.bool.isRequired,
  setShowRedemptionModal: PropTypes.func.isRequired
};