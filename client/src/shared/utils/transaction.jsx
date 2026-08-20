import { Gift, Zap, ArrowDownLeft, Star, RotateCcw, Coins } from 'lucide-react';

export const TransactionIcon = ({ type }) => {
  switch (type) {
    case 'chore_completion': return <Gift className="tx-icon credit" />;
    case 'penalty': return <Zap className="tx-icon debit" />
    case 'redemption': return <ArrowDownLeft className="tx-icon debit" />
    case 'bonus': return <Star className="tx-icon credit" />
    case 'adjustment': return <RotateCcw className="tx-icon" />
    default: return <Coins className="tx-icon" />
  }
};

export const getTransactionTypeLabel = (type) => {
  const labels = {
    chore_completion: 'Chore Completion',
    penalty: 'Penalty',
    redemption: 'Redemption',
    bonus: 'Bonus',
    adjustment: 'Adjustment'
  };
  return labels[type] || type;
};

export const getTransactionClass = (amount) => {
  return amount >= 0 ? 'credit' : 'debit';
};