import React, { useState, useMemo, useEffect } from 'react';
import { auth, db } from './firebase';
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
import { googleProvider } from './firebase';
import {
  LayoutDashboard, Users, DollarSign, CreditCard, PiggyBank,
  PlusCircle, CheckCircle, Clock, AlertCircle, XCircle,
  ArrowRight, RotateCcw, Edit2, Trash2, UserPlus,
  BarChart2, PieChart, Activity, Home, Settings,
  ChevronDown, ChevronUp, Bell,
  Coins, History, ArrowUpRight, ArrowDownLeft, Crown,
  Star, Trophy, Gift, Heart, Smile, Zap,
  Calendar, User, UserCheck, ListTodo, ClipboardList, Eye, Key, UserMinus, UserMinus2, LogOut
} from 'lucide-react';

import { AuthProvider, useAuth } from './features/auth/AuthProvider';
import { LandingPage } from './features/auth/LandingPage';
import { useChores } from './features/chores/useChores';
import { ChoreList, AddChoreForm } from './features/chores';
import { Dashboard } from './features/dashboard/Dashboard';
import { KidsManagement, AdminPanel } from './features/users/UserManagement';
import { AccountPage } from './features/transactions/AccountPage';
import { useUsers } from './features/users/useUsers';
import { useTransactions, useRedemptionRequests } from './features/transactions/useTransactions';
import { ConfirmDialog, Modal } from './shared/components/Modal';
import { Header } from './shared/components/Header';
import { TabNavigation } from "./shared/components/TabNavigation";
import { formatCurrency, formatDate } from './shared/utils/formatters';
import { getStatusIcon, getStatusLabel } from './shared/utils/status';

const logInfo = (message, data = null) => {
  console.info(`[HomeChores] ${message}`, data || '');
};

const logError = (message, error) => {
  console.error(`[HomeChores] ${message}`, error);
};

