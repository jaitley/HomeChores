# HomeChores - Design PRD (Product Requirements Document)

## Project Overview
**Product**: HomeChores - Family Chore Management App  
**Goal**: Redesign the existing functional but generic UI into a distinctive, playful, colorful, production-grade interface that delights families managing household chores.

---

## Design Vision

### Aesthetic Direction: **Playful & Colorful**
- **Mood**: Joyful, energetic, approachable - makes chores feel like a game
- **Core Concept**: "Chores as adventures" - each task is a mini-quest with rewards
- **Personality**: Friendly, encouraging, slightly whimsical but not childish

### Key Differentiators
1. **Gamified visual language** - Progress rings, achievement badges, confetti celebrations
2. **Character-driven** - Illustrated family members / chore mascots
3. **Color-coded chore categories** - Instant visual scanning
4. **Delightful micro-interactions** - Drag-to-claim, swipe-to-complete, bounce animations
5. **Responsive personality** - UI reacts to time of day, streak counts, family milestones

---

## Color System

### Primary Palette (Playful & Energetic)
```css
/* Core Brand Colors */
--color-joy: #FF6B6B;        /* Coral red - primary actions, highlights */
--color-sunshine: #FFD93D;   /* Warm yellow - rewards, stars, warnings */
--color-mint: #6BCB77;       /* Fresh green - completion, success, nature */
--color-sky: #4D96FF;        /* Bright blue - info, water chores, calm */
--color-lavender: #B19CD9;   /* Soft purple - creative chores, bedtime */
--color-peach: #FFB39E;      /* Warm orange - kitchen, cooking chores */

/* Neutral Support */
--color-cream: #FFF8F0;      /* Warm off-white background */
--color-charcoal: #2D2D2D;   /* Dark text (not pure black) */
--color-slate: #6B7280;      /* Secondary text */
--color-mist: #E8ECEF;       /* Borders, dividers */
```

### Semantic Color Mapping
| Chore Category | Color | Icon |
|---|---|---|
| Cleaning | `--color-mint` | 🧽 |
| Kitchen | `--color-peach` | 🍳 |
| Laundry | `--color-sky` | 👕 |
| Outdoor | `--color-joy` | 🌿 |
| Organizing | `--color-lavender` | 📦 |
| Pet Care | `--color-sunshine` | 🐾 |
| Custom | `--color-charcoal` | ✨ |

### Gradients & Effects
```css
--gradient-joy: linear-gradient(135deg, #FF6B6B 0%, #FF8E8E 100%);
--gradient-sunrise: linear-gradient(135deg, #FFD93D 0%, #FF6B6B 100%);
--gradient-ocean: linear-gradient(135deg, #4D96FF 0%, #6BCB77 100%);
--gradient-magic: linear-gradient(135deg, #B19CD9 0%, #FF6B6B 100%);
--gradient-card: linear-gradient(145deg, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0.6) 100%);
```

---

## Typography System

### Font Choices (Distinctive & Characterful)
```css
/* Display Font - Playful, rounded, energetic */
--font-display: 'Quicksand', 'Nunito', 'Comfortaa', system-ui;
/* Weight: 700 (bold), 500 (medium) */

/* Body Font - Highly readable, friendly */
--font-body: 'DM Sans', 'Plus Jakarta Sans', 'Inter', system-ui;
/* Weight: 400 (regular), 500 (medium), 600 (semibold) */

/* Mono - For rewards/amounts */
--font-mono: 'JetBrains Mono', 'Space Mono', monospace;
/* Weight: 600 */
```

### Type Scale
```css
--text-xs: 0.7rem;     /* 11px - Labels, badges */
--text-sm: 0.8125rem;  /* 13px - Secondary info */
--text-base: 0.9375rem; /* 15px - Body */
--text-lg: 1.125rem;   /* 18px - Card titles */
--text-xl: 1.375rem;   /* 22px - Section headers */
--text-2xl: 1.75rem;   /* 28px - Page titles */
--text-3xl: 2.5rem;    /* 40px - Hero numbers */
--text-4xl: 3.5rem;    /* 56px - Celebration numbers */
```

---

## Spacing & Layout System

### Base Unit: 8px
```css
--space-1: 4px;
--space-2: 8px;
--space-3: 12px;
--space-4: 16px;
--space-5: 20px;
--space-6: 24px;
--space-8: 32px;
--space-10: 40px;
--space-12: 48px;
--space-16: 64px;
```

