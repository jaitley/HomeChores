# HomeChores — Data Model & Features

## Overview

HomeChores is a React 19 + Vite + Firebase (Auth/Firestore/Hosting) app for managing household chores, tracking kid balances, and handling redemption requests. Users are either **parents** or **children** and see different UIs based on their role.

---

## Firestore Data Model

All data lives in Cloud Firestore (Standard edition, `nam5` location). Database name: `(default)`.

### Collection: `users`

Document ID = Firebase Auth UID.

| Field              | Type      | Description |
|--------------------|-----------|-------------|
| `uid`              | string    | Firebase Auth UID (redundant, same as doc ID) |
| `displayName`      | string    | User's display name |
| `email`            | string    | Email address |
| `photoURL`         | string    | Google profile picture URL (empty string if none) |
| `role`             | string    | `"parent"`, `"child"`, or `"pending"` (before role selection) |
| `balance`          | number    | Current balance in dollars (only for children; parents do not have balances) |
| `createdAt`        | timestamp | Account creation time |
| `lastLogin`        | timestamp | Last login time (updated on each auth cycle) |
| `lastChoreClaimed` | timestamp | Last time user claimed a chore (nullable) |
| `lastChoreCompleted`| timestamp | Last time user completed a chore (nullable) |

**Security context**: `useUsers` loads all user docs; `allUsers` is available in App.jsx scope at all times regardless of active tab.

### Collection: `chores`

| Field              | Type      | Description |
|--------------------|-----------|-------------|
| `title`            | string    | Chore name (required) |
| `description`      | string    | Optional description |
| `dueDate`          | timestamp | Due date (Firestore Timestamp; null if no due date) |
| `earnings`         | number    | Dollar amount earned on completion |
| `status`           | string    | `open`, `assigned`, `pending_confirmation`, `completed`, `overdue` |
| `category`         | string    | `cleaning`, `kitchen`, `laundry`, `outdoor`, `organizing`, `pet-care`, `custom` (defaults to `custom`) |
| `assignedTo`       | string    | UID of assigned child (null if unassigned) |
| `assignedAt`       | timestamp | When chore was assigned |
| `createdBy`        | string    | UID of parent who created it |
| `createdAt`        | timestamp | Creation time |
| `updatedAt`        | timestamp | Last update time |
| `completedAt`      | timestamp | When child submitted for approval |
| `confirmedAt`      | timestamp | When parent confirmed/approved |
| `confirmedBy`      | string    | UID of parent who confirmed |
| `penaltyAmount`    | number    | Accumulated penalty amount (default: 0) |
| `penaltyAppliedAt` | timestamp | When last penalty was applied |
| `durationMin`      | number    | Estimated duration in minutes for realistic earnings calculation |

**Chore lifecycle**: `open` → (child claims) → `assigned` → (child submits) → `pending_confirmation` → (parent approves) → `completed`
**Overdue logic**: A chore with `status !== completed` and a past `dueDate` is counted as overdue (via `isOverdue` helper in `choreUtils.js`). Overdue status is computed in `dashboardStats`, not stored on the document.

### Collection: `redemption_requests`

| Field          | Type      | Description |
|----------------|-----------|-------------|
| `userId`       | string    | UID of requesting child |
| `userName`     | string    | Display name at time of request |
| `amount`       | number    | Redemption amount |
| `status`        | string   | `pending`, `approved`, `rejected` |
| `createdAt`    | timestamp | Request creation time |
| `processedAt`  | timestamp | When parent processed (nullable) |
| `processedBy`  | string    | UID of processing parent (nullable) |

### Collection: `transactions`

| Field        | Type    | Description |
|--------------|---------|-------------|
| `userId`     | string  | UID of affected user |
| `type`       | string  | `chore_completion`, `penalty`, `redemption` |
| `amount`     | number  | Positive for earnings, negative for deductions |
| `description`| string  | Human-readable description |
| `choreId`    | string  | Reference to related chore (for chore_completion) |
| `redemptionId`| string | Reference to related redemption request (for redemptions) |
| `createdAt`  | timestamp | Transaction time |

---

