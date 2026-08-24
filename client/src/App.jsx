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
  PlusCircle, CheckCircle, Circle, Clock, AlertCircle, XCircle,
  ArrowRight, RotateCcw, Edit2, Trash2, UserPlus,
  BarChart2, PieChart, Activity, Home, Settings,
  ChevronDown, ChevronUp, Bell,
  Coins, History, ArrowUpRight, ArrowDownLeft, Crown,
  Star, Trophy, Gift, Heart, Smile, Zap,
  Calendar, User, UserCheck, ListTodo, ClipboardList, Eye, Key, UserMinus, UserMinus2, LogOut
} from 'lucide-react';

import { AuthProvider, useAuth } from './features/auth/AuthProvider';
import { LandingPage } from './features/auth/LandingPage';
import { RoleSelection } from './features/auth/RoleSelection';
import { useChores } from './features/chores/useChores';
import { useChoreSuggestions } from './features/chores/useChoreSuggestions';
import { ChoreList, AddChoreForm } from './features/chores';
import { Dashboard } from './features/dashboard/Dashboard';
import { AdminPanel, RedemptionRequestsPage } from './features/users/UserManagement';
import { AccountPage } from './features/transactions/AccountPage';
import { useUsers } from './features/users/useUsers';
import { useTransactions, useRedemptionRequests } from './features/transactions/useTransactions';
import { ConfirmDialog, Modal } from './shared/components/Modal';
import { Header } from './shared/components/Header';
import { TabNavigation } from "./shared/components/TabNavigation";
import { formatCurrency } from './shared/utils/formatters';
import { getStatusIcon, getStatusLabel } from './shared/utils/status';

const logInfo = (message, data = null) => {
  console.info(`[HomeChores] ${message}`, data || '');
};

const logError = (message, error) => {
  console.error(`[HomeChores] ${message}`, error);
};