function AppContent() {
  const { user, userRole, loading, authError, retryAuth, signInWithGoogle, handleSignOut } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [newChore, setNewChore] = useState({ title: '', description: '', dueDate: '', earnings: '', assignee: '' });
  const [editingChore, setEditingChore] = useState(null);
  const [showAddChore, setShowAddChore] = useState(false);
  const [showRedemptionModal, setShowRedemptionModal] = useState(false);
  const [redemptionAmount, setRedemptionAmount] = useState('');
  const [confirmDialog, setConfirmDialog] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');

  const { allUsers, loadAllUsers, handleResetPassword, handlePromoteToParent, handleDemoteToChild } = useUsers({ user, userRole });
  const { chores, error, handleClaimChore, handleCompleteChore, handleConfirmChore, handleRejectChore, handleDeleteChore, handleAddChore, handleUpdateChore, handleAssignChore, handleApplyPenalty } = useChores({ user, userRole, activeTab });
  const { transactions } = useTransactions({ user, userRole });
  const { redemptionRequests, handleRequestRedemption, handleProcessRedemption } = useRedemptionRequests({ user, userRole });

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
        overdue: kidChores.filter(c => c.status === 'overdue' || (c.dueDate && c.dueDate.toDate && c.dueDate.toDate() < new Date() && c.status !== 'completed')).length,
        balance: kid.balance || 0
      };
    });
    return { kids: stats, totalChores: allChoresList.length };
  }, [userRole, allUsers, chores]);

  const handleAddChoreSubmit = async (e) => {
    e.preventDefault();
    if (!newChore.title || !newChore.dueDate || !newChore.earnings) { 
      alert('Please fill in all required fields'); 
      return; 
    }
    try {
      if (editingChore) {
        await handleUpdateChore(editingChore.id, newChore);
      } else {
        await handleAddChore(newChore);
      }
      setNewChore({ title: '', description: '', dueDate: '', earnings: '', assignee: '' });
      setShowAddChore(false);
      setEditingChore(null);
      setActiveTab('open-chores');
    } catch (error) {
      logError('Error adding/updating chore', error);
      alert('Failed to save chore. Please try again.');
    }
  };

  const handleEditChore = (chore) => {
    setEditingChore(chore);
    setNewChore({ 
      title: chore.title, 
      description: chore.description || '', 
      dueDate: chore.dueDate ? chore.dueDate.toDate().toISOString().split('T')[0] : '', 
      earnings: chore.earnings || '', 
      assignee: chore.assignedTo || '' 
    });
    setShowAddChore(true);
    setActiveTab('add-chore');
  };

  const handleRequestRedemptionWrapper = async () => {
    const amount = parseFloat(redemptionAmount);
    const userDoc = await getDoc(doc(db, 'users', user.uid));
    const balance = userDoc.data()?.balance || 0;
    if (isNaN(amount) || amount <= 0 || amount > balance) { 
      alert('Invalid amount or insufficient balance'); 
      return; 
    }
    try {
      await handleRequestRedemption(amount, user);
      setRedemptionAmount('');
      setShowRedemptionModal(false);
      alert('Redemption request sent to parent!');
    } catch (error) {
      logError('Error requesting redemption', error);
    }
  };

  const handleProcessRedemptionWrapper = async (requestId, approve) => {
    try {
      await handleProcessRedemption(requestId, approve);
    } catch (error) {
      logError('Error processing redemption', error);
    }
  };

  if (loading) return <div className="loading-screen"><div className="spinner"></div><p>Loading HomeChores...</p></div>;

  if (!user) {
    return <LandingPage onSignIn={signInWithGoogle} />;
  }

  if (authError && !userRole) {
    return (
      <div className="App">
        <div className="error-screen">
          <h2>Unable to load your profile</h2>
          <p>{authError}</p>
          <div className="error-actions">
            <button className="btn-primary" onClick={retryAuth}>Retry</button>
            <button className="btn-secondary" onClick={handleSignOut}>Sign Out</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="App">
      <Header 
        user={user} 
        userRole={userRole} 
        balance={allUsers.find(u => u.id === user.uid)?.balance || 0} 
        onSignOut={handleSignOut} 
      />

      <TabNavigation
        activeTab={activeTab}
        userRole={userRole}
        onTabChange={(tabId) => {
          setActiveTab(tabId);
          setSearchQuery("");
          setFilterStatus("all");
        }}
        onSearchChange={setSearchQuery}
        onFilterChange={setFilterStatus}
        searchQuery={searchQuery}
        filterStatus={filterStatus}
      />
      <main className="main-content">
        {activeTab === 'dashboard' && <Dashboard user={user} userRole={userRole} stats={dashboardStats} allUsers={allUsers} chores={chores} />}
        
        {activeTab === 'my-chores' && <ChoreList 
          chores={filteredChores} userRole={userRole} currentUser={user}
          onClaim={handleClaimChore} onComplete={handleCompleteChore}
          onEdit={handleEditChore} onDelete={handleDeleteChore}
          onAssign={handleAssignChore} onConfirm={handleConfirmChore}
          onReject={handleRejectChore} onPenalty={handleApplyPenalty}
          activeTab={activeTab} error={error} />}

        {activeTab === 'open-chores' && <ChoreList 
          chores={filteredChores} userRole={userRole} currentUser={user}
          onClaim={handleClaimChore} onComplete={handleCompleteChore}
          onEdit={handleEditChore} onDelete={handleDeleteChore}
          onAssign={handleAssignChore} onConfirm={handleConfirmChore}
          onReject={handleRejectChore} onPenalty={handleApplyPenalty}
          activeTab={activeTab} error={error} />}

        {activeTab === 'assigned-chores' && <ChoreList 
          chores={filteredChores} userRole={userRole} currentUser={user}
          onClaim={handleClaimChore} onComplete={handleCompleteChore}
          onEdit={handleEditChore} onDelete={handleDeleteChore}
          onAssign={handleAssignChore} onConfirm={handleConfirmChore}
          onReject={handleRejectChore} onPenalty={handleApplyPenalty}
          activeTab={activeTab} error={error} />}

        {activeTab === 'all-chores' && userRole === 'parent' && <ChoreList 
          chores={filteredChores} userRole={userRole} currentUser={user}
          onClaim={handleClaimChore} onComplete={handleCompleteChore}
          onEdit={handleEditChore} onDelete={handleDeleteChore}
          onAssign={handleAssignChore} onConfirm={handleConfirmChore}
          onReject={handleRejectChore} onPenalty={handleApplyPenalty}
          activeTab={activeTab} error={error} />}

        {activeTab === 'add-chore' && <AddChoreForm 
          newChore={newChore} setNewChore={setNewChore}
          onSubmit={handleAddChoreSubmit} onCancel={() => { setShowAddChore(false); setEditingChore(null); setActiveTab('open-chores'); }}
          editingChore={editingChore} children={allUsers.filter(u => u.role === 'child')} />}

        {activeTab === 'kids' && userRole === 'parent' && <KidsManagement 
          kids={allUsers.filter(u => u.role === 'child')} 
          onResetPassword={handleResetPassword}
          onPromote={handlePromoteToParent}
          onDemote={handleDemoteToChild}
          onViewDetails={() => {}} />}

        {activeTab === 'admin' && userRole === 'parent' && <AdminPanel 
          users={allUsers} 
          onResetPassword={handleResetPassword}
          onPromote={handlePromoteToParent}
          onDemote={handleDemoteToChild} />}

        {activeTab === 'account' && userRole === 'child' && <AccountPage 
          user={user} transactions={transactions} redemptionRequests={redemptionRequests}
          balance={allUsers.find(u => u.id === user.uid)?.balance || 0}
          onRequestRedemption={handleRequestRedemptionWrapper}
          redemptionAmount={redemptionAmount} setRedemptionAmount={setRedemptionAmount}
          showRedemptionModal={showRedemptionModal} setShowRedemptionModal={setShowRedemptionModal} />}
      </main>

      <ConfirmDialog 
        isOpen={!!confirmDialog} onClose={() => setConfirmDialog(null)}
        title={confirmDialog?.title} message={confirmDialog?.message}
        onConfirm={async () => { await confirmDialog?.onConfirm(); setConfirmDialog(null); }}
      />

      <Modal isOpen={showRedemptionModal} onClose={() => setShowRedemptionModal(false)} title="Request Redemption" size="sm">
        <p>Current Balance: {formatCurrency(allUsers.find(u => u.id === user.uid)?.balance || 0)}</p>
        <input type="number" step="0.01" min="1" placeholder="Amount to redeem" 
          value={redemptionAmount} onChange={e => setRedemptionAmount(e.target.value)} className="modal-input" />
        <div className="modal-actions">
          <button className="btn-secondary" onClick={() => setShowRedemptionModal(false)}>Cancel</button>
          <button className="btn-primary" onClick={handleRequestRedemptionWrapper}>Request</button>
        </div>
      </Modal>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