### Border Radius Scale
```css
--radius-sm: 8px;
--radius-md: 12px;
--radius-lg: 16px;
--radius-xl: 24px;
--radius-full: 9999px;
--radius-blob: 60% 40% 30% 70% / 60% 30% 70% 40%; /* Organic shapes */
```

### Shadow System (Layered, Playful)
```css
--shadow-sm: 0 2px 8px rgba(45,45,45,0.06);
--shadow-md: 0 4px 16px rgba(45,45,45,0.08);
--shadow-lg: 0 8px 32px rgba(45,45,45,0.1);
--shadow-xl: 0 16px 48px rgba(45,45,45,0.12);
--shadow-colored: 0 8px 32px rgba(255,107,107,0.25); /* Joy color */
--shadow-inner: inset 0 2px 4px rgba(0,0,0,0.05);
```

---

## Component Library

### 1. Chore Card (Core Component)
**States**: Open → Claimed → In Progress → Complete → Celebrated
```
┌─────────────────────────────────────────────────────┐
│  🏷️ Category Badge          💰 $5.00  ⭐ 3 stars    │
│                                                     │
│  🎨 [Illustration: Chore-specific mascot]           │
│                                                     │
│  "Wash the dishes"                                  │
│  Scrub plates, load dishwasher, wipe counters       │
│                                                     │
│  📅 Due: Tomorrow  👤 Unassigned  ⏱️ 20 min        │
│                                                     │
│  [CLAIM CHORE]        [VIEW DETAILS]                │
└─────────────────────────────────────────────────────┘
```

**Variations**:
- **Open**: Bright border, "Claim" CTA prominent
- **Claimed**: User avatar, "In Progress" badge, progress ring
- **Complete**: Confetti burst animation, celebration state
- **Overdue**: Gentle pulse animation, friendly reminder tone

### 2. Stat Cards (Dashboard)
```
┌─────────────┐  ┌─────────────┐  ┌─────────────┐  ┌─────────────┐
│     12      │  │     8       │  │     3       │  │   $24.50    │
│  CHORES     │  │  DONE       │  │  STREAK     │  │  EARNED     │
│   THIS WK   │  │  THIS WK    │  │   DAYS      │  │  THIS MO    │
└─────────────┘  └─────────────┘  └─────────────┘  └─────────────┘
```
- Animated number count-up on load
- Color-coded to category
- Subtle hover/tap scale animation

### 3. Family Member Avatars
- Illustrated character system (not photos)
- 8 base characters × 6 skin tones × 4 hair styles = 192 combos
- Animated states: idle (blink), working (bounce), celebrating (confetti)

### 4. Tab Navigation (Playful)
```
┌────────────────────────────────────────────────────────┐
│  🏠 MY CHORES    🎯 OPEN QUESTS    👥 TEAM BOARD    ➕  │
│     ●                     ○                       +    │
└────────────────────────────────────────────────────────┘
```
- Animated indicator slides between tabs
- Icon + label, responsive (icons only on mobile)
- Badge counts on each tab

### 5. Add Chore Modal (Wizard-style)
**Step 1**: Pick Category → **Step 2**: Details → **Step 3**: Assign/Reward → **Step 4**: Celebrate
- Progress indicator at top
- Live preview of chore card on right
- Confetti on submit

### 6. Empty States (Delightful)
```
     🧹
    /   \
   |  •  |   "No chores right now!"
    \___/    "Enjoy the calm while it lasts ☕"
```
- Unique illustration per empty state
- Rotating friendly messages

---

## Animation & Motion System

### Principles
- **Spring physics** for natural feel (cubic-bezier(0.34, 1.56, 0.64, 1))
- **Staggered reveals** - 50ms delay per item
- **Meaningful motion** - Every animation communicates state change
- **Respect prefers-reduced-motion**

### Key Animations
| Trigger | Animation | Duration |
|---|---|---|
| Page load | Staggered fade + slide up (cards) | 600ms |
| Tab switch | Slide + crossfade content | 300ms |
| Claim chore | Card morph → user column | 400ms |
| Complete chore | Confetti burst + scale + checkmark | 800ms |
| Add chore | Modal slide up + backdrop blur | 300ms |
| Hover card | Lift + glow shadow | 200ms |
| Pull to refresh | Elastic bounce + spinner | - |

