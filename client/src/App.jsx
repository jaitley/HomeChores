import React, { useState, useEffect, useMemo } from 'react';
import { auth, db, googleProvider } from './firebase';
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
  orderBy, 
  onSnapshot, 
  addDoc, 
  updateDoc, 
  deleteDoc,
  getDocs,
  Timestamp,
  increment
} from 'firebase/firestore';
import {
  LayoutDashboard, Users, DollarSign, CreditCard, PiggyBank,
  PlusCircle, CheckCircle, Clock, AlertCircle, XCircle,
  ArrowRight, RotateCcw, Edit2, Trash2, UserPlus,
  BarChart2, PieChart, Activity, Home, Settings,
  ChevronDown, ChevronUp, Search, Filter, Bell,
  Coins, History, ArrowUpRight, ArrowDownLeft, Crown,
  Star, Trophy, Gift, Heart, Smile, Zap,
  Calendar, User, UserCheck, ListTodo, ClipboardList, Eye, Key, UserMinus, UserMinus2, LogOut
} from 'lucide-react';

// Simple logging functions
const logInfo = (message, data = null) => {
  console.info(`[HomeChores] ${message}`, data || '');
};

const logError = (message, error) => {
  console.error(`[HomeChores] ${message}`, error);
};

const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
};

const formatDate = (date) => {
  if (!date) return '-';
  const d = date.toDate ? date.toDate() : new Date(date);
  return d.toLocaleDateString();
};

const formatDateTime = (date) => {
  if (!date) return '-';
  const d = date.toDate ? date.toDate() : new Date(date);
  return d.toLocaleString();
};

const getStatusIcon = (status) => {
  switch (status) {
    case 'open': return <Clock className="status-icon open" />;
    case 'assigned': return <Activity className="status-icon assigned" />;
    case 'pending_confirmation': return <AlertCircle className="status-icon pending" />;
    case 'completed': return <CheckCircle className="status-icon completed" />;
    case 'overdue': return <XCircle className="status-icon overdue" />;
    default: return <Clock className="status-icon" />;
  }
};

const getStatusLabel = (status) => {
  const labels = {
    open: 'Open',
    assigned: 'Assigned',
    pending_confirmation: 'Pending Approval',
    completed: 'Completed',
    overdue: 'Overdue'
  };
  return labels[status] || status;
};

const TransactionIcon = ({ type }) => {
  switch (type) {
    case 'chore_completion': return <Gift className="tx-icon credit" />;
    case 'penalty': return <Zap className="tx-icon debit" />
    case 'redemption': return <ArrowDownLeft className="tx-icon debit" />
    case 'bonus': return <Star className="tx-icon credit" />
    case 'adjustment': return <RotateCcw className="tx-icon" />
    default: return <Coins className="tx-icon" />
  }
};

const StatCard = ({ icon: Icon, label, value, color = 'primary', trend }) => (
  <div className={`stat-card ${color}`}>
    <div className="stat-header">
      <Icon className="stat-icon" />
      <span className="stat-label">{label}</span>
    </div>
    <div className="stat-value">{value}</div>
    {trend && <div className={`stat-trend ${trend > 0 ? 'positive' : 'negative'}`}>{trend > 0 ? '↑' : '↓'} {Math.abs(trend)}%</div>}
  </div>
);

const EmptyState = ({ icon: Icon, title, message, action }) => (
  <div className="empty-state">
    <Icon className="empty-icon" />
    <h3>{title}</h3>
    <p>{message}</p>
    {action && <button className="btn-primary" onClick={action.onClick}>{action.label}</button>}
  </div>
);

