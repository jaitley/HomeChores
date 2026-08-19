import { useState, useEffect, useCallback } from 'react';
import { db } from '../../firebase';
import { 
  collection, 
  getDocs, 
  query, 
  where, 
  orderBy, 
  updateDoc, 
  doc 
} from 'firebase/firestore';

export const useUsers = ({ user, userRole }) => {
  const [allUsers, setAllUsers] = useState([]);

  const loadAllUsers = useCallback(async () => {
    if (!user || userRole !== 'parent') return;
    try {
      const snapshot = await getDocs(collection(db, 'users'));
      const users = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setAllUsers(users);
    } catch (error) {
      console.error('Error loading users', error);
    }
  }, [user, userRole]);

  useEffect(() => {
    if (user && userRole === 'parent') {
      loadAllUsers();
    }
  }, [user, userRole, loadAllUsers]);

  const handleResetPassword = async (targetUid) => {
    alert('Password reset would use Firebase Admin SDK. For demo: User must use "Forgot Password" on sign-in page.');
  };

  const handlePromoteToParent = async (targetUid) => {
    try { 
      await updateDoc(doc(db, 'users', targetUid), { role: 'parent', updatedAt: new Date() }); 
      await loadAllUsers();
    } catch (error) { 
      console.error('Error promoting user', error); 
    }
  };

  const handleDemoteToChild = async (targetUid) => {
    try { 
      await updateDoc(doc(db, 'users', targetUid), { role: 'child', updatedAt: new Date() }); 
      await loadAllUsers();
    } catch (error) { 
      console.error('Error demoting user', error); 
    }
  };

  return {
    allUsers,
    loadAllUsers,
    handleResetPassword,
    handlePromoteToParent,
    handleDemoteToChild
  };
};