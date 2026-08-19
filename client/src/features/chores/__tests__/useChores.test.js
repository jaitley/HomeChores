import { renderHook, act } from '@testing-library/react';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import { useChores } from '../useChores';
import { db } from '../../../firebase';
import { onSnapshot, addDoc, updateDoc } from 'firebase/firestore';

// Mock dependencies
vi.mock('../../../firebase', () => ({
  db: {}
}));

vi.mock('firebase/firestore', () => ({
  collection: vi.fn(),
  query: vi.fn(),
  where: vi.fn(),
  orderBy: vi.fn(),
  onSnapshot: vi.fn(() => vi.fn()), // Mock unsubscribe function
  addDoc: vi.fn().mockResolvedValue({ id: 'new-chore-id' }),
  updateDoc: vi.fn().mockResolvedValue(),
  deleteDoc: vi.fn(),
  doc: vi.fn(),
  getDoc: vi.fn().mockResolvedValue({ exists: () => true, data: () => ({}) }),
  increment: vi.fn(),
  Timestamp: { fromDate: vi.fn() }
}));

describe('useChores', () => {
  const mockUser = { uid: 'user1' };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('sets up query and subscribes with onSnapshot when user is provided', () => {
    renderHook(() => useChores({ user: mockUser, userRole: 'child', activeTab: 'my-chores' }));
    expect(onSnapshot).toHaveBeenCalled();
  });

  it('handleClaimChore calls updateDoc', async () => {
    const { result } = renderHook(() => useChores({ user: mockUser, userRole: 'child', activeTab: 'my-chores' }));
    
    await act(async () => {
      await result.current.handleClaimChore('chore1');
    });

    // Should call updateDoc twice (once for chore, once for user)
    expect(updateDoc).toHaveBeenCalledTimes(2);
  });

  it('handleCompleteChore calls updateDoc', async () => {
    const { result } = renderHook(() => useChores({ user: mockUser, userRole: 'child', activeTab: 'my-chores' }));
    
    await act(async () => {
      await result.current.handleCompleteChore('chore1');
    });

    // Should call updateDoc twice
    expect(updateDoc).toHaveBeenCalledTimes(2);
  });

  it('handleAddChore calls addDoc', async () => {
    const { result } = renderHook(() => useChores({ user: mockUser, userRole: 'parent', activeTab: 'all-chores' }));
    
    await act(async () => {
      await result.current.handleAddChore({ title: 'New Chore', dueDate: '2026-08-20', earnings: 10 });
    });

    expect(addDoc).toHaveBeenCalled();
  });
});
