# Suggested Chores — Implementation Plan

## Goal

When a parent opens the **Add Chore** form on the All Chores tab, show a set of
pre-defined chore **suggestions** as clickable cards. Clicking a suggestion
auto-fills the form's `title`, `durationMin`, and `earnings` fields. Parents
can edit any field before submitting, add **custom suggestions**, and
**save the current chore as a suggestion**. The suggestion list is **shared
across all parents** in the household via Firestore.

---

## Architecture Overview

```
Firestore collection: choreSuggestions
  └─ documents: { title, description, durationMin, earnings, category,
                  isDefault, createdBy, createdAt, sortOrder }

Hook: useChoreSuggestions.js  ← onSnapshot real-time listener
  ├─ suggestions[]             ← shared list (parents only)
  ├─ addSuggestion(data)       ← parent adds custom suggestion
  ├─ deleteSuggestion(id)      ← parent deletes their own suggestion
  └─ seedDefaultsIfNeeded()    ← client-side seeding on first load

Component: SuggestedChores.jsx  ← clickable suggestion cards
  ├─ onClick(suggestion) → setNewChore(...)  → populates AddChoreForm
  ├─ "Save as Suggestion" checkbox in AddChoreForm
  └─ Delete icon on parent-added suggestions (defaults locked)

Integration: App.jsx + AddChoreForm.jsx + TabNavigation.jsx
```

---

## Task 1 — Firestore Collection & Seed Data

**Collection**: `choreSuggestions`

| Field         | Type    | Required | Notes |
|---------------|---------|----------|-------|
| `title`       | string  | yes      | e.g. "Wash dishes" |
| `description` | string  | no       | Pre-filled into form description |
| `durationMin` | number  | no       | Used to auto-calculate earnings |
| `earnings`    | number  | no       | Pre-calculated from `durationMin * WAGE_PER_MINUTE` |
| `category`    | string  | no       | One of: cleaning, kitchen, laundry, outdoor, organizing, pet-care, custom |
| `isDefault`   | boolean | yes      | `true` for system seed; `false` for parent-added |
| `createdBy`   | string  | no       | UID of parent who added it; `null` for defaults |
| `createdAt`   | Timestamp | yes    | Auto-set |
| `sortOrder`   | number  | yes      | Ascending sort; defaults are 0–14, custom starts at 100 |

**Seed defaults** (15 suggestions, same as `seed-demo-data.js`):

```js
const DEFAULT_SUGGESTIONS = [
  { title: 'Take out trash',        durationMin: 8,  category: 'outdoor'   },
  { title: 'Pick up dog poop',      durationMin: 10, category: 'pet-care'  },
  { title: 'Wash dishes',           durationMin: 20, category: 'kitchen'   },
  { title: 'Vacuum living room',    durationMin: 15, category: 'cleaning'  },
  { title: 'Make bed',              durationMin: 5,  category: 'cleaning'  },
  { title: 'Feed the dog',          durationMin: 5,  category: 'pet-care'  },
  { title: 'Water plants',          durationMin: 10, category: 'outdoor'   },
  { title: 'Clean bedroom',         durationMin: 20, category: 'cleaning'  },
  { title: 'Take out recycling',    durationMin: 5,  category: 'outdoor'   },
  { title: 'Fold laundry',          durationMin: 15, category: 'laundry'   },
  { title: 'Sweep porch',           durationMin: 10, category: 'outdoor'   },
  { title: 'Wash car',              durationMin: 30, category: 'outdoor'   },
  { title: 'Mow lawn',              durationMin: 30, category: 'outdoor'   },
  { title: 'Clean bathroom',        durationMin: 20, category: 'cleaning'  },
  { title: 'Load dishwasher',       durationMin: 8,  category: 'kitchen'   },
];
```

Earnings calculated client-side as `Math.round(durationMin * (15/60) * 100) / 100`.

**Seeding strategy**: On collection read, if `suggestions` is empty on first
load, write all 15 defaults. Use a `seeded` sentinel document to avoid
re-seeding on every app open:
- Document ID `'__seeded__'` with `{ initialized: true }`
- Check exists before seeding; if missing, batch-write defaults + sentinel.

---

## Task 2 — Firestore Security Rules

File: `firestore.rules`

Add rules for `choreSuggestions`:

