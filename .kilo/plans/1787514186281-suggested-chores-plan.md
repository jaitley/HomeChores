# HomeChores — Feature Plan

---

## Feature 1: Filter by Kid — All Chores Tab

### Goal

Add a "Filter by Kid" row at the top of the All Chores tab (parent view). Single horizontal row of avatar buttons — tap a kid to filter the entire page to their chores, tap again to clear. Works across all sub-tabs.

### Scope

- Parent-only feature on the All Chores tab
- Filter row sits above the search bar in the tab controls area
- Each button shows kid's avatar + name below
- Single-select with toggle-off (tap selected kid to clear)
- Sub-tabs remain visible; counts update to reflect filtered set
- No persistence — filter resets on tab switch
- No changes to data model, Firestore, or child views

### Design Decisions

| Decision | Choice |
|----------|--------|
| Filter placement | Above search bar, inside tab-controls area |
| Filter behavior | Single-select, tap to toggle on/off |
| Sub-tabs | Stay visible; counts reflect filtered chores |
| "All" option | No explicit button — cleared state = show all |
| Filter scope | Across all sub-tabs (ignores status when kid selected) |
| Persistence | Resets when switching tabs |

### Affected Files

| File | Change |
|------|--------|
| `client/src/shared/components/TabNavigation.jsx` | Add kid filter row above search; accept new props |
| `client/src/App.jsx` | Add `selectedKidId` state; extend `filteredChores` memo; pass props to TabNavigation |
| `client/src/App.css` | Styles for kid filter row, avatar buttons, selected state |

### Data Flow

```
App.jsx
├── state: selectedKidId (null)
├── filteredChores (memo) → now also filters by selectedKidId
└── TabNavigation
    ├── props: childUsers, selectedKidId, onKidSelect
    └── renders: [KidFilterRow] [SearchBox]
```

### Implementation Steps

#### 1. Update `TabNavigation.jsx`

**New props:**
- `childUsers` — array of `{ id, displayName, photoURL }` (kids only)
- `selectedKidId` — string | null
- `onKidSelect` — callback(kidId | null)

**Render changes:**
- When `showControls` is true (all-chores + parent), render a `.kid-filter-row` above the `.search-box`
- Row contains horizontally-scrollable list of kid buttons
- Each button: `<Avatar size={32}>` + `<span>` with first name
- Selected kid gets `.active` class (highlight ring)
- Row is a single line with `overflow-x: auto` for many kids

**Kid button structure:**
```jsx
<button className={`kid-filter-btn ${selectedKidId === kid.id ? 'active' : ''}`}
  onClick={() => onKidSelect(selectedKidId === kid.id ? null : kid.id)}>
  <Avatar src={kid.photoURL} name={kid.displayName} size={32} />
  <span className="kid-name">{(kid.displayName || '').split(' ')[0]}</span>
</button>
```

#### 2. Update `App.jsx`

**New state:**
```jsx
const [selectedKidId, setSelectedKidId] = useState(null);
```

**Reset on tab change** (extend existing useEffect):
```jsx
useEffect(() => {
  if (activeTab === 'all-chores' || activeTab === 'chores') {
    setChoreSubTab('assigned');
    setMyChoresFilter('open');
  }
  setSelectedKidId(null); // reset kid filter on any tab change
}, [activeTab]);
```

**Extend `filteredChores` memo:**
```jsx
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
```

**Pass new props to TabNavigation:**
```jsx
<TabNavigation
  ...
  childUsers={allUsers.filter(u => u.role === 'child')}
  selectedKidId={selectedKidId}
  onKidSelect={setSelectedKidId}
/>
```

#### 3. Add CSS styles (App.css)

```css
/* Kid filter row */
.kid-filter-row {
  display: flex;
  gap: var(--space-2);
  overflow-x: auto;
  padding-bottom: var(--space-1);
  scrollbar-width: thin;
}

.kid-filter-btn {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--space-1);
  padding: var(--space-1) var(--space-2);
  border: 2px solid transparent;
  border-radius: var(--radius-lg);
  background: transparent;
  cursor: pointer;
  transition: all 0.15s ease;
  flex-shrink: 0;
}

.kid-filter-btn:hover {
  background: var(--glass-bg-soft);
}

.kid-filter-btn.active {
  border-color: var(--color-joy);
  background: var(--glass-bg-strong);
}

.kid-name {
  font-size: var(--text-xs);
  color: var(--text-muted);
  max-width: 48px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.kid-filter-btn.active .kid-name {
  color: var(--text-primary);
  font-weight: 600;
}
```

