import { describe, it, expect } from 'vitest';
import { isOverdue } from '../choreUtils';

const now = new Date('2026-08-21T12:00:00Z');

const baseChore = {
  id: '1',
  title: 'Test Chore',
  status: 'open',
  earnings: 5,
  assignedTo: 'kid1'
};

describe('isOverdue', () => {
  it('returns false for completed chores regardless of due date', () => {
    const chore = { ...baseChore, status: 'completed', dueDate: new Date('2026-08-01') };
    expect(isOverdue(chore, now)).toBe(false);
  });

  it('returns false for chores with no dueDate', () => {
    const chore = { ...baseChore, status: 'open', dueDate: null };
    expect(isOverdue(chore, now)).toBe(false);
  });

  it('returns false for open chore with future dueDate', () => {
    const chore = { ...baseChore, status: 'open', dueDate: new Date('2026-08-25') };
    expect(isOverdue(chore, now)).toBe(false);
  });

  it('returns true for assigned chore with past dueDate', () => {
    const chore = { ...baseChore, status: 'assigned', dueDate: new Date('2026-08-01') };
    expect(isOverdue(chore, now)).toBe(true);
  });

  it('returns true for pending_confirmation chore with past dueDate', () => {
    const chore = { ...baseChore, status: 'pending_confirmation', dueDate: new Date('2026-08-01') };
    expect(isOverdue(chore, now)).toBe(true);
  });

  it('returns true for open chore with past dueDate', () => {
    const chore = { ...baseChore, status: 'open', dueDate: new Date('2026-08-01') };
    expect(isOverdue(chore, now)).toBe(true);
  });

  it('handles Firestore Timestamp objects', () => {
    const timestamp = { toDate: () => new Date('2026-08-01') };
    const chore = { ...baseChore, status: 'assigned', dueDate: timestamp };
    expect(isOverdue(chore, now)).toBe(true);
  });

  it('handles ISO date string', () => {
    const chore = { ...baseChore, status: 'assigned', dueDate: '2026-08-01T00:00:00Z' };
    expect(isOverdue(chore, now)).toBe(true);
  });

  it('handles Date object', () => {
    const chore = { ...baseChore, status: 'assigned', dueDate: new Date('2026-08-01') };
    expect(isOverdue(chore, now)).toBe(true);
  });
});

describe('dashboardStats exclusion logic', () => {
  const buildStats = (kidChores, now) => {
    return {
      open: kidChores.filter(c => c.status === 'open' && !isOverdue(c, now)).length,
      assigned: kidChores.filter(c => c.status === 'assigned' && !isOverdue(c, now)).length,
      pending: kidChores.filter(c => c.status === 'pending_confirmation' && !isOverdue(c, now)).length,
      completed: kidChores.filter(c => c.status === 'completed').length,
      overdue: kidChores.filter(c => c.status === 'overdue' || isOverdue(c, now)).length
    };
  };

  it('counts past-due assigned chore only in overdue (not assigned)', () => {
    const chores = [{ ...baseChore, status: 'assigned', dueDate: new Date('2026-08-01') }];
    const s = buildStats(chores, now);
    expect(s.overdue).toBe(1);
    expect(s.assigned).toBe(0);
  });

  it('counts past-due pending_confirmation only in overdue (not pending)', () => {
    const chores = [{ ...baseChore, status: 'pending_confirmation', dueDate: new Date('2026-08-01') }];
    const s = buildStats(chores, now);
    expect(s.overdue).toBe(1);
    expect(s.pending).toBe(0);
  });

  it('counts past-due open chore only in overdue (not open)', () => {
    const chores = [{ ...baseChore, status: 'open', dueDate: new Date('2026-08-01') }];
    const s = buildStats(chores, now);
    expect(s.overdue).toBe(1);
    expect(s.open).toBe(0);
  });

  it('does not double-count: multiple overdue chores each counted once', () => {
    const chores = [
      { ...baseChore, status: 'assigned', dueDate: new Date('2026-08-01') },
      { ...baseChore, id: '2', status: 'pending_confirmation', dueDate: new Date('2026-08-01') },
      { ...baseChore, id: '3', status: 'open', dueDate: new Date('2026-08-01') }
    ];
    const s = buildStats(chores, now);
    expect(s.overdue).toBe(3);
    expect(s.open).toBe(0);
    expect(s.assigned).toBe(0);
    expect(s.pending).toBe(0);
  });

  it('counts future-due chores in their status category, not overdue', () => {
    const chores = [
      { ...baseChore, id: '1', status: 'open', dueDate: new Date('2026-08-25') },
      { ...baseChore, id: '2', status: 'assigned', dueDate: new Date('2026-08-25') },
      { ...baseChore, id: '3', status: 'completed', dueDate: new Date('2026-08-01') }
    ];
    const s = buildStats(chores, now);
    expect(s.open).toBe(1);
    expect(s.assigned).toBe(1);
    expect(s.overdue).toBe(0);
    expect(s.completed).toBe(1);
  });
});