```firestore
// Chore Suggestions — read by parents, write/delete by parents only
match /choreSuggestions {
  allow list: if request.auth != null;
}
match /choreSuggestions/{suggestionId} {
  allow read: if request.auth != null;
  allow create: if request.auth != null &&
    exists(/databases/$(database)/documents/users/$(request.auth.uid)) &&
    get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'parent';
  allow update: if request.auth != null &&
    exists(/databases/$(database)/documents/users/$(request.auth.uid)) &&
    get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'parent' &&
    resource.data.isDefault == false; // defaults are immutable
  allow delete: if request.auth != null &&
    exists(/databases/$(database)/documents/users/$(request.auth.uid)) &&
    get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'parent' &&
    resource.data.isDefault == false; // defaults cannot be deleted
}
```

---

## Task 3 — Hook: `useChoreSuggestions`

File: `client/src/features/chores/useChoreSuggestions.js`

Follow the `onSnapshot` pattern from `useUsers.js` and `useChores.js`:

```js
import { useState, useEffect, useCallback } from 'react';
import { db } from '../../firebase';
import {
  collection, query, orderBy, onSnapshot,
  addDoc, deleteDoc, doc, getDoc, setDoc, runTransaction
} from 'firebase/firestore';
import { WAGE_PER_MINUTE, DEFAULT_SUGGESTIONS } from '../../shared/constants/choreSuggestions';

export const useChoreSuggestions = ({ user, userRole }) => {
  const [suggestions, setSuggestions] = useState([]);

  const loadSuggestions = useCallback(() => {
    if (!user || userRole !== 'parent') return () => {};
    const q = query(collection(db, 'choreSuggestions'), orderBy('sortOrder', 'asc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const items = snapshot.docs
        .filter(d => d.id !== '__seeded__')
        .map(d => ({ id: d.id, ...d.data() }));
      setSuggestions(items);
    });
    return unsubscribe;
  }, [user, userRole]);

  useEffect(() => {
    return loadSuggestions();
  }, [loadSuggestions]);

  // Seed defaults if collection is empty (first parent open)
  useEffect(() => {
    const seedIfNeeded = async () => {
      if (!user || userRole !== 'parent') return;
      const sentinel = await getDoc(doc(db, 'choreSuggestions', '__seeded__'));
      if (!sentinel.exists()) {
        const batch = /* write all defaults + sentinel */;
        await batch.commit();
      }
    };
    seedIfNeeded();
  }, [user, userRole]);

  const addSuggestion = async (data) => {
    if (!user || userRole !== 'parent') return;
    const { durationMin, title, description = '', category = 'custom' } = data;
    const earnings = Math.round(durationMin * WAGE_PER_MINUTE * 100) / 100;
    await addDoc(collection(db, 'choreSuggestions'), {
      title, description, durationMin: parseFloat(durationMin) || null,
      earnings, category, isDefault: false, createdBy: user.uid,
      createdAt: new Date(), sortOrder: 100 + Date.now() / 1000
    });
  };

  const deleteSuggestion = async (id, isDefault) => {
    if (!user || userRole !== 'parent' || isDefault) return;
    await deleteDoc(doc(db, 'choreSuggestions', id));
  };

  return { suggestions, addSuggestion, deleteSuggestion };
};
```

**Constants file**: `client/src/shared/constants/choreSuggestions.js`
- `WAGE_PER_MINUTE = 15 / 60` (shared with AddChoreForm)
- `DEFAULT_SUGGESTIONS` array
- `calculateEarnings(durationMin)` helper

---

## Task 4 — Refactor: Extract WAGE_PER_MINUTE

File: `client/src/features/chores/AddChoreForm.jsx`

Currently has `const WAGE_PER_MINUTE = 15 / 60;` inline. Extract to the shared
constants file and import both here and in `useChoreSuggestions.js`.

---

## Task 5 — Component: `SuggestedChores.jsx`

File: `client/src/features/chores/SuggestedChores.jsx`

Renders suggestion cards in a horizontal-scrollable row. Props:
- `suggestions`: array from `useChoreSuggestions`
- `onSelect(suggestion)`: callback that populates the AddChoreForm
- `currentUser`: user object (for delete permission check)

```jsx
export const SuggestedChores = ({ suggestions, onSelect, onAdd, onDelete, user }) => {
  if (!suggestions || suggestions.length === 0) return null;
  return (
    <div className="suggested-chores-section">
      <h3>Quick Add Suggestions</h3>
      <div className="suggestions-list">
        {suggestions.map(s => (
          <button key={s.id} className="suggestion-card"
            onClick={() => onSelect(s)}>
            <span className="suggestion-title">{s.title}</span>
            {s.durationMin && <span className="suggestion-meta">{s.durationMin} min</span>}
            {s.earnings && <span className="suggestion-meta">${s.earnings.toFixed(2)}</span>}
            {!s.isDefault && (
              <button className="suggestion-delete" onClick={e => {
                e.stopPropagation();
                onDelete(s.id);
              }} aria-label={`Delete ${s.title}`}>
                <Trash2 size={14} />
              </button>
            )}
          </button>
        ))}
        <button className="suggestion-card suggestion-add" onClick={onAdd}>
          <PlusCircle /> Add Custom
        </button>
      </div>
    </div>
  );
};
```