### Celebration Moments
- **First chore ever**: Full-screen confetti + "Welcome to the team!"
- **7-day streak**: Fire animation + "On fire! 🔥"
- **Family milestone** (50 chores): Golden confetti + badge unlock
- **Level up**: Particle burst + new title reveal

---

## Responsive Breakpoints

```css
--bp-mobile: 480px;    /* Single column, bottom nav */
--bp-tablet: 768px;    /* Two column grid, side tabs */
--bp-desktop: 1024px;  /* Three column, full tabs */
--bp-wide: 1440px;     /* Max width container */
```

### Mobile-First Adaptations
- Bottom tab bar (thumb-friendly)
- Swipe gestures: swipe right to claim, left to skip
- Pull-to-refresh on dashboard
- Collapsible sections

---

## Accessibility Requirements

- **WCAG 2.1 AA** minimum
- Color contrast: 4.5:1 for text, 3:1 for UI elements
- Focus visible states on all interactive elements
- Semantic HTML structure
- ARIA labels for icon-only buttons
- Reduced motion: disable non-essential animations
- Screen reader: chore status announced on change
- Touch targets: minimum 44×44px

---

## Technical Implementation Notes

### Architecture
- Single HTML file (public/index.html) with embedded CSS/JS
- Vanilla ES6 modules (no build step)
- Firebase SDK via CDN (compat mode)
- CSS Custom Properties for theming
- IntersectionObserver for scroll animations

### Performance Budget
- Initial paint < 1.5s
- Interactive < 3s
- Total JS < 50KB gzipped
- CSS < 15KB gzipped
- No external font blocking (font-display: swap)

### Browser Support
- Modern evergreen browsers (last 2 versions)
- iOS Safari 15+, Chrome 100+, Firefox 95+, Edge 100+

---

## Success Metrics (Design KPIs)

| Metric | Target |
|---|---|
| Time to first chore claim | < 30 seconds |
| Daily active users (family) | > 60% |
| Chore completion rate | > 80% |
| "Delight" survey score | > 4.5/5 |
| Return rate (7-day) | > 40% |

---

## Design Tokens Export (for implementation)

```json
{
  "colors": { /* full palette above */ },
  "typography": { /* font families, scale */ },
  "spacing": { /* space scale */ },
  "radius": { /* radius scale */ },
  "shadows": { /* shadow scale */ },
  "animation": {
    "easing": "cubic-bezier(0.34, 1.56, 0.64, 1)",
    "durations": { "fast": 150, "base": 300, "slow": 500, "celebration": 800 }
  },
  "breakpoints": { /* bp values */ }
}
```

---

## Implementation Priority

### Phase 1: Foundation (Week 1)
- [ ] Color system & CSS variables
- [ ] Typography setup + font loading
- [ ] Base layout & responsive grid
- [ ] Component primitives (Button, Card, Badge, Avatar)

### Phase 2: Core Components (Week 2)
- [ ] Chore Card (all states)
- [ ] Dashboard stats cards
- [ ] Tab navigation
- [ ] Family member system

### Phase 3: Interactions & Delight (Week 3)
- [ ] Claim/complete animations
- [ ] Confetti system
- [ ] Empty states
- [ ] Add chore wizard

### Phase 4: Polish (Week 4)
- [ ] Micro-interactions
- [ ] Accessibility audit
- [ ] Performance optimization
- [ ] Cross-browser testing
- [ ] Documentation

---

## Risks & Mitigations

| Risk | Mitigation |
|---|---|
| Animation performance on low-end devices | CSS-only animations, `will-change`, reduce-motion fallback |
| Firebase latency affecting perceived speed | Optimistic UI updates, skeleton loaders |
| Color blindness accessibility | Test with simulators, don't rely on color alone |
| Scope creep on illustrations | Start with emoji/Unicode, upgrade to SVGs later |
| Maintenance burden of custom design | Design tokens, component library, Storybook-style docs |

---

## Approval Checklist

- [ ] Stakeholder review of aesthetic direction
- [ ] Accessibility audit passed
- [ ] Performance budget met
- [ ] Cross-browser testing complete
- [ ] Design system documented
- [ ] Handoff assets prepared

---

*Document Version: 1.0*  
*Created: 2026-08-17*  
*Author: Design Team*  
*Status: Draft - Ready for Implementation*