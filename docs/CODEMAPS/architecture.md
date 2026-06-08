<!-- Generated: 2026-06-07 | Files scanned: 42 | Token estimate: ~950 -->

# Architecture Codemap

**Last Updated:** 2026-06-07  
**Language:** JavaScript (vanilla, no framework)  
**Storage:** IndexedDB (client-side only)  
**Routing:** Hash-based SPA (`#/`)  
**PWA:** Service Worker with Cache-First strategy

---

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                    Browser (PWA)                             │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌──────────────────────────────────────────────────────┐   │
│  │              UI Layer (HTML + CSS)                   │   │
│  │  ┌─────────────┬────────────┬──────────────────┐     │   │
│  │  │  App Header │  Main View │  Bottom Nav      │     │   │
│  │  │  (Dark/Light│            │                  │     │   │
│  │  │   Toggle)   │  (Routed)  │  Drawer Nav      │     │   │
│  │  │             │            │  (Overlay)       │     │   │
│  │  └─────────────┴────────────┴──────────────────┘     │   │
│  │          ↓ Events & Navigation                       │   │
│  │  ┌─────────────────────────────────────────────┐     │   │
│  │  │    Core Layer                              │     │   │
│  │  │  • router.js     (hash → handler)           │     │   │
│  │  │  • theme.js      (light/dark + localStorage)│     │   │
│  │  │  • events.js     (pub/sub: CRUD events)     │     │   │
│  │  │  • id.js         (UUID generation)          │     │   │
│  │  └─────────────────────────────────────────────┘     │   │
│  │          ↓ Data Flow (via Repository)                │   │
│  │  ┌─────────────────────────────────────────────┐     │   │
│  │  │    Feature Layer                           │     │   │
│  │  │  *.api.js   (public interface)              │     │   │
│  │  │  *.view.js  (render to DOM)                 │     │   │
│  │  │  *.repo.js  (repository instance)           │     │   │
│  │  └─────────────────────────────────────────────┘     │   │
│  │          ↓ CRUD Operations                            │   │
│  │  ┌─────────────────────────────────────────────┐     │   │
│  │  │    Repository Layer (core/repository.js)   │     │   │
│  │  │  • findAll() / findById() / create()        │     │   │
│  │  │  • update() / remove() / queryByIndex()     │     │   │
│  │  │  • Wraps IndexedDB transactions             │     │   │
│  │  └─────────────────────────────────────────────┘     │   │
│  │          ↓ Database Transactions                      │   │
│  │  ┌─────────────────────────────────────────────┐     │   │
│  │  │    DB Layer (core/db.js)                    │     │   │
│  │  │  • openDB() — initialize schema             │     │   │
│  │  │  • idbReq() — promise wrapper               │     │   │
│  │  └─────────────────────────────────────────────┘     │   │
│  └──────────────────────────────────────────────────────┘   │
│                          ↓                                    │
│  ┌──────────────────────────────────────────────────────┐   │
│  │         IndexedDB Storage (Client-Side)             │   │
│  │  • pets          (keyPath: id)                       │   │
│  │  • expenses      (keyPath: id)                       │   │
│  │  • weights       (keyPath: id)                       │   │
│  │  • medical       (keyPath: id)                       │   │
│  │  • settings      (keyPath: key)                      │   │
│  └──────────────────────────────────────────────────────┘   │
│                          ↑                                    │
│  ┌──────────────────────────────────────────────────────┐   │
│  │    Service Worker (sw.js)                            │   │
│  │  • Cache-First strategy for all assets              │   │
│  │  • Pre-caches HTML/CSS/JS on install                │   │
│  │  • Falls back to network if cache miss              │   │
│  │  • Navigation requests → serve index.html (SPA)     │   │
│  └──────────────────────────────────────────────────────┘   │
│                                                               │
└─────────────────────────────────────────────────────────────┘
```

---

## Data Flow Pattern

### User Action → View Update Cycle

```
1. User clicks button in UI
   ↓
2. View (*.view.js) calls Feature API (*.api.js)
   ↓
3. Feature API queries/mutates Repository (*.repo.js)
   ↓
4. Repository executes IndexedDB transaction (core/db.js)
   ↓
5. Feature API emits CRUD event (core/events.js)
   ↓
6. Other views listen to events, re-render on change
   ↓
7. DOM updated, user sees result
```

### Example: Add Expense

```
expenses.view.js (form submission)
  ↓ calls
expensesApi.createExpense()
  ↓ calls
expensesRepo.create({ petId, amount, category, date, note })
  ↓ calls
repository.create() with IndexedDB transaction
  ↓ emits
events.emit(EVENTS.EXPENSES_CHANGED, { action: 'create' })
  ↓ listened by
dashboard.view.js re-renders summary banner
```

---

## Routing (Hash-Based SPA)

| Route | View | Purpose |
|-------|------|---------|
| `#/` | dashboard.view.js | Pets summary, monthly spending, recent expenses |
| `#/pets` | pets.view.js | List all pets, add/edit/delete pet |
| `#/pets/:id` | pets.view.js | Pet detail, edit, remove |
| `#/pets/new` | pets.view.js | Create new pet |
| `#/expenses` | expenses.view.js | All expenses, pie chart, monthly breakdown |
| `#/weight` | weight.view.js | Weight tracking by pet, line chart |
| `#/medical` | medical.view.js | Medical records by pet |
| `#/calculator` | calculator.view.js | Feeding calculator (RER → DER → portion) |