function AppContent() {
  const { user, userRole, loading, authError, retryAuth, signInWithGoogle, handleSignOut, completeRoleSelection } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [newChore, setNewChore] = useState({ title: '', description: '', dueDate: '', earnings: '', assignee: '', durationMin: '' });
  const [editingChore, setEditingChore] = useState(null);
  const [showAddChore, setShowAddChore] = useState(false);
  const [showRedemptionModal, setShowRedemptionModal] = useState(false);
  const [redemptionAmount, setRedemptionAmount] = useState('');
  const [confirmDialog, setConfirmDialog] = useState(null);
  const handleUnassignWrapper = (choreId) => {
    setConfirmDialog({
      title: 'Drop Chore',
      message: 'Are you sure you want to drop this chore? It will return to the available pool.',
      onConfirm: async () => {
        try {
          await handleUnassignChore(choreId);
        } catch (error) {
          logError('Error unassigning chore', error);
          alert('Failed to drop chore. Please try again.');
        }
      }
    });
  };
  const [searchQuery, setSearchQuery] = useState('');
  const [choreSubTab, setChoreSubTab] = useState('assigned');
  const [myChoresFilter, setMyChoresFilter] = useState('open');
  const [selectedKidId, setSelectedKidId] = useState(null);
  const [saveAsSuggestion, setSaveAsSuggestion] = useState(false);

  const { suggestions, addSuggestion, deleteSuggestion } = useChoreSuggestions({ user, userRole });

  useEffect(() => {
    if (activeTab === 'all-chores' || activeTab === 'chores') {
      setChoreSubTab('assigned');
      setMyChoresFilter('open');
    }
    setSelectedKidId(null);
  }, [activeTab]);

  const { allUsers, loadAllUsers, handlePromoteToParent, handleDemoteToChild } = useUsers({ user, userRole });
  const { chores, error, handleClaimChore, handleCompleteChore, handleConfirmChore, handleRejectChore, handleDeleteChore, handleAddChore, handleUpdateChore, handleAssignChore, handleUnassignChore, handleApplyPenalty } = useChores({ user, userRole, activeTab });
  const { transactions } = useTransactions({ user, userRole });
  const { redemptionRequests, handleRequestRedemption, handleProcessRedemption } = useRedemptionRequests({ user, userRole });

  const filteredChores = useMemo(() => {
    let result = chores;
    if (selectedKidId) {
      result = result.filter(c => c.assignedTo === selectedKidId);
    }
    if (searchQuery) {
      result = result.filter(c => c.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
        (c.description && c.description.toLowerCase().includes(searchQuery.toLowerCase())));
    }
    return result;
  }, [chores, searchQuery, selectedKidId]);

  const parentBadgeCounts = useMemo(() => ({
    'all-chores': chores.filter(c => c.status === 'pending_confirmation').length,
    'redemption-requests': (redemptionRequests || []).filter(r => r.status === 'pending').length
  }), [chores, redemptionRequests]);

  const childBadgeCounts = useMemo(() => ({
    'chores': chores.filter(c => c.status === 'open' && !c.assignedTo).length
  }), [chores]);

  const dashboardStats = useMemo(() => {
    if (userRole !== 'parent') return null;
    const kids = allUsers.filter(u => u.role === 'child');
    const allChoresList = chores;
    const now = new Date();
    const isOverdue = (c) => {
      if (c.status === 'completed') return false;
      if (!c.dueDate) return false;
      const due = c.dueDate.toDate ? c.dueDate.toDate() : new Date(c.dueDate);
      return due < now;
    };
    const stats = kids.map(kid => {
      const kidChores = allChoresList.filter(c => c.assignedTo === kid.id);
      return {
        kid, total: kidChores.length,
        open: kidChores.filter(c => c.status === 'open' && !isOverdue(c)).length,
        assigned: kidChores.filter(c => c.status === 'assigned' && !isOverdue(c)).length,
        pending: kidChores.filter(c => c.status === 'pending_confirmation' && !isOverdue(c)).length,
        completed: kidChores.filter(c => c.status === 'completed').length,
        overdue: kidChores.filter(c => c.status === 'overdue' || isOverdue(c)).length,
        balance: kid.balance || 0
      };
    });
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const redemptionThisMonth = (redemptionRequests || [])
      .filter(r => r.status === 'approved' && r.processedAt)
      .filter(r => {
        const processed = r.processedAt.toDate ? r.processedAt.toDate() : new Date(r.processedAt);
        return processed >= monthStart;
      })
      .reduce((sum, r) => sum + (r.amount || 0), 0);
    return { kids: stats, totalChores: allChoresList.length, redemptionThisMonth };
  }, [userRole, allUsers, chores, redemptionRequests]);

  const handleNavigateToChores = () => {
    setActiveTab('all-chores');
    setSearchQuery('');
  };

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
        if (saveAsSuggestion) {
          await addSuggestion({
            title: newChore.title,
            description: newChore.description || '',
            durationMin: newChore.durationMin || 0,
            category: 'custom'
          });
        }
      }
      setNewChore({ title: '', description: '', dueDate: '', earnings: '', assignee: '', durationMin: '' });
      setShowAddChore(false);
      setEditingChore(null);
      setSaveAsSuggestion(false);
       setActiveTab(userRole === 'parent' ? 'all-chores' : 'chores');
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
      alert(approve ? 'Redemption approved.' : 'Redemption rejected.');
    } catch (error) {
      logError('Error processing redemption', error);
      alert(`Failed to process redemption: ${error.message}`);
    }
  };

  if (loading) return <div className="loading-screen"><div className="spinner"></div><p>Loading…</p></div>;

  if (!user) {
    return <LandingPage onSignIn={signInWithGoogle} />;
  }

  if (userRole === 'pending') {
    return <RoleSelection onSelect={completeRoleSelection} />;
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
        }}
        onSearchChange={setSearchQuery}
        searchQuery={searchQuery}
        badgeCounts={userRole === 'parent' ? parentBadgeCounts : childBadgeCounts}
        childUsers={allUsers.filter(u => u.role === 'child')}
        selectedKidId={selectedKidId}
        onKidSelect={setSelectedKidId}
      />
      <main className="main-content">
        {activeTab === 'dashboard' && <Dashboard user={user} userRole={userRole} stats={dashboardStats} allUsers={allUsers} chores={chores} onNavigate={handleNavigateToChores} />}
        
          {activeTab === 'chores' && userRole === 'child' && (
           <>
             <div className="sub-tabs-container">
               <div className="sub-tabs">
                  <button 
                    className={`sub-tab ${choreSubTab === 'assigned' ? 'active' : ''}`}
                    onClick={() => setChoreSubTab('assigned')}
                  >
                    <ClipboardList size={16} /> My Chores <span className="sub-tab-count">{filteredChores.filter(c => c.assignedTo === user.uid && c.status !== 'pending_confirmation').length}</span>
                  </button>
                  <button 
                    className={`sub-tab ${choreSubTab === 'open' ? 'active' : ''}`}
                    onClick={() => setChoreSubTab('open')}
                  >
                    <ArrowRight size={16} /> Get Work <span className="sub-tab-count">{filteredChores.filter(c => !c.assignedTo).length}</span>
                  </button>
                  <button 
                    className={`sub-tab ${choreSubTab === 'pending' ? 'active' : ''}`}
                    onClick={() => setChoreSubTab('pending')}
                  >
                    <Clock size={16} /> Pending <span className="sub-tab-count">{filteredChores.filter(c => c.status === 'pending_confirmation').length}</span>
                  </button>
               </div>
                {choreSubTab === 'assigned' && (
                  <div className="sub-tab-filters">
                    <button 
                      className={`sub-tab-filter ${myChoresFilter === 'open' ? 'active' : ''}`}
                      onClick={() => setMyChoresFilter('open')}
                    >
                      <Circle size={18} /> Open
                    </button>
                    <button 
                      className={`sub-tab-filter ${myChoresFilter === 'completed' ? 'active' : ''}`}
                      onClick={() => setMyChoresFilter('completed')}
                    >
                      <CheckCircle size={18} /> Completed
                    </button>
                  </div>
                )}
              </div>
             <ChoreList
              chores={
                choreSubTab === 'assigned' 
                  ? filteredChores.filter(c => {
                      if (c.assignedTo !== user.uid || c.status === 'pending_confirmation') return false;
                      if (myChoresFilter === 'completed') return c.status === 'completed';
                      return c.status !== 'completed';
                    })
                  : choreSubTab === 'open' ? filteredChores.filter(c => !c.assignedTo) :
                  filteredChores.filter(c => c.status === 'pending_confirmation')
              } userRole={userRole} currentUser={user}
              childUsers={allUsers.filter(u => u.role === 'child')}
              onClaim={handleClaimChore} onComplete={handleCompleteChore}
              onEdit={handleEditChore} onDelete={handleDeleteChore}
              onAssign={handleAssignChore} onConfirm={handleConfirmChore}
              onReject={handleRejectChore} onUnassign={handleUnassignWrapper}
              activeTab={choreSubTab === 'assigned' ? 'my-chores' : choreSubTab === 'open' ? 'open-chores' : 'pending-approval'} error={error} />
          </>
        )}

        {activeTab === 'all-chores' && userRole === 'parent' && (
          <>
            {showAddChore && <AddChoreForm 
              newChore={newChore} setNewChore={setNewChore}
              onSubmit={handleAddChoreSubmit} onCancel={() => { setShowAddChore(false); setEditingChore(null); setSaveAsSuggestion(false); }}
              editingChore={editingChore} children={allUsers.filter(u => u.role === 'child')}
              suggestions={suggestions}
              onSelectSuggestion={(s) => {
                setNewChore({
                  title: s.title || '',
                  description: s.description || '',
                  dueDate: '', earnings: s.earnings?.toString() || '',
                  durationMin: s.durationMin?.toString() || '',
                  assignee: ''
                });
              }}
              onAddSuggestion={() => { setShowAddChore(true); setEditingChore(null); setNewChore({ title: '', description: '', dueDate: '', earnings: '', assignee: '', durationMin: '' }); }}
              onDeleteSuggestion={deleteSuggestion}
              saveAsSuggestion={saveAsSuggestion}
              setSaveAsSuggestion={setSaveAsSuggestion}
              currentUser={user}
            />}
            <div className="all-chores-header">
              <div className="sub-tabs">
                <button 
                  className={`sub-tab ${choreSubTab === 'assigned' ? 'active' : ''}`}
                  onClick={() => setChoreSubTab('assigned')}
                >
                  <UserCheck size={16} /> Assigned <span className="sub-tab-count">{filteredChores.filter(c => c.assignedTo && c.status !== 'pending_confirmation').length}</span>
                </button>
                <button 
                  className={`sub-tab ${choreSubTab === 'open' ? 'active' : ''}`}
                  onClick={() => setChoreSubTab('open')}
                >
                  <UserMinus size={16} /> Unassigned <span className="sub-tab-count">{filteredChores.filter(c => !c.assignedTo).length}</span>
                </button>
                <button 
                  className={`sub-tab ${choreSubTab === 'pending' ? 'active' : ''}`}
                  onClick={() => setChoreSubTab('pending')}
                >
                  <Clock size={16} /> Pending <span className="sub-tab-count">{filteredChores.filter(c => c.status === 'pending_confirmation').length}</span>
                </button>
              </div>
               <button className="btn-primary" onClick={() => { setShowAddChore(true); setEditingChore(null); setNewChore({ title: '', description: '', dueDate: '', earnings: '', assignee: '', durationMin: '' }); setSaveAsSuggestion(false); }}>
                 <PlusCircle /> Add Chore
               </button>
            </div>
            <ChoreList 
              chores={
                choreSubTab === 'assigned' ? filteredChores.filter(c => c.assignedTo && c.status !== 'pending_confirmation') :
                choreSubTab === 'open' ? filteredChores.filter(c => !c.assignedTo) :
                filteredChores.filter(c => c.status === 'pending_confirmation')
              } userRole={userRole} currentUser={user}
              childUsers={allUsers.filter(u => u.role === 'child')}
              onClaim={handleClaimChore} onComplete={handleCompleteChore}
              onEdit={handleEditChore} onDelete={handleDeleteChore}
              onAssign={handleAssignChore} onConfirm={handleConfirmChore}
              onReject={handleRejectChore} onUnassign={handleUnassignWrapper}
              activeTab={activeTab} error={error} />
          </>
        )}

         {activeTab === 'admin' && userRole === 'parent' && <AdminPanel
           users={allUsers}
           chores={chores}
           onPromote={handlePromoteToParent}
           onDemote={handleDemoteToChild}
           onApplyPenalty={handleApplyPenalty} />}

          {activeTab === 'redemption-requests' && userRole === 'parent' && <RedemptionRequestsPage
           requests={redemptionRequests}
           allUsers={allUsers}
           onProcess={handleProcessRedemptionWrapper} />}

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
        <label htmlFor="redemption-amount">Amount to redeem</label>
        <input type="number" id="redemption-amount" step="0.01" min="1" placeholder="Amount to redeem" 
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
