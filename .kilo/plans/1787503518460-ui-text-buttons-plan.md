# UI Fixes — Text-on-Buttons Audit + Label Updates

## Scope
Three concrete UI issues to fix across `client/src/`:
1. Rename sub-tab "Unassigned/Open Board" → "Unassigned"
2. Rename action button "Submit for Approval" → "mark complete"
3. Ensure every button / action link has visible text (no icon-only buttons)

---

## Task 1 — Rename sub-tab label

**File:** `client/src/App.jsx` line 321
**Change:** Replace `Unassigned/Open Board` with `Unassigned`
**Risk:** None — text-only change, no logic or state impact

---

## Task 2 — Rename "Submit for Approval" button

**File:** `client/src/features/chores/ChoreList.jsx` line 29
**Change:** Replace `Submit for Approval` with `mark complete`
**Conditions:** `userRole === 'child'` && `chore.assignedTo === currentUser.uid` && `chore.status === 'assigned'`
**Risk:** None — text-only change, `onComplete` handler and status flow unchanged

---

## Task 3 — Icon-only buttons → visible text

### Current inventory (7 icon-only buttons, all have `aria-label`)

| # | File | Line | Icon | aria-label | Context |
|---|------|------|------|------------|---------|
| 1 | `features/chores/ChoreList.jsx` | 49 | `UserMinus` | Drop chore | Child unassign action on compact chore card |
| 2 | `features/chores/ChoreList.jsx` | 56 | `MoreVertical` | More actions | Parent dropdown toggle on compact chore card |
| 3 | `features/users/UserManagement.jsx` | 57 | `Crown` | Promote to Parent | Admin panel row action |
| 4 | `features/users/UserManagement.jsx` | 58 | `UserMinus` | Demote to Child | Admin panel row action |
| 5 | `features/users/UserManagement.jsx` | 59 | `Eye` | View Details | Admin panel row action |
| 6 | `features/users/UserManagement.jsx` | 159 | `CheckCircle` | Approve | Redemption request row action |
| 7 | `features/users/UserManagement.jsx` | 160 | `XCircle` | Reject | Redemption request row action |

### Layout constraints discovered

- **`.btn-icon`** (lines 1846–1890 in `App.css`): fixed `width: 36px; height: 36px; padding: 0` — strictly icon-only sized
- **`.chore-action-btn`** (lines 1673–1682): flexible `inline-flex` with gap, but sits inside `.chore-card-actions` which has `max-width: 50%` on compact cards
- **`.admin-actions`** (lines 2483–2489): `justify-content: space-around` in table rows — adding text will widen rows and may overflow

### Open design question

**How should we handle compact/dense contexts (chore cards, admin table rows) where adding visible text will break layout?**

Options:
- **A.** Convert all to text+icon buttons, adjust CSS (flex/grid) to accommodate wider buttons. Most consistent with requirement.
- **B.** Keep icon+text only in non-compact views; for compact cards use tooltips or expanded hover states instead. Preserves density but leaves some icon-only surfaces.
- **C.** Replace icons with text-only buttons in compact contexts, remove icons entirely. Simplest layout fix but loses visual affordance.

**Decision: A.** Convert all icon-only buttons to text+icon buttons. Adjust CSS containers (`.btn-icon`, `.chore-card-actions`, `.admin-actions`) to use flexible sizing rather than fixed 36×36. This fully satisfies the requirement.

---

## Validation
- Run `npm run lint` and `npm run build` after edits
- Visually verify sub-tabs, chore cards (child + parent views), admin panel, and redemption requests pages
- Confirm no icon-only buttons remain in rendered output (can verify via Playwright snapshot or manual inspection)

---

## Files touched (expected)
1. `client/src/App.jsx`
2. `client/src/features/chores/ChoreList.jsx`
3. `client/src/features/users/UserManagement.jsx`
4. `client/src/App.css`
