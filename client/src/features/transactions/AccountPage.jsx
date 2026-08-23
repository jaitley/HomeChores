import { useState, useMemo } from 'react';
import PropTypes from 'prop-types';
import { PiggyBank, ArrowDownLeft, ArrowUpRight, History, Clock, CheckCircle, XCircle, Banknote } from 'lucide-react';
import { EmptyState } from '../../shared/components/EmptyState';
import { getTransactionClass } from '../../shared/utils/transaction';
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
}) => {
  const [showEarnings, setShowEarnings] = useState(true);
  const [showWithdrawals, setShowWithdrawals] = useState(true);

  const unifiedList = useMemo(() => {
    const earnings = transactions
      .filter(tx => tx.amount >= 0)
      .map(tx => ({ ...tx, _kind: 'earning' }));

    const withdrawals = transactions
      .filter(tx => tx.amount < 0)
      .map(tx => ({ ...tx, _kind: 'withdrawal' }));

    const redemptions = redemptionRequests.map(req => ({
      id: req.id,
      _kind: 'redemption',
      amount: -(req.amount || 0),
      description: 'Withdrawal',
      createdAt: req.createdAt,
      status: req.status
    }));

    return [...earnings, ...withdrawals, ...redemptions]
      .sort((a, b) => {
        const aTime = a.createdAt?.toMillis?.() || a.createdAt || 0;
        const bTime = b.createdAt?.toMillis?.() || b.createdAt || 0;
        return bTime - aTime;
      });
  }, [transactions, redemptionRequests]);

  const filteredList = useMemo(() => {
    if (showEarnings && showWithdrawals) return unifiedList;
    if (showEarnings) return unifiedList.filter(item => item.amount >= 0);
    if (showWithdrawals) return unifiedList.filter(item => item.amount < 0);
    return unifiedList;
  }, [unifiedList, showEarnings, showWithdrawals]);

  const TransactionDirectionIcon = ({ item }) => {
    if (item._kind === 'redemption') {
      return (
        <div className="tx-icon-wrapper">
          <ArrowUpRight className="tx-icon debit" />
          <span className={`tx-status-badge status-${item.status}`}>
            {item.status === 'pending' && <Clock size={10} />}
            {item.status === 'approved' && <CheckCircle size={10} />}
            {item.status === 'rejected' && <XCircle size={10} />}
          </span>
        </div>
      );
    }
    if (item.amount >= 0) {
      return <ArrowDownLeft className="tx-icon credit" />;
    }
    return <ArrowUpRight className="tx-icon debit" />;
  };

  return (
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
          <Banknote /> Redeem
        </button>
      </div>

      <div className="account-filter-toggles">
        <button
          className={`filter-toggle ${showEarnings ? 'active' : ''}`}
          onClick={() => setShowEarnings(!showEarnings)}
        >
          <ArrowDownLeft size={16} /> Earnings
        </button>
        <button
          className={`filter-toggle ${showWithdrawals ? 'active' : ''}`}
          onClick={() => setShowWithdrawals(!showWithdrawals)}
        >
          <ArrowUpRight size={16} /> Withdrawals
        </button>
      </div>

      <div className="transactions-list">
        {filteredList.length === 0 ? (
          <EmptyState icon={History} title="No transactions" message="Nothing to show here yet." />
        ) : (
          filteredList.map(item => (
            <div key={`${item._kind}-${item.id}`} className={`transaction-item ${getTransactionClass(item.amount)} ${item._kind === 'redemption' ? 'redemption-' + item.status : ''}`}>
              <TransactionDirectionIcon item={item} />
              <div className="tx-details">
                <strong>{item.description}{item._kind === 'redemption' ? ` — ${item.status}` : ''}</strong>
                <span className="tx-date">{formatDateTime(item.createdAt)}</span>
              </div>
              <span className={`tx-amount ${getTransactionClass(item.amount)}`}>
                {item.amount >= 0 ? '+' : ''}{formatCurrency(item.amount)}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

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
