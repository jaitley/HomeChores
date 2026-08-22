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
  const [authError, setAuthError] = useState(null);

  const createUserDocument = async (currentUser, role) => {
    const newUserRef = doc(db, 'users', currentUser.uid);
    await setDoc(newUserRef, {
      uid: currentUser.uid,
      displayName: currentUser.displayName || 'User',
      email: currentUser.email || '',
      photoURL: currentUser.photoURL || '',
      role: role,
      createdAt: new Date(),
      balance: 0,
      lastChoreClaimed: null,
      lastChoreCompleted: null
    });
    return role;
  };

  const handleAuthState = async (currentUser) => {
    setLoading(true);
    setAuthError(null);
    if (currentUser) {
      setUser(currentUser);
      try {
        const userDocRef = doc(db, 'users', currentUser.uid);
        const userDoc = await getDoc(userDocRef);
        if (userDoc.exists()) {
          const userData = userDoc.data();
          const storedRole = userData.role;
          if (storedRole === 'parent') {
            setUserRole('parent');
          } else if (storedRole === 'child') {
            setUserRole('child');
          } else {
            setUserRole('pending');
          }
          const lastLogin = userData.lastLogin?.toDate ? userData.lastLogin.toDate() : new Date(userData.lastLogin || 0);
          if (!userData.lastLogin || (Date.now() - lastLogin.getTime()) > 60000) {
            await updateDoc(userDocRef, { lastLogin: new Date() });
          }
        } else {
          setUserRole('pending');
        }
      } catch (error) {
        console.error('Error in auth state change', error);
        setAuthError(error.message || 'Failed to load user profile. Please try again.');
        setUserRole(null);
      }
    } else {
      setUser(null);
      setUserRole(null);
    }
    setLoading(false);
  };

  const completeRoleSelection = async (role) => {
    if (!user) return;
    try {
      await createUserDocument(user, role);
      setUserRole(role);
    } catch (error) {
      console.error('Error completing role selection', error);
      setAuthError(error.message || 'Failed to save role. Please try again.');
    }
  };

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, handleAuthState);
    return () => unsubscribe();
  }, []);

  const retryAuth = async () => {
    if (user) {
      await handleAuthState(user);
    }
  };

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
    <AuthContext.Provider value={{ user, userRole, loading, authError, retryAuth, completeRoleSelection, signInWithGoogle, handleSignOut }}>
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