## App Features

### Authentication & Role Selection
- Google OAuth via Firebase Auth popup
- First-time users select role: parent or child
- User docs stored in `users/{uid}` with role, balance, photoURL, lastLogin
- `lastLogin` auto-updates when >60s stale

### Dashboard (Role-based)

**Parent Dashboard** (`Dashboard.jsx`):
- 3-card grid: Kids (count), Chores Summary (total/pending/completion rate), Redemption This Month
- Line chart: completed chores by kid, weekly, last 5 weeks
- Kids Overview: per-kid avatar, balance, and status pills (Open/Assigned/Pending/Done/Overdue)
- Overdue pills shown only when count > 0; past-due chores counted exclusively in `overdue`

**Child Dashboard**:
- 4-card grid: My Balance, Assigned Tasks, Completed, Available Chores
- Doughnut chart: Assigned vs Completed

### Chore Management

**Parent — All Chores tab**:
- Full chore list with search + status filter
- Approve/reject pending_confirmation chores
- Edit/delete/assign/reassign any chore
- Category color-coded via `data-category` attribute (dot dot next to title)
- Assigned kid shown with avatar + first name
- Compact cards in list view

**Child — Chores tab**:
- Two ChoreList sections: "My Chores" (assigned to user) + "Open Chores" (unassigned)
- Claim available chores
- Submit for approval (Pending → pending_confirmation)
- Drop assigned chores (return to pool)

### Admin Panel
- Family members table sorted by last login
- Promote child → parent, demote parent → child (with safeguards)
- "View Details" button opens Kid Details modal:
  - Kid avatar, name, email, balance, role, last login
  - Assigned (non-completed) chores with penalty input fields + Apply buttons
  - Penalties decrement kid's balance and log a `penalty` transaction

### Redemption Requests
- Child requests redemption from balance (minimum 1, max = balance)
- Parent sees pending requests with approve/reject actions
- Approved requests decrement balance, create `redemption` transaction, set status to `approved`
- Request cards show requester avatar + name + amount + timestamp + status badge

### Tab Navigation
- Parent tabs: Dashboard, All Chores, Redemptions, Admin
- Child tabs: Dashboard, Chores, My Account
- Badge counts: pending approvals (all-chores), pending redemptions, available open chores (child's chores tab)

### Transaction History (AccountPage)
- Child sees personal transaction history
- Debits show red border-left, credits show green
- Formatted currency amounts and timestamps

---

## UI Design System

- **Colors**: Playful palette (`--color-joy`, `--color-sunshine`, `--color-mint`, `--color-sky`, `--color-lavender`, `--color-peach`) with charcoal/slate neutrals
- **Gradients**: Hero cards use `--gradient-joy` (Parent Chores Summary), `--gradient-sunrise` (Child balance card), ocean/magic gradients available
- **Typography**: `--font-display` for headings, `--font-body` for body text
- **Dark mode**: Reduced motion preference respected (`prefers-reduced-motion`)
- **Responsive**: 2-column grid on ≤480px mobile, auto-fit on desktop

---

## Client Architecture

```
client/src/
├── App.jsx                    # Central hub: auth, routing, state composition
├── firebase.js               # Firebase config + app init
├── features/
│   ├── auth/                 # AuthProvider, LandingPage, RoleSelection
│   ├── chores/               # ChoreList, AddChoreForm, useChores
│   ├── dashboard/            # Dashboard (Parent/Child), line charts
│   ├── users/               # AdminPanel, RedemptionRequestsPage, useUsers
│   └── transactions/        # AccountPage, useTransactions
├── shared/
│   ├── components/           # Avatar, Modal, TabNavigation, StatCard, Charts
│   ├── utils/               # formatters, status helpers, choreUtils (isOverdue)
│   └── assets/
├── App.css                  # All active styles (2665+ lines)
└── index.css                # Legacy tokens (overridden by App.css)
```

## Server / Deploy

- Firebase Hosting (static SPA)
- Build command: `cd client && npm run build`
- Deploy command: `npx firebase deploy --only hosting`
- Hosting URL: `https://djs-home-chores.web.app`
