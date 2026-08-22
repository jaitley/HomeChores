import { useState, useEffect, useCallback } from 'react';
import { db } from '../../firebase';
import { 
  collection, 
  query,
  onSnapshot,
  updateDoc, 
  doc 
} from 'firebase/firestore';

export const useUsers = ({ user, userRole }) => {
  const [allUsers, setAllUsers] = useState([]);

  const loadAllUsers = useCallback(() => {
    if (!user || userRole !== 'parent') return () => {};
    const q = query(collection(db, 'users'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const users = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setAllUsers(users);
    }, (error) => console.error('Error loading users', error));
    return unsubscribe;
  }, [user, userRole]);

  useEffect(() => {
    if (user && userRole === 'parent') {
      return loadAllUsers();
    }
  }, [user, userRole, loadAllUsers]);

  useEffect(() => {
    if (user && userRole === 'child') {
      const unsubscribe = onSnapshot(doc(db, 'users', user.uid), (docSnap) => {
        if (docSnap.exists()) {
          setAllUsers([{ id: docSnap.id, ...docSnap.data() }]);
        }
      }, (error) => console.error('Error loading user data', error));
      return () => unsubscribe();
    }
  }, [user, userRole]);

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
    handlePromoteToParent,
    handleDemoteToChild
  };
};