import React, { createContext, useContext, useState, useEffect } from 'react';
import { auth, db } from '../../firebase';
import { 
  signInWithPopup, 
  onAuthStateChanged, 
  signOut 
} from 'firebase/auth';
import { 
  doc, 
  getDoc, 
  setDoc, 
  collection, 
  query, 
  where, 
  getDocs, 
  updateDoc 
} from 'firebase/firestore';
import { googleProvider } from '../../firebase';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setLoading(true);
      if (currentUser) {
        setUser(currentUser);
        try {
          const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
          if (userDoc.exists()) {
            const userData = userDoc.data();
            const storedRole = userData.role;
            if (storedRole === 'parent') {
              setUserRole('parent');
            } else {
              const parentsQuerySnap = await getDocs(query(collection(db, 'users'), where('role', '==', 'parent')));
              const parentCount = parentsQuerySnap.size;
              if (parentCount === 0) {
                await updateDoc(doc(db, 'users', currentUser.uid), { role: 'parent', updatedAt: new Date() });
                setUserRole('parent');
              } else {
                setUserRole(storedRole);
              }
            }
          } else {
            const usersSnapshot = await getDocs(collection(db, 'users'));
            if (usersSnapshot.empty) {
              await setDoc(doc(db, 'users', currentUser.uid), {
                uid: currentUser.uid, displayName: currentUser.displayName || 'User',
                email: currentUser.email || '', photoURL: currentUser.photoURL || '',
                role: 'parent', createdAt: new Date(), balance: 0,
                lastChoreClaimed: null, lastChoreCompleted: null
              });
              setUserRole('parent');
            } else {
              const parentsQuerySnap = await getDocs(query(collection(db, 'users'), where('role', '==', 'parent')));
              const parentCount = parentsQuerySnap.size;
              if (parentCount === 0) {
                await setDoc(doc(db, 'users', currentUser.uid), {
                  uid: currentUser.uid, displayName: currentUser.displayName || 'User',
                  email: currentUser.email || '', photoURL: currentUser.photoURL || '',
                  role: 'parent', createdAt: new Date(), balance: 0,
                  lastChoreClaimed: null, lastChoreCompleted: null
                });
                setUserRole('parent');
              } else {
                await setDoc(doc(db, 'users', currentUser.uid), {
                  uid: currentUser.uid, displayName: currentUser.displayName || 'User',
                  email: currentUser.email || '', photoURL: currentUser.photoURL || '',
                  role: 'child', createdAt: new Date(), balance: 0,
                  lastChoreClaimed: null, lastChoreCompleted: null
                });
                setUserRole('child');
              }
            }
          }
        } catch (error) {
          console.error('Error in auth state change', error);
        }
      } else {
        setUser(null);
        setUserRole(null);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const signInWithGoogle = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error('Google sign-in failed', error);
      throw error;
    }
  };

  const handleSignOut = () => {
    signOut(auth);
  };

  return (
    <AuthContext.Provider value={{ user, userRole, loading, signInWithGoogle, handleSignOut }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};