**Router Core Logic:**
- `router.registerRoute(pattern, handler)` — register route
- `router.navigate(path)` — set `window.location.hash`
- `router.getParams()` — extract `:id` from pattern
- `router.start()` — listen to `hashchange`, execute handler

---

## Features Overview

| Feature | Files | Responsibility |
|---------|-------|-----------------|
| **pets** | pets.api.js, pets.view.js, pets.repo.js | Pet CRUD, species/gender labels |
| **expenses** | expenses.api.js, expenses.view.js, expenses.repo.js | Expense CRUD, category icons, monthly totals |
| **weight** | weight.api.js, weight.view.js, weight.repo.js | Weight tracking, line chart data |
| **medical** | medical.view.js, medical.repo.js | Medical records (vet visits, treatment) |
| **dashboard** | dashboard.view.js | Home view: summary banner, pet cards, quick links |
| **calculator** | calculator.core.js, calculator.data.js, calculator.view.js | RER/DER feeding calculation |

---

## UI Components (core/ui/)

| Module | Purpose |
|--------|---------|
| `drawerNav.js` | Sidebar navigation with gradient header, theme toggle |
| `bottomNav.js` | Bottom navigation bar (legacy, drawer is primary) |
| `modal.js` | Modal dialog overlay |
| `toast.js` | Toast notifications (success, error, info) |
| `confirm.js` | Confirmation dialogs |
| `imagePicker.js` | Pet photo upload/display (blob storage) |
| `photoViewer.js` | Photo gallery modal |
| `emptyState.js` | Empty state template (no data) |
| `lineChart.js` | Simple line chart for weight trends |

---

## Theme & Styling

- **tokens.css** — CSS variables (colors, typography, spacing)
- **base.css** — Reset, typography, form elements
- **components.css** — UI component styles (buttons, cards, nav)
- **views.css** — Page-specific styles (dashboard, expenses, etc.)
- **Data attr:** `data-theme="light|dark"` on `<html>` element
- **Persistence:** localStorage (key: `"pet-records-theme"`)
- **Fallback:** System preference (`prefers-color-scheme`)

---

## PWA & Offline Support

**manifest.json** — PWA metadata
```json
{
  "name": "寵物紀錄",
  "display": "standalone",
  "theme_color": "#F97316",
  "icons": [{ "src": "./icon.svg", "sizes": "any" }]
}
```

**Service Worker (sw.js)** — Cache-First strategy
- On `install`: pre-cache all assets (listed in ASSETS array)
- On `fetch`: serve from cache, fall back to network
- Navigation requests → always serve `index.html` (SPA routing)
- On `activate`: clean up old cache versions

---

## State Management

**No external state library.** State is distributed:

| Where | What | How |
|-------|------|-----|
| IndexedDB | Persistent data (pets, expenses, weights, medical, settings) | Repository pattern |
| localStorage | Theme preference | `pet-records-theme` key |
| Memory (DOM) | Current view, form inputs, modal state | Rendered as HTML |
| Events (pub/sub) | Change notifications (CRUD events) | `core/events.js` |

**Event Types:**
```javascript
EVENTS = {
  PETS_CHANGED: 'pets:changed',
  EXPENSES_CHANGED: 'expenses:changed',
  WEIGHTS_CHANGED: 'weights:changed',
  MEDICAL_CHANGED: 'medical:changed',
}
```

---

## Dependency Graph (High-Level)

```
app.js (bootstrap)
  ├── core/theme.js
  ├── core/router.js
  ├── ui/drawerNav.js
  └── features/
      ├── dashboard/dashboard.view.js
      │   ├── features/pets/pets.api.js
      │   ├── features/expenses/expenses.api.js
      │   └── features/weight/weight.api.js
      ├── pets/pets.view.js → pets.api.js → pets.repo.js
      ├── expenses/expenses.view.js → expenses.api.js → expenses.repo.js
      ├── weight/weight.view.js → weight.api.js → weight.repo.js
      ├── medical/medical.view.js → medical.repo.js
      └── calculator/calculator.view.js → calculator.core.js

core/repository.js (shared)
  └── core/db.js (IndexedDB)

ui/ components (shared)
  ├── toast.js
  ├── modal.js
  ├── confirm.js
  ├── imagePicker.js
  └── emptyState.js
```

---

## Entry Points & Initialization

**index.html:**
- Loads stylesheets: tokens → base → components → views
- Single `<div id="app">` root
- Registers Service Worker on DOMContentLoaded

**app.js:**
1. `initTheme()` — restore saved theme or system preference
2. `initDrawer()` — populate drawer navigation
3. `registerRoute()` — register all 7 routes
4. `start()` — begin hash routing
5. SW registration (async, non-blocking)

