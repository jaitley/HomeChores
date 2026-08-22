export const isOverdue = (chore, now = new Date()) => {
  if (chore.status === 'completed') return false;
  if (!chore.dueDate) return false;
  const due = chore.dueDate.toDate ? chore.dueDate.toDate() : new Date(chore.dueDate);
  return due < now;
};