### Edge Cases

- **No kids in family**: Filter row renders empty (no buttons). Search works normally.
- **Kid with no chores**: All sub-tab counts show 0. Empty state message displays.
- **Unassigned chores**: Hidden when a kid is selected (they have no `assignedTo`).
- **Search + kid filter**: Both apply — intersection of both filters.
- **Many kids**: Horizontal scroll with `flex-shrink: 0` prevents button squish.
- **Kid with no photo**: Avatar fallback shows initial.

### Validation Plan

1. Parent opens All Chores tab → kid filter row visible above search with all kids
2. Tap "Alice" → only Alice's chores show across all sub-tabs; counts update
3. Tap "Alice" again → filter clears, all chores show
4. Tap "Bob" while Alice selected → switches to Bob's chores
5. Type in search → filters within selected kid's chores
6. Switch to Dashboard tab → return to All Chores → filter cleared
7. Run `npm run lint` and `npm run build`
8. Deploy via `npx firebase deploy --only hosting`

---

## Feature 2: My Chores Sub-Tab UI Enhancement (Kids)

### Goal

Make the "Open" and "Completed" filter buttons in the child's "My Chores" tab bigger, centered with space-around layout, and add icons (Circle for Open, CheckCircle for Completed) with icon+text in same row.

### Scope

- Child-only UI enhancement on the Chores tab > My Chores sub-tab
- Affects `.sub-tab-filters` container and `.sub-tab-filter` buttons
- No new components, no data model changes
- No changes to parent view or other tabs

### Design Decisions

| Decision | Choice |
|----------|--------|
| Layout | Centered, justify-content: space-around, full width |
| Size | Larger padding and font size than current |
| Icons | Circle (Open), CheckCircle (Completed) |
| Icon position | Same row as text (inline) |
| Active state | Keep existing active style, scale up slightly |

### Affected Files

| File | Change |
|------|--------|
| `client/src/App.jsx` | Add Circle and CheckCircle icons to filter buttons |
| `client/src/App.css` | Restyle `.sub-tab-filters` and `.sub-tab-filter` for larger centered layout |

### Implementation Steps

#### 1. Update `App.jsx` — add icons to filter buttons

Import icons (add `Circle`, `CheckCircle` to lucide import):
```jsx
import { ..., Circle, CheckCircle } from 'lucide-react';
```

Update filter buttons (lines 291-302):
```jsx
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
```

#### 2. Update `App.css` — restyle filter container and buttons

Replace existing `.sub-tab-filters` and `.sub-tab-filter` styles:

```css
/* Sub-tab filters — centered, full-width, larger */
.sub-tab-filters {
  display: flex;
  align-items: center;
  justify-content: space-around;
  gap: var(--space-3);
  margin-top: var(--space-3);
  width: 100%;
}

.sub-tab-filter {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  flex: 1;
  justify-content: center;
  padding: var(--space-3) var(--space-4);
  font-size: var(--text-base);
  font-weight: 600;
  color: var(--text-secondary);
  background: var(--glass-bg);
  border: 1px solid var(--glass-border);
  border-radius: var(--radius-lg);
  cursor: pointer;
  transition: background var(--duration-fast) var(--easing-standard),
              color var(--duration-fast) var(--easing-standard),
              transform var(--duration-fast) var(--easing-standard);
}

.sub-tab-filter:hover {
  color: var(--text-primary);
  background: var(--glass-bg-soft);
  transform: scale(1.02);
}

.sub-tab-filter:active {
  transform: scale(0.98);
}

.sub-tab-filter.active {
  color: var(--text-primary);
  background: var(--glass-bg-strong);
  box-shadow: 0 0 0 2px var(--color-joy);
}

.sub-tab-filter svg {
  width: 18px;
  height: 18px;
}
```

### Edge Cases

- **Long names**: Not applicable — button labels are fixed ("Open", "Completed")
- **Few chores**: Buttons remain same size regardless of count
- **Touch targets**: Larger padding improves mobile tap area
- **Active indicator**: 2px joy-colored ring clearly shows selected state

### Validation Plan

1. Child opens Chores tab → taps "My Chores" sub-tab
2. "Open" and "Completed" buttons visible below sub-tabs
3. Buttons are larger than before, centered, with space around them
4. Each button shows icon + text in same row (Circle + "Open", CheckCircle + "Completed")
5. Tap "Completed" → active state shows joy-colored ring, list filters
6. Tap "Open" → switches back, ring moves to Open button
7. Run `npm run lint` and `npm run build`
8. Deploy via `npx firebase deploy --only hosting`