const SimpleBarChart = ({ labels, data }) => {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return <div className="simple-bar-chart"><div className="chart-placeholder">Loading...</div></div>;
  if (!labels || !data || labels.length === 0) return <div className="empty-state"><p>No chart data</p></div>;
  const maxVal = Math.max(...data.flatMap(d => d.data), 1);
  return (
    <div className="simple-bar-chart">
      <div className="chart-bars">
        {labels.map((label, i) => (
          <div key={label} className="bar-group">
            <div className="bar-label">{label}</div>
            <div className="bars">
              {data.map((dataset, dIdx) => (
                <div 
                  key={dIdx} 
                  className="bar" 
                  style={{ 
                    height: `${(dataset.data[i] / maxVal) * 200}px`,
                    backgroundColor: dataset.backgroundColor 
                  }}
                  title={`${dataset.label}: ${dataset.data[i]}`}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="chart-legend">
        {data.map((d, i) => (
          <span key={i} className="legend-item" style={{ borderColor: d.backgroundColor }}>
            <span className="legend-color" style={{ backgroundColor: d.backgroundColor }}></span>
            {d.label}
          </span>
        ))}
      </div>
    </div>
  );
};

const SimpleDoughnutChart = ({ data, labels, colors }) => {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return <div className="simple-doughnut-chart"><div className="chart-placeholder">Loading...</div></div>;
  if (!data || data.length === 0) return <div className="empty-state"><p>No chart data</p></div>;
  const total = data.reduce((a, b) => a + b, 0);
  if (total === 0) return <div className="empty-state"><p>No chart data</p></div>;
  return (
    <div className="simple-doughnut-chart">
      <svg viewBox="0 0 200 200" className="doughnut-svg">
        <circle cx="100" cy="100" r="80" fill="none" stroke="#e5e7eb" strokeWidth="32" />
        {data.map((val, i) => {
          const percentage = val / total;
          const circumference = 2 * Math.PI * 80;
          const offset = circumference * (1 - percentage);
          let startAngle = -90;
          data.slice(0, i).forEach(v => { startAngle += (v / total) * 360; });
          return (
            <circle
              key={i}
              cx="100" cy="100" r="80"
              fill="none"
              stroke={colors[i]}
              strokeWidth="32"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              transform={`rotate(${startAngle} 100 100)`}
              strokeLinecap="round"
            />
          );
        })}
      </svg>
      <div className="doughnut-legend">
        {labels.map((label, i) => (
          <span key={i} className="legend-item" style={{ borderColor: colors[i] }}>
            <span className="legend-color" style={{ backgroundColor: colors[i] }}></span>
            {label}: {data[i]}
          </span>
        ))}
      </div>
    </div>
  );
};

const Modal = ({ isOpen, onClose, title, children, size = 'md' }) => {
  if (!isOpen) return null;
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className={`modal-container ${size}`} onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{title}</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  );
};

const ConfirmDialog = ({ isOpen, onClose, onConfirm, title, message, confirmText = 'Confirm', variant = 'danger' }) => (
  <Modal isOpen={isOpen} onClose={onClose} title={title} size="sm">
    <p>{message}</p>
    <div className="modal-actions">
      <button className="btn-secondary" onClick={onClose}>Cancel</button>
      <button className={`btn-${variant}`} onClick={onConfirm}>{confirmText}</button>
    </div>
  </Modal>
);

function App() {
  const [user, setUser] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [loading, setLoading] = useState(true);
  const [chores, setChores] = useState([]);
  const [allUsers, setAllUsers] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [redemptionRequests, setRedemptionRequests] = useState([]);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [newChore, setNewChore] = useState({ title: '', description: '', dueDate: '', earnings: '', assignee: '' });
  const [editingChore, setEditingChore] = useState(null);
  const [showAddChore, setShowAddChore] = useState(false);
  const [showAdminPanel, setShowAdminPanel] = useState(false);
  const [showRedemptionModal, setShowRedemptionModal] = useState(false);
  const [redemptionAmount, setRedemptionAmount] = useState('');
  const [confirmDialog, setConfirmDialog] = useState(null);
  const [selectedChild, setSelectedChild] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  logInfo('App initialized');

  useEffect(() => {
    logInfo('Setting up auth state listener');
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setLoading(true);
      if (currentUser) {
        logInfo('User signed in', { uid: currentUser.uid, email: currentUser.email });
        setUser(currentUser);
        try {
          const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
          if (userDoc.exists()) {
            const userData = userDoc.data();
            const storedRole = userData.role;
            logInfo('User document found', { uid: currentUser.uid, storedRole, userData });
            if (storedRole === 'parent') {
              setUserRole('parent');
              logInfo('Fetched parent role from Firestore', { uid: currentUser.uid });
            } else {
              logInfo('User has non-parent role in Firestore, checking if promotion needed', { uid: currentUser.uid, storedRole });
              const parentsQuerySnap = await getDocs(query(collection(db, 'users'), where('role', '==', 'parent')));
              const parentCount = parentsQuerySnap.size;
              logInfo(`Found ${parentCount} parents in system`, { parentCount });
              if (parentCount === 0) {
                await updateDoc(doc(db, 'users', currentUser.uid), { role: 'parent', updatedAt: new Date() });
                setUserRole('parent');
                logInfo('Promoted user to parent (no parents existed)', { uid: currentUser.uid });
              } else {
                setUserRole(storedRole);
                logInfo('Keeping stored role (parents exist in system)', { uid: currentUser.uid, role: storedRole });
              }
            }
          } else {
            logInfo('User document not found, checking if first user', { uid: currentUser.uid });
            const usersSnapshot = await getDocs(collection(db, 'users'));
            if (usersSnapshot.empty) {
              await setDoc(doc(db, 'users', currentUser.uid), {
                uid: currentUser.uid, displayName: currentUser.displayName || 'User',
                email: currentUser.email || '', photoURL: currentUser.photoURL || '',
                role: 'parent', createdAt: new Date(), balance: 0,
                lastChoreClaimed: null, lastChoreCompleted: null
              });
              setUserRole('parent');
              logInfo('Created new user document as parent (first user)', { uid: currentUser.uid });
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
                logInfo('Created new user document as parent (no parents existed)', { uid: currentUser.uid });
              } else {
                await setDoc(doc(db, 'users', currentUser.uid), {
                  uid: currentUser.uid, displayName: currentUser.displayName || 'User',
                  email: currentUser.email || '', photoURL: currentUser.photoURL || '',
                  role: 'child', createdAt: new Date(), balance: 0,
                  lastChoreClaimed: null, lastChoreCompleted: null
                });
                setUserRole('child');
                logInfo('Created new user document as child', { uid: currentUser.uid });
              }
            }
          }
        } catch (error) {
          logError('Error in auth state change', error);
        }
      } else {
        logInfo('User signed out');
        setUser(null);
        setUserRole(null);
        setChores([]);
        setAllUsers([]);
        setTransactions([]);
        setRedemptionRequests([]);
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const loadChores = () => {
    if (!user || userRole === null) {
      logInfo(user ? 'User role is unknown, skipping loadChores' : 'No user, skipping loadChores', { userId: user?.uid, userRole });
      return () => {};
    }
    logInfo('Loading chores', { tab: activeTab, userId: user.uid, userRole });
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
          q = query(collection(db, 'chores'), where('assignedTo', '!=', null), orderBy('assignedAt', 'desc'));
        } else {
          q = query(collection(db, 'chores'), where('assignedTo', '==', user.uid), orderBy('assignedAt', 'desc'));
        }
        break;
      case 'all-chores':
        if (userRole === 'parent') {
          q = query(collection(db, 'chores'), orderBy('createdAt', 'desc'));
        }
        break;
      default:
        q = query(collection(db, 'chores'));
    }
    logInfo('Executing query for chores', { query: q.toString() });
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedChores = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      logInfo(`Loaded ${fetchedChores.length} chores`, { tab: activeTab, count: fetchedChores.length });
      setChores(fetchedChores);
    }, (error) => logError('Error loading chores', error));
    return () => { logInfo('Unsubscribing from chores listener', { tab: activeTab }); unsubscribe(); };
  };

  useEffect(() => { logInfo('Tab changed', { tab: activeTab }); loadChores(); }, [activeTab, user, userRole]);

  const loadAllUsers = async () => {
    if (!user || userRole !== 'parent') return;
    try {
      const snapshot = await getDocs(collection(db, 'users'));
      const users = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setAllUsers(users);
    } catch (error) { logError('Error loading users', error); }
  };

  const loadTransactions = async () => {
    if (!user) return;
    try {
      const q = userRole === 'parent' 
        ? query(collection(db, 'transactions'), orderBy('createdAt', 'desc'))
        : query(collection(db, 'transactions'), where('userId', '==', user.uid), orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(q);
      const txs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setTransactions(txs);
    } catch (error) { logError('Error loading transactions', error); }
  };

  const loadRedemptionRequests = async () => {
    if (!user) return;
    try {
      const q = userRole === 'parent'
        ? query(collection(db, 'redemption_requests'), orderBy('createdAt', 'desc'))
        : query(collection(db, 'redemption_requests'), where('userId', '==', user.uid), orderBy('createdAt', 'desc'));
      const snapshot = await getDocs(q);
      const reqs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setRedemptionRequests(reqs);
    } catch (error) { logError('Error loading redemption requests', error); }
  };

  useEffect(() => {
    if (user && userRole === 'parent') {
      loadAllUsers();
      loadTransactions();
      loadRedemptionRequests();
    } else if (user) {
      loadTransactions();
      loadRedemptionRequests();
    }
  }, [user, userRole]);

  const handleSignInWithGoogle = async () => {
    logInfo('Initiating Google sign-in');
    try {
      await signInWithPopup(auth, googleProvider);
      logInfo('Google sign-in successful');
    } catch (error) { logError('Google sign-in failed', error); alert('Failed to sign in with Google. Please try again.'); }
  };

  const handleSignOut = () => { logInfo('User initiated sign out'); signOut(auth); };

  const handleClaimChore = async (choreId) => {
    if (!user || userRole !== 'child') { logError('Unauthorized attempt to claim chore', { userId: user?.uid, userRole, choreId }); return; }
    logInfo('User attempting to claim chore', { userId: user.uid, choreId });
    try {
      await updateDoc(doc(db, 'chores', choreId), { assignedTo: user.uid, assignedAt: new Date(), status: 'assigned' });
      await updateDoc(doc(db, 'users', user.uid), { lastChoreClaimed: new Date() });
      logInfo('Chore claimed successfully', { choreId, userId: user.uid });
    } catch (error) { logError('Error claiming chore', { choreId, userId: user.uid, error }); alert('Failed to claim chore. Please try again.'); }
  };

  const handleCompleteChore = async (choreId) => {
    if (!user) { logError('Unauthorized attempt to complete chore', { userId: user?.uid, choreId }); return; }
    logInfo('User attempting to complete chore', { userId: user.uid, choreId });
    try {
      await updateDoc(doc(db, 'chores', choreId), { status: 'pending_confirmation', completedAt: new Date() });
      await updateDoc(doc(db, 'users', user.uid), { lastChoreCompleted: new Date() });
      logInfo('Chore submitted for approval', { choreId, userId: user.uid });
      alert('Chore submitted for parent approval!');
    } catch (error) { logError('Error completing chore', { choreId, userId: user.uid, error }); alert('Failed to submit chore. Please try again.'); }
  };

  const handleConfirmChore = async (choreId, earnings) => {
    if (!user || userRole !== 'parent') { logError('Unauthorized attempt to confirm chore', { userId: user?.uid, userRole, choreId }); return; }
    logInfo('Parent confirming chore', { choreId, userId: user.uid });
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
      logInfo('Chore confirmed and credit added', { choreId, amount: chore.earnings, childId: chore.assignedTo });
      alert('Chore confirmed! Credit added to child account.');
    } catch (error) { logError('Error confirming chore', { choreId, error }); alert('Failed to confirm chore.'); }
  };

  const handleRejectChore = async (choreId) => {
    if (!user || userRole !== 'parent') return;
    logInfo('Parent rejecting chore', { choreId, userId: user.uid });
    try {
      await updateDoc(doc(db, 'chores', choreId), { status: 'assigned', completedAt: null });
      logInfo('Chore rejected, returned to assigned', { choreId });
      alert('Chore returned to child for rework.');
    } catch (error) { logError('Error rejecting chore', { choreId, error }); }
  };

  const handleDeleteChore = async (choreId) => {
    if (!user || userRole !== 'parent') { logError('Unauthorized attempt to delete chore', { userId: user?.uid, userRole, choreId }); return; }
    setConfirmDialog({ title: 'Delete Chore', message: 'Are you sure you want to delete this chore?', onConfirm: async () => {
      try { await deleteDoc(doc(db, 'chores', choreId)); logInfo('Chore deleted', { choreId }); } catch (error) { logError('Error deleting chore', { choreId, error }); }
    }});
  };

  const handleEditChore = (chore) => {
    setEditingChore(chore);
    setNewChore({ title: chore.title, description: chore.description || '', dueDate: chore.dueDate ? chore.dueDate.toDate().toISOString().split('T')[0] : '', earnings: chore.earnings || '', assignee: chore.assignedTo || '' });
    setShowAddChore(true);
    setActiveTab('add-chore');
  };

  const handleAddChore = async (e) => {
    e.preventDefault();
    if (!user || userRole !== 'parent') { logError('Unauthorized attempt to add chore', { userId: user?.uid, userRole }); return; }
    if (!newChore.title || !newChore.dueDate || !newChore.earnings) { alert('Please fill in all required fields'); return; }
    logInfo('Adding new chore', { userId: user.uid, newChore });
    try {
      const choreData = {
        title: newChore.title, description: newChore.description,
        dueDate: Timestamp.fromDate(new Date(newChore.dueDate)),
        earnings: parseFloat(newChore.earnings), assignee: newChore.assignee || null,
        assignedTo: newChore.assignee || null, assignedAt: newChore.assignee ? new Date() : null,
        status: newChore.assignee ? 'assigned' : 'open', createdAt: new Date(),
        createdBy: user.uid, penaltyAmount: 0
      };
      if (editingChore) {
        await updateDoc(doc(db, 'chores', editingChore.id), { ...choreData, updatedAt: new Date() });
        logInfo('Chore updated', { choreId: editingChore.id });
        setEditingChore(null);
      } else {
        const docRef = await addDoc(collection(db, 'chores'), choreData);
        logInfo('Chore added successfully', { choreId: docRef.id, addedBy: user.uid });
      }
      setNewChore({ title: '', description: '', dueDate: '', earnings: '', assignee: '' });
      setShowAddChore(false);
      setActiveTab('open-chores');
    } catch (error) { logError('Error adding chore', { error, newChore }); alert('Failed to add chore. Please try again.'); }
  };

  const handleAssignChore = async (choreId) => {
    if (!user || userRole !== 'parent') { logError('Unauthorized attempt to assign chore', { userId: user?.uid, userRole, choreId }); return; }
    const children = allUsers.filter(u => u.role === 'child');
    if (children.length === 0) { alert('No children in family yet'); return; }
    const assigneeId = prompt(`Enter child ID to assign:\n${children.map(c => `${c.displayName} (${c.id})`).join('\n')}`);
    if (!assigneeId) return;
    try {
      await updateDoc(doc(db, 'chores', choreId), { assignedTo: assigneeId, assignedAt: new Date(), status: 'assigned' });
      logInfo('Chore assigned successfully', { choreId, assigneeId, assignedBy: user.uid });
    } catch (error) { logError('Error assigning chore', { choreId, assigneeId, error }); alert('Failed to assign chore.'); }
  };

  const handleApplyPenalty = async (choreId, amount) => {
    if (!user || userRole !== 'parent') return;
    const penalty = parseFloat(prompt('Enter penalty amount:'));
    if (isNaN(penalty) || penalty <= 0) return;
    try {
      const choreRef = doc(db, 'chores', choreId);
      const choreSnap = await getDoc(choreRef);
      if (!choreSnap.exists()) return;
      const chore = choreSnap.data();
      await updateDoc(choreRef, { penaltyAmount: (chore.penaltyAmount || 0) + penalty, penaltyAppliedAt: new Date() });
      if (chore.assignedTo) {
        await updateDoc(doc(db, 'users', chore.assignedTo), { balance: increment(-penalty) });
        await addDoc(collection(db, 'transactions'), {
          userId: chore.assignedTo, type: 'penalty', amount: -penalty,
          description: `Penalty: ${chore.title}`, choreId, createdAt: new Date()
        });
      }
      logInfo('Penalty applied', { choreId, amount: penalty });
    } catch (error) { logError('Error applying penalty', { choreId, error }); }
  };

  const handleRequestRedemption = async () => {
    if (!user || userRole !== 'child') return;
    const amount = parseFloat(redemptionAmount);
    const userDoc = await getDoc(doc(db, 'users', user.uid));
    const balance = userDoc.data()?.balance || 0;
    if (isNaN(amount) || amount <= 0 || amount > balance) { alert('Invalid amount or insufficient balance'); return; }
    try {
      await addDoc(collection(db, 'redemption_requests'), {
        userId: user.uid, userName: user.displayName, amount, status: 'pending',
        createdAt: new Date()
      });
      setRedemptionAmount('');
      setShowRedemptionModal(false);
      logInfo('Redemption requested', { amount, userId: user.uid });
      alert('Redemption request sent to parent!');
    } catch (error) { logError('Error requesting redemption', { error }); }
  };

  const handleProcessRedemption = async (requestId, approve) => {
    if (!user || userRole !== 'parent') return;
    try {
      const reqRef = doc(db, 'redemption_requests', requestId);
      const reqSnap = await getDoc(reqRef);
      if (!reqSnap.exists()) return;
      const req = reqSnap.data();
      if (approve) {
        await updateDoc(doc(db, 'users', req.userId), { balance: increment(-req.amount) });
        await addDoc(collection(db, 'transactions'), {
          userId: req.userId, type: 'redemption', amount: -req.amount,
          description: `Redemption approved`, redemptionId: requestId, createdAt: new Date()
        });
        await updateDoc(reqRef, { status: 'approved', processedAt: new Date(), processedBy: user.uid });
        logInfo('Redemption approved', { requestId, amount: req.amount });
      } else {
        await updateDoc(reqRef, { status: 'rejected', processedAt: new Date(), processedBy: user.uid });
        logInfo('Redemption rejected', { requestId });
      }
      loadRedemptionRequests();
    } catch (error) { logError('Error processing redemption', { error }); }
  };

  const handleResetPassword = async (targetUid) => {
    alert('Password reset would use Firebase Admin SDK. For demo: User must use "Forgot Password" on sign-in page.');
  };

  const handlePromoteToParent = async (targetUid) => {
    setConfirmDialog({ title: 'Promote to Parent', message: 'Make this user a parent? They will get full admin access.', onConfirm: async () => {
      try { await updateDoc(doc(db, 'users', targetUid), { role: 'parent', updatedAt: new Date() }); loadAllUsers(); } catch (error) { logError('Error promoting user', error); }
    }});
  };

  const handleDemoteToChild = async (targetUid) => {
    setConfirmDialog({ title: 'Demote to Child', message: 'Change this parent to child? They will lose admin access.', onConfirm: async () => {
      try { await updateDoc(doc(db, 'users', targetUid), { role: 'child', updatedAt: new Date() }); loadAllUsers(); } catch (error) { logError('Error demoting user', error); }
    }});
  };

  // Dashboard data for parent
  const dashboardStats = useMemo(() => {
    if (userRole !== 'parent') return null;
    const kids = allUsers.filter(u => u.role === 'child');
    const allChoresList = chores;
    const stats = kids.map(kid => {
      const kidChores = allChoresList.filter(c => c.assignedTo === kid.id);
      return {
        kid, total: kidChores.length,
        open: kidChores.filter(c => c.status === 'open').length,
        assigned: kidChores.filter(c => c.status === 'assigned').length,
        pending: kidChores.filter(c => c.status === 'pending_confirmation').length,
        completed: kidChores.filter(c => c.status === 'completed').length,
        overdue: kidChores.filter(c => c.status === 'overdue' || (c.dueDate && c.dueDate.toDate() < new Date() && c.status !== 'completed')).length,
        balance: kid.balance || 0
      };
    });
    return { kids: stats, totalChores: allChoresList.length };
  }, [userRole, allUsers, chores]);

  const filteredChores = useMemo(() => {
    let result = chores;
    if (searchQuery) {
      result = result.filter(c => c.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
        (c.description && c.description.toLowerCase().includes(searchQuery.toLowerCase())));
    }
    if (filterStatus !== 'all') {
      result = result.filter(c => c.status === filterStatus);
    }
    return result;
  }, [chores, searchQuery, filterStatus]);

  if (loading) return <div className="loading-screen"><div className="spinner"></div><p>Loading HomeChores...</p></div>;

  if (!user) {
    return (
      <div className="App landing">
        <div className="landing-content">
          <div className="logo"><Crown className="logo-icon" /><span>HomeChores</span></div>
          <p className="tagline">Family Chore Management Made Fun & Rewarding</p>
          <div className="features">
            <div className="feature"><Star /><span>Earn Rewards</span></div>
            <div className="feature"><Gift /><span>Complete Chores</span></div>
            <div className="feature"><PiggyBank /><span>Save & Spend</span></div>
            <div className="feature"><Trophy /><span>Track Progress</span></div>
          </div>
          <button className="btn-google" onClick={handleSignInWithGoogle}>
            <svg className="google-icon" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/></svg>
            Sign in with Google
          </button>
        </div>
      </div>
    );
  }

  const tabs = userRole === 'parent' 
    ? [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'my-chores', label: 'My Chores', icon: ClipboardList },
        { id: 'open-chores', label: 'Open Chores', icon: PlusCircle },
        { id: 'assigned-chores', label: 'Assigned', icon: UserCheck },
        { id: 'all-chores', label: 'All Chores', icon: ListTodo },
        { id: 'add-chore', label: 'Add Chore', icon: PlusCircle },
        { id: 'kids', label: 'Kids', icon: Users },
        { id: 'admin', label: 'Admin', icon: Settings }
      ]
    : [
        { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
        { id: 'my-chores', label: 'My Chores', icon: ClipboardList },
        { id: 'open-chores', label: 'Available', icon: PlusCircle },
        { id: 'assigned-chores', label: 'My Tasks', icon: UserCheck },
        { id: 'account', label: 'My Account', icon: PiggyBank }
      ];

  return (
    <div className="App">
      <header className="App-header">
        <div className="header-left">
          <h1><Crown className="header-icon" /> HomeChores</h1>
        </div>
        <div className="header-center">
          <p className="welcome">Welcome, {user.displayName || 'User'} <span className={`role-badge ${userRole}`}>{userRole === 'parent' ? '👑 Parent' : '👶 Child'}</span></p>
        </div>
        <div className="header-right">
          {userRole === 'child' && (
            <div className="balance-display">
              <PiggyBank /><span className="balance-amount">{formatCurrency(allUsers.find(u => u.id === user.uid)?.balance || 0)}</span>
            </div>
          )}
          <button className="btn-signout" onClick={handleSignOut}><LogOut /> Sign Out</button>
        </div>
      </header>

      <nav className="tab-nav" role="tablist">
        {tabs.map(tab => (
          <button key={tab.id} role="tab" aria-selected={activeTab === tab.id}
            className={`tab-btn ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => { setActiveTab(tab.id); setSearchQuery(''); setFilterStatus('all'); }}>
            <tab.icon className="tab-icon" /> {tab.label}
          </button>
        ))}
      </nav>

      <main className="main-content">
        {activeTab === 'dashboard' && <Dashboard user={user} userRole={userRole} stats={dashboardStats} allUsers={allUsers} chores={chores} />}
        
        {activeTab === 'my-chores' && <ChoreList 
          chores={filteredChores} userRole={userRole} currentUser={user}
          onClaim={handleClaimChore} onComplete={handleCompleteChore}
          onEdit={handleEditChore} onDelete={handleDeleteChore}
          onAssign={handleAssignChore} onConfirm={handleConfirmChore}
          onReject={handleRejectChore} onPenalty={handleApplyPenalty}
          activeTab={activeTab} />}

        {activeTab === 'open-chores' && <ChoreList 
          chores={filteredChores} userRole={userRole} currentUser={user}
          onClaim={handleClaimChore} onComplete={handleCompleteChore}
          onEdit={handleEditChore} onDelete={handleDeleteChore}
          onAssign={handleAssignChore} onConfirm={handleConfirmChore}
          onReject={handleRejectChore} onPenalty={handleApplyPenalty}
          activeTab={activeTab} />}

        {activeTab === 'assigned-chores' && <ChoreList 
          chores={filteredChores} userRole={userRole} currentUser={user}
          onClaim={handleClaimChore} onComplete={handleCompleteChore}
          onEdit={handleEditChore} onDelete={handleDeleteChore}
          onAssign={handleAssignChore} onConfirm={handleConfirmChore}
          onReject={handleRejectChore} onPenalty={handleApplyPenalty}
          activeTab={activeTab} />}

        {activeTab === 'all-chores' && userRole === 'parent' && <ChoreList 
          chores={filteredChores} userRole={userRole} currentUser={user}
          onClaim={handleClaimChore} onComplete={handleCompleteChore}
          onEdit={handleEditChore} onDelete={handleDeleteChore}
          onAssign={handleAssignChore} onConfirm={handleConfirmChore}
          onReject={handleRejectChore} onPenalty={handleApplyPenalty}
          activeTab={activeTab} />}

        {activeTab === 'add-chore' && <AddChoreForm 
          newChore={newChore} setNewChore={setNewChore}
          onSubmit={handleAddChore} onCancel={() => { setShowAddChore(false); setEditingChore(null); setActiveTab('open-chores'); }}
          editingChore={editingChore} children={allUsers.filter(u => u.role === 'child')} />}

        {activeTab === 'kids' && userRole === 'parent' && <KidsManagement 
          kids={allUsers.filter(u => u.role === 'child')} 
          onResetPassword={handleResetPassword}
          onPromote={handlePromoteToParent}
          onDemote={handleDemoteToChild}
          onViewDetails={setSelectedChild} />}

        {activeTab === 'admin' && userRole === 'parent' && <AdminPanel 
          users={allUsers} 
          onResetPassword={handleResetPassword}
          onPromote={handlePromoteToParent}
          onDemote={handleDemoteToChild} />}

        {activeTab === 'account' && userRole === 'child' && <AccountPage 
          user={user} transactions={transactions} redemptionRequests={redemptionRequests}
          balance={allUsers.find(u => u.id === user.uid)?.balance || 0}
          onRequestRedemption={handleRequestRedemption}
          redemptionAmount={redemptionAmount} setRedemptionAmount={setRedemptionAmount}
          showRedemptionModal={showRedemptionModal} setShowRedemptionModal={setShowRedemptionModal} />}
      </main>

      <ConfirmDialog 
        isOpen={!!confirmDialog} onClose={() => setConfirmDialog(null)}
        title={confirmDialog?.title} message={confirmDialog?.message}
        onConfirm={async () => { await confirmDialog?.onConfirm(); setConfirmDialog(null); }}
        confirmText={confirmDialog?.confirmText} variant={confirmDialog?.variant} />

      <Modal isOpen={showRedemptionModal} onClose={() => setShowRedemptionModal(false)} title="Request Redemption" size="sm">
        <p>Current Balance: {formatCurrency(allUsers.find(u => u.id === user.uid)?.balance || 0)}</p>
        <input type="number" step="0.01" min="1" placeholder="Amount to redeem" 
          value={redemptionAmount} onChange={e => setRedemptionAmount(e.target.value)} className="modal-input" />
        <div className="modal-actions">
          <button className="btn-secondary" onClick={() => setShowRedemptionModal(false)}>Cancel</button>
          <button className="btn-primary" onClick={handleRequestRedemption}>Request</button>
        </div>
      </Modal>
    </div>
  );
}

const Dashboard = ({ user, userRole, stats, allUsers, chores }) => {
  if (userRole === 'parent' && stats) {
    const totalBalance = stats.kids.reduce((sum, k) => sum + k.balance, 0);
    const pendingApprovals = chores.filter(c => c.status === 'pending_confirmation').length;
    const totalChores = stats.totalChores;
    const completionRate = totalChores > 0 ? Math.round((chores.filter(c => c.status === 'completed').length / totalChores) * 100) : 0;
    
const chartData = {
      labels: stats.kids.map(k => k.kid.displayName),
      datasets: [{
        label: 'Open', data: stats.kids.map(k => k.open), backgroundColor: '#f59e0b',
      }, { label: 'Assigned', data: stats.kids.map(k => k.assigned), backgroundColor: '#3b82f6',
      }, { label: 'Pending', data: stats.kids.map(k => k.pending), backgroundColor: '#f97316',
      }, { label: 'Completed', data: stats.kids.map(k => k.completed), backgroundColor: '#22c55e',
      }, { label: 'Overdue', data: stats.kids.map(k => k.overdue), backgroundColor: '#ef4444',
      }]
    };

    return (
      <div className="dashboard">
        <div className="stats-grid">
          <StatCard icon={Users} label="Kids" value={stats.kids.length} />
          <StatCard icon={ClipboardList} label="Total Chores" value={totalChores} />
          <StatCard icon={Clock} label="Pending Approval" value={pendingApprovals} color="warning" />
          <StatCard icon={CheckCircle} label="Completion Rate" value={`${completionRate}%`} color="success" />
          <StatCard icon={PiggyBank} label="Total Balance" value={formatCurrency(totalBalance)} color="primary" />
          <StatCard icon={DollarSign} label="Avg per Kid" value={stats.kids.length ? formatCurrency(totalBalance / stats.kids.length) : '$0'} />
        </div>
        <div className="chart-container">
          <h2><BarChart2 className="section-icon" /> Chores by Status per Kid</h2>
          <SimpleBarChart 
            labels={stats.kids.map(k => k.kid.displayName)}
            data={[
              { label: 'Open', data: stats.kids.map(k => k.open), backgroundColor: '#f59e0b' },
              { label: 'Assigned', data: stats.kids.map(k => k.assigned), backgroundColor: '#3b82f6' },
              { label: 'Pending', data: stats.kids.map(k => k.pending), backgroundColor: '#f97316' },
              { label: 'Completed', data: stats.kids.map(k => k.completed), backgroundColor: '#22c55e' },
              { label: 'Overdue', data: stats.kids.map(k => k.overdue), backgroundColor: '#ef4444' }
            ]}
          />
        </div>
        <div className="kids-summary">
          <h2><Users className="section-icon" /> Kids Overview</h2>
          <div className="kids-grid">
            {stats.kids.map(({ kid, ...s }) => (
              <div key={kid.id} className="kid-card">
                <div className="kid-header">
                  <div className="kid-avatar">{kid.displayName?.[0]?.toUpperCase()}</div>
                  <div><strong>{kid.displayName}</strong> <span className="kid-balance">{formatCurrency(s.balance)}</span></div>
                </div>
                <div className="kid-stats">
                  <span className="stat open">Open: {s.open}</span>
                  <span className="stat assigned">Assigned: {s.assigned}</span>
                  <span className="stat pending">Pending: {s.pending}</span>
                  <span className="stat completed">Done: {s.completed}</span>
                  <span className="stat overdue">Overdue: {s.overdue}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }
  
  // Child dashboard
  const myChores = chores.filter(c => c.assignedTo === user.uid);
  const myCompleted = myChores.filter(c => c.status === 'completed').length;
  const myPending = myChores.filter(c => c.status === 'pending_confirmation').length;
  const myAssigned = myChores.filter(c => c.status === 'assigned').length;
  const myBalance = allUsers.find(u => u.id === user.uid)?.balance || 0;
  const myEarnings = allUsers.filter(u => u.id === user.uid).flatMap(u => u.transactions || []).filter(t => t.type === 'chore_completion').reduce((sum, t) => sum + t.amount, 0);

  return (
    <div className="dashboard">
      <div className="stats-grid">
        <StatCard icon={PiggyBank} label="My Balance" value={formatCurrency(myBalance)} color="primary" />
        <StatCard icon={Gift} label="Total Earned" value={formatCurrency(myEarnings)} color="success" />
        <StatCard icon={ClipboardList} label="Assigned Tasks" value={myAssigned} color="info" />
        <StatCard icon={Clock} label="Pending Approval" value={myPending} color="warning" />
        <StatCard icon={CheckCircle} label="Completed" value={myCompleted} color="success" />
        <StatCard icon={Star} label="Available Chores" value={chores.filter(c => c.status === 'open' && !c.assignedTo).length} />
      </div>
      <div className="chart-container">
        <h2><PieChart className="section-icon" /> My Chore Status</h2>
        <SimpleDoughnutChart 
          data={[myAssigned, myPending, myCompleted]}
          labels={['Assigned', 'Pending Approval', 'Completed']}
          colors={['#3b82f6', '#f97316', '#22c55e']}
        />
      </div>
    </div>
  );
};

const ChoreList = ({ chores, userRole, currentUser, onClaim, onComplete, onEdit, onDelete, onAssign, onConfirm, onReject, onPenalty, activeTab }) => {
  if (!chores || chores.length === 0) {
    return (
      <div className="empty-state">
        <ClipboardList className="empty-icon" />
        <h3>No chores found</h3>
        <p>{activeTab === 'open-chores' ? 'All caught up! No open chores available.' : activeTab === 'my-chores' ? 'No chores assigned to you yet.' : 'No chores in this view.'}</p>
      </div>
    );
  }
  return (
    <div className="chore-list">
      {chores.map(chore => (
        <div key={chore.id} className="chore-card">
          <div className="chore-header">
            <div className="chore-title-row">
              <h3>{chore.title}</h3>
              <span className={`status-badge ${chore.status}`}>{getStatusIcon(chore.status)} {getStatusLabel(chore.status)}</span>
            </div>
            <div className="chore-meta">
              <span><Calendar className="meta-icon" /> Due: {formatDate(chore.dueDate)}</span>
              <span><DollarSign className="meta-icon" /> {formatCurrency(chore.earnings || 0)}</span>
              {chore.assignedTo && <span><User className="meta-icon" /> Assigned</span>}
            </div>
          </div>
          {chore.description && <p className="chore-description">{chore.description}</p>}
          <div className="chore-actions">
            {userRole === 'child' && chore.status === 'open' && !chore.assignedTo && (
              <button className="btn-claim" onClick={() => onClaim(chore.id)}><ArrowRight /> Claim</button>
            )}
            {userRole === 'child' && chore.assignedTo === currentUser?.uid && chore.status === 'assigned' && (
              <button className="btn-complete" onClick={() => onComplete(chore.id)}><CheckCircle /> Submit for Approval</button>
            )}
            {userRole === 'child' && chore.assignedTo === currentUser?.uid && chore.status === 'pending_confirmation' && (
              <span className="pending-badge"><AlertCircle /> Waiting for parent approval...</span>
            )}
            {userRole === 'parent' && (
              <>
                {chore.status === 'pending_confirmation' && (
                  <>
                    <button className="btn-approve" onClick={() => onConfirm(chore.id, chore.earnings)}><CheckCircle /> Approve</button>
                    <button className="btn-reject" onClick={() => onReject(chore.id)}><XCircle /> Reject</button>
                  </>
                )}
                {chore.status !== 'completed' && (
                  <>
                    <button className="btn-edit" onClick={() => onEdit(chore)}><Edit2 /> Edit</button>
                    <button className="btn-assign" onClick={() => onAssign(chore.id)}><UserPlus /> Reassign</button>
                    <button className="btn-penalty" onClick={() => onPenalty(chore.id)}><Zap /> Penalty</button>
                    <button className="btn-delete" onClick={() => onDelete(chore.id)}><Trash2 /> Delete</button>
                  </>
                )}
              </>
            )}
          </div>
        </div>
      ))}
    </div>
  );
};

const AddChoreForm = ({ newChore, setNewChore, onSubmit, onCancel, editingChore, children }) => (
  <div className="form-container">
    <h2><PlusCircle className="section-icon" /> {editingChore ? 'Edit Chore' : 'Add New Chore'}</h2>
    <form onSubmit={onSubmit} className="chore-form">
      <div className="form-group"><label>Title *</label><input type="text" name="title" value={newChore.title} onChange={e => setNewChore({...newChore, title: e.target.value})} required /></div>
      <div className="form-group"><label>Description</label><textarea name="description" value={newChore.description} onChange={e => setNewChore({...newChore, description: e.target.value})} rows="3" /></div>
      <div className="form-row">
        <div className="form-group"><label>Due Date *</label><input type="date" name="dueDate" value={newChore.dueDate} onChange={e => setNewChore({...newChore, dueDate: e.target.value})} required min={new Date().toISOString().split('T')[0]} /></div>
        <div className="form-group"><label>Reward ($) *</label><input type="number" step="0.01" min="0" name="earnings" value={newChore.earnings} onChange={e => setNewChore({...newChore, earnings: e.target.value})} required /></div>
      </div>
      <div className="form-group">
        <label>Assign to (optional)</label>
        <select name="assignee" value={newChore.assignee} onChange={e => setNewChore({...newChore, assignee: e.target.value})}>
          <option value="">Leave open for anyone to claim</option>
          {children.map(child => <option key={child.id} value={child.id}>{child.displayName}</option>)}
        </select>
      </div>
      <div className="form-actions">
        <button type="button" className="btn-secondary" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn-primary">{editingChore ? 'Update Chore' : 'Add Chore'}</button>
      </div>
    </form>
  </div>
);

const KidsManagement = ({ kids, onResetPassword, onPromote, onDemote, onViewDetails }) => (
  <div className="form-container">
    <h2><Users className="section-icon" /> Kids Management</h2>
    {kids.length === 0 ? (
      <EmptyState icon={UserPlus} title="No kids yet" message="Kids will appear here after they sign in with Google." />
    ) : (
      <div className="kids-table">
        {kids.map(kid => (
          <div key={kid.id} className="kid-row">
            <div className="kid-info">
              <div className="kid-avatar">{kid.displayName?.[0]?.toUpperCase()}</div>
              <div><strong>{kid.displayName}</strong> <span className="kid-email">{kid.email}</span></div>
            </div>
            <div className="kid-balance">{formatCurrency(kid.balance || 0)}</div>
            <div className="kid-actions">
              <button className="btn-icon" onClick={() => onViewDetails(kid)} title="View Details"><Eye /></button>
              <button className="btn-icon" onClick={() => onResetPassword(kid.id)} title="Reset Password"><Key /></button>
            </div>
          </div>
        ))}
      </div>
    )}
  </div>
);

const AdminPanel = ({ users, onResetPassword, onPromote, onDemote }) => (
  <div className="form-container">
    <h2><Settings className="section-icon" /> Admin Panel</h2>
    <div className="admin-section">
      <h3>Family Members</h3>
      <div className="admin-table">
        {users.map(u => (
          <div key={u.id} className="admin-row">
            <div className="user-info">
              <div className="user-avatar">{u.displayName?.[0]?.toUpperCase()}</div>
              <div><strong>{u.displayName}</strong> <span className="user-email">{u.email}</span></div>
            </div>
            <span className={`role-badge ${u.role}`}>{u.role === 'parent' ? '👑 Parent' : '👶 Child'}</span>
            <span className="user-balance">{formatCurrency(u.balance || 0)}</span>
            <div className="admin-actions">
              {u.role === 'child' && <button className="btn-icon" onClick={() => onPromote(u.id)} title="Promote to Parent"><Crown /></button>}
              {u.role === 'parent' && users.filter(x => x.role === 'parent').length > 1 && <button className="btn-icon" onClick={() => onDemote(u.id)} title="Demote to Child"><UserMinus /></button>}
              <button className="btn-icon" onClick={() => onResetPassword(u.id)} title="Reset Password"><Key /></button>
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

const AccountPage = ({ user, transactions, redemptionRequests, balance, onRequestRedemption, redemptionAmount, setRedemptionAmount, showRedemptionModal, setShowRedemptionModal }) => (
  <div className="form-container">
    <div className="account-header">
      <div className="balance-card">
        <PiggyBank className="balance-icon" />
        <div><span className="balance-label">Current Balance</span><span className="balance-amount-large">{formatCurrency(balance)}</span></div>
      </div>
      <button className="btn-primary" onClick={() => setShowRedemptionModal(true)}><ArrowDownLeft /> Redeem</button>
    </div>
    
    <div className="account-tabs">
      <button className="account-tab">Transactions</button>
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
            <span className={`tx-amount ${tx.amount >= 0 ? 'positive' : 'negative'}`}>{tx.amount >= 0 ? '+' : ''}{formatCurrency(tx.amount)}</span>
          </div>
        ))
      )}
    </div>
  </div>
);

export default App;