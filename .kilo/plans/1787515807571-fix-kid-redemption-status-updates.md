# Fix: Kids cannot see redemption status updates (pending/accepted/rejected)

## Root Cause
`useRedemptionRequests` in `client/src/features/transactions/useTransactions.js` uses `getDocs` (one-time fetch) instead of `onSnapshot` (real-time listener). When a parent approves or rejects a redemption request, only the parent's local state refreshes. The kid's view remains stale — pending requests either show outdated status or disappear until the kid navigates away and back (triggering the `useEffect` to re-run).

## Fix

### 1. Replace `getDocs` with `onSnapshot` in `useRedemptionRequests`
File: `client/src/features/transactions/useTransactions.js`

- Import `onSnapshot` and `unsubscribe` cleanup from Firestore.
- Change `loadRedemptionRequests` from an async `getDocs` call to an `onSnapshot` real-time listener, matching the pattern already used by `useChores` and `useUsers` in the same codebase.
- Add `unsubscribe` cleanup in the `useEffect` return to prevent memory leaks.
- Remove the explicit `loadRedemptionRequests()` call from `handleRequestRedemption` and `handleProcessRedemption` since `onSnapshot` will auto-update state.

### 2. Verify CSS exists for kid's redemption items
File: `client/src/App.css`
- Ensure `.redemption-item`, `.redemption-requests`, `.redemption-info`, `.redemption-status`, `.redemption-date` have styles so the kid's redemption list renders correctly.

## Expected Behavior After Fix
- Kid submits redemption → immediately appears as "pending" in their list (real-time).
- Parent approves/rejects → kid sees status change to "approved" or "rejected" in real-time without navigating away.
- No stale state, no missing pending redemptions.

## Validation
1. Run `cd client && npm run lint` to verify no lint errors.
2. Run `cd client && npm run build` to verify build succeeds.
3. Manually test: log in as kid, submit redemption → confirm it appears. Log in as parent, approve/reject → confirm kid sees status change in real-time.