---

## Task 6 — Integrate into `AddChoreForm.jsx`

Add `SuggestedChores` component below the form. Add a "Save as Suggestion"
checkbox that, when checked on submit, also creates a suggestion doc.

Props to add:
- `suggestions`: array
- `onSelectSuggestion`: function
- `onAddSuggestion`: function (opens a quick-add modal or navigates to form with suggestion mode)
- `onDeleteSuggestion`: function

Add checkbox:
```jsx
<label className="suggestion-checkbox">
  <input type="checkbox" checked={saveAsSuggestion}
    onChange={e => setSaveAsSuggestion(e.target.checked)} />
  Save as a suggestion for future use
</label>
```

---

## Task 7 — Integrate into `App.jsx`

1. Import `useChoreSuggestions` hook.
2. Add a custom `AddChoreSuggestionForm` state for the "Add Custom" quick-add
   (or reuse existing AddChoreForm with a flag).
3. Wire up:
   ```jsx
   const { suggestions, addSuggestion, deleteSuggestion } = useChoreSuggestions({ user, userRole });
   ```
4. Pass to AddChoreForm:
   ```jsx
   <AddChoreForm
     ...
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
     onAddSuggestion={() => setShowSuggestionForm(true)}
     onDeleteSuggestion={deleteSuggestion}
     saveAsSuggestion={saveAsSuggestion}
     setSaveAsSuggestion={setSaveAsSuggestion}
   />
   ```
5. Pass `onSaveAsSuggestion={addSuggestion}` for the "save as suggestion"
   checkbox flow.

---

## Task 8 — CSS Styles (`App.css`)

Add styles for:
- `.suggested-chores-section`
- `.suggestions-list` (horizontal scrollable flex row)
- `.suggestion-card` (glass button with category color accent)
- `.suggestion-title`, `.suggestion-meta`
- `.suggestion-delete` (small trash button)
- `.suggestion-add` (add-new card style)
- `.suggestion-checkbox` (checkbox + label row)

Place new CSS block after existing chore card styles (~line 1720).

---

## Task 9 — Seed Script Update

File: `seed-demo-data.js`

Add seeding of `choreSuggestions` collection:
```js
await clearCollection('choreSuggestions');
for (const def of CHORE_DEFINITIONS) {
  batch.set(db.collection('choreSuggestions').doc(), {
    title: def.title,
    description: '',
    durationMin: def.durationMin,
    earnings: getEarnings(def.durationMin),
    category: def.category,
    isDefault: true,
    createdBy: null,
    createdAt: Timestamp.fromDate(new Date()),
    sortOrder: i
  });
}
```

---

## Task 10 — Unit Tests

File: `client/src/features/chores/__tests__/useChoreSuggestions.test.js`

Test the `calculateEarnings` helper and `DEFAULT_SUGGESTIONS` data:
- `calculateEarnings(20)` → `5.00`
- `calculateEarnings(15)` → `3.75`
- `calculateEarnings(8)` → `2.00`
- `DEFAULT_SUGGESTIONS` has 15 entries
- Each suggestion has `title`, `durationMin`, `category`

---

## Validation Plan

1. Parent opens All Chores → clicks "Add Chore" → see suggestion cards row
2. Click a suggestion card → form fields populate: title, duration, earnings
3. Click "Add Custom" → quick-add form appears
4. Fill form, check "Save as suggestion" → chore is added + suggestion saved to Firestore
5. Suggestion appears in list for other parents (shared)
6. Click delete on parent-added suggestion → removed from Firestore
7. Try to delete a default suggestion → no-op (disabled)
8. `cd client && npm run lint` passes
9. `cd client && npm run build` passes
10. `cd client && npm run test:run` passes
11. Deploy: `cd client && npm run build && cd .. && npx firebase deploy --only hosting`

---

## Open Questions

1. **Quick-add modal vs inline form**: Should "Add Custom" open a small inline form within the suggestion row, or reuse the full AddChoreForm in a "suggestion creation mode"?
2. **Search within suggestions**: For many suggestions, should there be a search/filter input to find suggestions by keyword?
3. **Category icons on suggestion cards**: Should each suggestion card show its category color accent or icon?
