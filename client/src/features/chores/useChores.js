import { useState, useEffect, useCallback } from 'react';
import { db } from '../../firebase';
import { 
  collection, 
  query, 
  where, 
  orderBy, 
  onSnapshot, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc,
  getDoc,
  increment,
  Timestamp
} from 'firebase/firestore';

export const useChores = ({ user, userRole, activeTab }) => {
  const [chores, setChores] = useState([]);
  const [error, setError] = useState(null);

  const loadChores = useCallback(() => {
    setError(null);

    if (!user || userRole === null) {
      return () => {};
    }
    
    let q;
    switch (activeTab) {
      case 'my-chores':
        q = query(collection(db, 'chores'), where('assignedTo', '==', user.uid), orderBy('dueDate'));
        break;
      case 'open-chores':
        q = query(collection(db, 'chores'), where('assignedTo', '==', null), where('status', '==', 'open'), orderBy('createdAt', 'desc'));
        break;
      case 'assigned-chores':
        if (userRole === 'parent') {
          q = query(collection(db, 'chores'), orderBy('assignedAt', 'desc'));
        } else {
          q = query(collection(db, 'chores'), where('assignedTo', '==', user.uid), orderBy('assignedAt', 'desc'));
        }
        break;
      case 'chores':
        q = userRole === 'parent'
          ? query(collection(db, 'chores'), orderBy('createdAt', 'desc'))
          : query(collection(db, 'chores'), orderBy('createdAt', 'desc'));
        break;
      case 'all-chores':
        if (userRole === 'parent') {
          q = query(collection(db, 'chores'), orderBy('createdAt', 'desc'));
        }
        break;
      default:
        q = query(collection(db, 'chores'));
    }
    
    const unsubscribe = onSnapshot(q, (snapshot) => {
      let fetchedChores = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      if (activeTab === 'assigned-chores' && userRole === 'parent') {
        fetchedChores = fetchedChores.filter(c => c.assignedTo != null);
      }
      setChores(fetchedChores);
      setError(null);
    }, (error) => { console.error('Error loading chores', error); setError(error); });
    return () => unsubscribe();
  }, [activeTab, user, userRole]);

  useEffect(() => {
    return loadChores();
  }, [loadChores]);

  const handleClaimChore = async (choreId) => {
    if (!user || userRole !== 'child') return;
    try {
      await updateDoc(doc(db, 'chores', choreId), { assignedTo: user.uid, assignedAt: new Date(), status: 'assigned' });
      await updateDoc(doc(db, 'users', user.uid), { lastChoreClaimed: new Date() });
    } catch (error) {
      console.error('Error claiming chore', error);
      throw error;
    }
  };

  const handleCompleteChore = async (choreId) => {
    if (!user) return;
    try {
      await updateDoc(doc(db, 'chores', choreId), { status: 'pending_confirmation', completedAt: new Date() });
      await updateDoc(doc(db, 'users', user.uid), { lastChoreCompleted: new Date() });
    } catch (error) {
      console.error('Error completing chore', error);
      throw error;
    }
  };

  const handleConfirmChore = async (choreId, earnings) => {
    if (!user || userRole !== 'parent') return;
    try {
      const choreRef = doc(db, 'chores', choreId);
      const choreSnap = await getDoc(choreRef);
      if (!choreSnap.exists()) return;
      const chore = choreSnap.data();
      await updateDoc(choreRef, { status: 'completed', confirmedAt: new Date(), confirmedBy: user.uid });
      await updateDoc(doc(db, 'users', chore.assignedTo), { balance: increment(chore.earnings || 0) });
      await addDoc(collection(db, 'transactions'), {
        userId: chore.assignedTo, type: 'chore_completion', amount: chore.earnings || 0,
        description: `Completed: ${chore.title}`, choreId, createdAt: new Date()
      });
    } catch (error) {
      console.error('Error confirming chore', error);
      throw error;
    }
  };

  const handleRejectChore = async (choreId) => {
    if (!user || userRole !== 'parent') return;
    try {
      await updateDoc(doc(db, 'chores', choreId), { status: 'assigned', completedAt: null });
    } catch (error) {
      console.error('Error rejecting chore', error);
      throw error;
    }
  };

  const handleDeleteChore = async (choreId) => {
    if (!user || userRole !== 'parent') return;
    try {
      await deleteDoc(doc(db, 'chores', choreId));
    } catch (error) {
      console.error('Error deleting chore', error);
      throw error;
    }
  };

  const handleAddChore = async (choreData) => {
    if (!user || userRole !== 'parent') return;
    try {
      const data = {
        title: choreData.title, 
        description: choreData.description,
        dueDate: Timestamp.fromDate(new Date(choreData.dueDate)),
        earnings: parseFloat(choreData.earnings), 
        durationMin: choreData.durationMin ? parseFloat(choreData.durationMin) : null,
        assignee: choreData.assignee || null,
        assignedTo: choreData.assignee || null, 
        assignedAt: choreData.assignee ? new Date() : null,
        status: choreData.assignee ? 'assigned' : 'open', 
        createdAt: new Date(),
        createdBy: user.uid, 
        penaltyAmount: 0
      };
      const docRef = await addDoc(collection(db, 'chores'), data);
      return docRef.id;
    } catch (error) {
      console.error('Error adding chore', error);
      throw error;
    }
  };

  const handleUpdateChore = async (choreId, choreData) => {
    if (!user || userRole !== 'parent') return;
    try {
      const data = {
        title: choreData.title, 
        description: choreData.description,
        dueDate: Timestamp.fromDate(new Date(choreData.dueDate)),
        earnings: parseFloat(choreData.earnings), 
        durationMin: choreData.durationMin ? parseFloat(choreData.durationMin) : null,
        assignee: choreData.assignee || null,
        assignedTo: choreData.assignee || null, 
        assignedAt: choreData.assignee ? new Date() : null,
        status: choreData.assignee ? 'assigned' : 'open',
        updatedAt: new Date()
      };
      await updateDoc(doc(db, 'chores', choreId), data);
    } catch (error) {
      console.error('Error updating chore', error);
      throw error;
    }
  };

  const handleAssignChore = async (choreId, assigneeId) => {
    if (!user || userRole !== 'parent') return;
    try {
      await updateDoc(doc(db, 'chores', choreId), { assignedTo: assigneeId, assignedAt: new Date(), status: 'assigned' });
    } catch (error) {
      console.error('Error assigning chore', error);
      throw error;
    }
  };

  const handleApplyPenalty = async (choreId, amount) => {
    if (!user || userRole !== 'parent') return;
    try {
      const choreRef = doc(db, 'chores', choreId);
      const choreSnap = await getDoc(choreRef);
      if (!choreSnap.exists()) return;
      const chore = choreSnap.data();
      await updateDoc(choreRef, { penaltyAmount: (chore.penaltyAmount || 0) + amount, penaltyAppliedAt: new Date() });
      if (chore.assignedTo) {
        await updateDoc(doc(db, 'users', chore.assignedTo), { balance: increment(-amount) });
        await addDoc(collection(db, 'transactions'), {
          userId: chore.assignedTo, type: 'penalty', amount: -amount,
          description: `Penalty: ${chore.title}`, choreId, createdAt: new Date()
        });
      }
    } catch (error) {
      console.error('Error applying penalty', error);
      throw error;
    }
  };

  const handleUnassignChore = async (choreId) => {
    if (!user || userRole !== 'child') return;
    try {
      await updateDoc(doc(db, 'chores', choreId), { assignedTo: null, assignedAt: null, status: 'open' });
    } catch (error) {
      console.error('Error unassigning chore', error);
      throw error;
    }
  };

  return {
    chores,
    loadChores,
    handleClaimChore,
    handleCompleteChore,
    handleConfirmChore,
    handleRejectChore,
    handleDeleteChore,
    handleAddChore,
    handleUpdateChore,
    handleAssignChore,
    handleApplyPenalty,
    handleUnassignChore,
    error
  };
};