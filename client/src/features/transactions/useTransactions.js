import { useState, useEffect, useCallback } from 'react';
import { db } from '../../firebase';
import { 
  collection, 
  query, 
  where, 
  orderBy, 
  getDocs, 
  getDoc,
  onSnapshot,
  addDoc, 
  updateDoc, 
  doc,
  increment
} from 'firebase/firestore';

export const useTransactions = ({ user, userRole }) => {
  const [transactions, setTransactions] = useState([]);

  const loadTransactions = useCallback(async () => {
    if (!user) return;
    try {
      const q = userRole === 'parent' 
        ? query(collection(db, 'transactions'), orderBy('createdAt', 'desc'))
        : query(collection(db, 'transactions'), where('userId', '==', user.uid), orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(q);
      const txs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setTransactions(txs);
    } catch (error) {
      console.error('Error loading transactions', error);
    }
  }, [user, userRole]);

  useEffect(() => {
    if (user) {
      loadTransactions();
    }
  }, [user, userRole, loadTransactions]);

  return {
    transactions,
    loadTransactions
  };
};

export const useRedemptionRequests = ({ user, userRole }) => {
  const [redemptionRequests, setRedemptionRequests] = useState([]);
  const [error, setError] = useState(null);

  const loadRedemptionRequests = useCallback(() => {
    setError(null);
    if (!user) return () => {};
    const q = userRole === 'parent'
      ? query(collection(db, 'redemption_requests'), orderBy('createdAt', 'desc'))
      : query(collection(db, 'redemption_requests'), where('userId', '==', user.uid), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const reqs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setRedemptionRequests(reqs);
      setError(null);
    }, (error) => { console.error('Error loading redemption requests', error); setError(error); });
    return unsubscribe;
  }, [user, userRole]);

  useEffect(() => {
    return loadRedemptionRequests();
  }, [loadRedemptionRequests]);

  const handleRequestRedemption = async (amount, userData) => {
    if (!user || userRole !== 'child') return;
    try {
      await addDoc(collection(db, 'redemption_requests'), {
        userId: user.uid, userName: user.displayName, amount, status: 'pending',
        createdAt: new Date()
      });
    } catch (error) {
      console.error('Error requesting redemption', error);
      throw error;
    }
  };

  const handleProcessRedemption = async (requestId, approve) => {
    if (!user || userRole !== 'parent') throw new Error('Only parents can process redemption requests.');
    try {
      const reqRef = doc(db, 'redemption_requests', requestId);
      const reqSnap = await getDoc(reqRef);
      if (!reqSnap.exists()) throw new Error('Redemption request not found.');
      const req = reqSnap.data();
      if (approve) {
        await updateDoc(doc(db, 'users', req.userId), { balance: increment(-req.amount) });
        await addDoc(collection(db, 'transactions'), {
          userId: req.userId, type: 'redemption', amount: -req.amount,
          description: `Redemption approved`, redemptionId: requestId, createdAt: new Date()
        });
        await updateDoc(reqRef, { status: 'approved', processedAt: new Date(), processedBy: user.uid });
      } else {
        await updateDoc(reqRef, { status: 'rejected', processedAt: new Date(), processedBy: user.uid });
      }
    } catch (error) {
      console.error('Error processing redemption', error);
      throw error;
    }
  };

  return {
    redemptionRequests,
    loadRedemptionRequests,
    handleRequestRedemption,
    handleProcessRedemption,
    error
  };
};