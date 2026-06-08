<!-- Generated: 2026-06-07 | Files scanned: 42 | Token estimate: ~850 -->

# Dependencies Codemap

**Last Updated:** 2026-06-07  
**External Dependencies:** 0 (vanilla JavaScript)  
**Module System:** ES6 modules (native imports)  
**Build Tool:** None (static files served directly)

---

## External Dependencies

**None.** The project uses:
- Native browser APIs (IndexedDB, localStorage, fetch, Service Worker)
- Vanilla JavaScript (no frameworks)
- Vanilla CSS (no preprocessors)
- Vanilla HTML5

**Rationale:** Keep PWA lightweight and cacheable by Service Worker. Avoid npm dependencies that increase bundle size.

---

## Internal Module Dependency Graph

### Entry Point & Bootstrap

```
index.html
  └── <script type="module" src="./app.js">
      
      app.js (main orchestrator)
        ├── imports core/theme.js
        ├── imports core/router.js
        ├── imports ui/drawerNav.js
        ├── imports features/dashboard/dashboard.view.js
        ├── imports features/pets/pets.view.js
        ├── imports features/expenses/expenses.view.js
        ├── imports features/weight/weight.view.js
        ├── imports features/medical/medical.view.js
        └── imports features/calculator/calculator.view.js
```

---

## Core Modules (`core/`)

### Router (`core/router.js`)

**Exports:**
```javascript
registerRoute(pattern, handler)
navigate(path)
getParams()
start()
```

**Imports:** None (pure functions)

**Imported by:**
- app.js (registerRoute, start)
- dashboard.view.js (navigate)
- pets.view.js (navigate)
- expenses.view.js (navigate)
- weight.view.js (navigate)
- medical.view.js (navigate)
- calculator.view.js (navigate)
- ui/drawerNav.js (navigate on link click)

**Pattern:** Hash-based SPA router with regex pattern matching and param extraction.

---

### Database (`core/db.js`)

**Exports:**
```javascript
openDB() → Promise<IDBDatabase>
idbReq(request) → Promise<result>
```

**Imports:** None (pure IndexedDB API wrapper)

**Imported by:**
- core/repository.js (openDB, idbReq)

**Responsibility:** Manage IndexedDB initialization, schema creation, transaction promises.

---

### Repository (`core/repository.js`)

**Exports:**
```javascript
createRepository(storeName) → Repository<T>
```

**Imports:**
- core/db.js (openDB)
- core/id.js (generateId)

**Imported by:**
- features/pets/pets.repo.js
- features/expenses/expenses.repo.js
- features/weight/weight.repo.js
- features/medical/medical.repo.js

**Responsibility:** Factory for CRUD repositories. Wraps IndexedDB transactions in promise-based interface.

---

### ID Generator (`core/id.js`)

**Exports:**
```javascript
generateId() → string
```

**Imports:** None

**Imported by:**
- core/repository.js (auto-generate on create)

**Responsibility:** Generate unique IDs (UUID or similar).

---

### Events (`core/events.js`)

**Exports:**
```javascript
on(eventName, handler) → unsubscribe()
emit(eventName, payload)
EVENTS = { PETS_CHANGED, EXPENSES_CHANGED, WEIGHTS_CHANGED, MEDICAL_CHANGED }
```

**Imports:** None (pure pub/sub implementation)

**Imported by:**
- features/*/api.js (emit on CRUD)
- features/*/view.js (listen for re-render)
- dashboard.view.js (listen for changes from other views)

**Responsibility:** Event bus for decoupled communication between features.

---

### Theme (`core/theme.js`)

**Exports:**
```javascript
initTheme()
toggleTheme()
```

**Imports:** None (uses localStorage and DOM API)

**Imported by:**
- app.js (initTheme)
- ui/drawerNav.js (toggleTheme on toggle click)

**Responsibility:** Manage light/dark theme state in localStorage and `data-theme` attribute.

---

## UI Components (`ui/`)

### Drawer Navigation (`ui/drawerNav.js`)

**Exports:**
```javascript
initDrawer(drawerEl)
setDrawerActiveItem(hash)
```

**Imports:**
- core/theme.js (toggleTheme)
- core/router.js (navigate implicitly via links)

**Imported by:**
- app.js (initDrawer, setDrawerActiveItem)

**Dependency chain:**
```
drawerNav.js
  ├── reads core/theme.js (toggleTheme)
  └── listens to hashchange → setDrawerActiveItem()
```

---

### Modal (`ui/modal.js`)

**Exports:**
```javascript
showModal(html, onClose)
showForm(formHtml, onSubmit)
closeModal()
```

**Imports:** None

**Imported by:**
- features/*/view.js (show forms for create/edit)

**Usage examples:**
```javascript
// In expenses.view.js
const html = `<form>...</form>`;
modal.showForm(html, onSubmit);
```

---

### Toast (`ui/toast.js`)

**Exports:**
```javascript
showToast(message, type)
```

**Imports:** None

**Imported by:**
- features/*/view.js (show success/error messages)

---

### Other UI Modules

| Module | Exports | Imports | Used By |
|--------|---------|---------|---------|
| `confirm.js` | `showConfirm(message, onConfirm, onCancel)` | none | pets.view, expenses.view (before delete) |
| `imagePicker.js` | `renderImagePicker()`, `displayBlob()`, `getImageData()` | none | pets.view (pet photo) |
| `photoViewer.js` | `showPhotoViewer(imageUrl)` | none | pet card click handler |
| `emptyState.js` | `renderEmptyState(container, config)` | none | pets.view, expenses.view (no data) |
| `lineChart.js` | `renderChart(container, series)` | none | weight.view (chart render) |
| `bottomNav.js` | `renderBottomNav()`, `setActiveTab()` | core/router | app.js (legacy, drawer primary) |

---

## Feature Modules (`features/`)

### Pet Feature

```
features/pets/
  ├── pets.repo.js
  │   └── imports core/repository.js
  │
  ├── pets.api.js
  │   ├── imports pets.repo.js
  │   ├── imports core/events.js (emit PETS_CHANGED)
  │   └── exports: listPets(), getPet(), getPetName(), SPECIES_*, GENDER_*
  │
  └── pets.view.js
      ├── imports pets.api.js
      ├── imports features/expenses/expenses.api.js (list expenses for pet)
      ├── imports features/weight/weight.api.js (latest weight)
      ├── imports features/medical/medical.repo.js (list medical)
      ├── imports core/router.js (navigate, getParams)
      ├── imports core/events.js (listen PETS_CHANGED)
      ├── imports ui/modal.js (edit form)
      ├── imports ui/toast.js (feedback)
      ├── imports ui/imagePicker.js (pet photo)
      └── exports: render(container, params)
```

**Data flow:**
```
pets.view.js (form)
  → calls pets.api.js (listPets, createPet, updatePet, deletePet)
    → calls pets.repo.js (findAll, create, update, remove)
      → core/repository.js (IndexedDB transaction)
  → emit EVENTS.PETS_CHANGED
  → listeners (dashboard.view, other views) re-render
```

---

### Expenses Feature

```
features/expenses/
  ├── expenses.repo.js
  │   └── imports core/repository.js
  │
  ├── expenses.api.js
  │   ├── imports expenses.repo.js
  │   ├── imports core/events.js (emit EXPENSES_CHANGED)
  │   └── exports: listByPet(), getMonthlyTotal(), getMonthlyTotalAll(), 
  │               listRecent(), getCategoryInfo(), EXPENSE_CATEGORIES
  │
  └── expenses.view.js
      ├── imports expenses.api.js
      ├── imports features/pets/pets.api.js (pet list, names)
      ├── imports core/router.js (navigate)
      ├── imports core/events.js (listen EXPENSES_CHANGED)
      ├── imports ui/modal.js (form)
      ├── imports ui/toast.js (feedback)
      └── exports: render(container, params)
```

**Computed values (in api.js):**
```javascript
getMonthlyTotal(petId, yearMonth)
  → calls listByPet(petId)
  → filter by yearMonth prefix
  → sum amounts
  → return total

getMonthlyTotalAll(yearMonth)
  → calls expensesRepo.findAll()
  → filter by yearMonth
  → sum amounts
  → return total
```

---

### Weight Feature

```
features/weight/
  ├── weight.repo.js
  │   └── imports core/repository.js
  │
  ├── weight.api.js
  │   ├── imports weight.repo.js
  │   ├── imports core/events.js (emit WEIGHTS_CHANGED)
  │   └── exports: listByPet(), getLatestWeight(), getSeries()
  │
  └── weight.view.js
      ├── imports weight.api.js
      ├── imports features/pets/pets.api.js (pet list)
      ├── imports core/router.js (navigate)
      ├── imports core/events.js (listen WEIGHTS_CHANGED)
      ├── imports ui/lineChart.js (render chart)
      ├── imports ui/modal.js (form)
      ├── imports ui/toast.js (feedback)
      └── exports: render(container, params)
```

**Chart rendering:**
```javascript
const series = await weight.api.getSeries(petId);
// series = [{ x: "2026-01-15", y: 5.2 }, ...]
lineChart.renderChart(container, series);
```

---

### Medical Feature

```
features/medical/
  ├── medical.repo.js
  │   ├── imports core/repository.js
  │   └── exports: medicalRepo, listByPet()
  │
  └── medical.view.js
      ├── imports medical.repo.js
      ├── imports features/pets/pets.api.js (pet list)
      ├── imports core/router.js
      ├── imports core/events.js (listen MEDICAL_CHANGED)
      ├── imports ui/modal.js
      ├── imports ui/toast.js
      └── exports: render(container, params)
```

**Note:** Medical feature uses repo directly (no separate api.js layer yet).

---

### Calculator Feature

```
features/calculator/
  ├── calculator.data.js
  │   └── exports: RER_COEFF, RER_EXP, TREAT_MAX_RATIO, WL_K (constants)
  │
  ├── calculator.core.js
  │   ├── imports calculator.data.js
  │   └── exports: calculateFeeding(), weightLossRate() (pure math)
  │
  └── calculator.view.js
      ├── imports calculator.core.js
      ├── imports calculator.data.js
      ├── imports features/pets/pets.api.js (pet list, latest weight)
      ├── imports core/router.js
      └── exports: render(container, params)
```

**Real-time calculation:**
```
User types in input field
  → oninput event
  → call calculateFeeding({ species, currentWeightKg, ... })
  → display results (RER, DER, portions)
  → no storage, no events
```

---

### Dashboard Feature

```
features/dashboard/
  └── dashboard.view.js
      ├── imports features/pets/pets.api.js (listPets)
      ├── imports features/expenses/expenses.api.js 
      │   └── getMonthlyTotal(), getMonthlyTotalAll(), listRecent()
      ├── imports features/weight/weight.api.js (getLatestWeight)
      ├── imports features/medical/medical.repo.js (listByPet)
      ├── imports core/router.js (navigate)
      ├── imports core/events.js (listen EXPENSES_CHANGED, WEIGHTS_CHANGED)
      ├── imports ui/emptyState.js
      ├── imports ui/imagePicker.js (displayBlob)
      └── exports: render(container, params)
```

**Aggregated view:**
Dashboard pulls from multiple features to show unified summary.

---

## Import Map (by destination)

### What imports what?

**Most imported modules:**
1. `core/repository.js` ← imported by all `*.repo.js`
2. `core/router.js` ← imported by all views
3. `core/events.js` ← imported by all `*.api.js` and views
4. Feature `*.api.js` ← imported by views, dashboard

**Dependency depth:**
```
app.js
  ├── depth 1: core/*, ui/drawerNav.js, features/*/view.js
  │
  ├── depth 2: features/*/api.js, ui/modal.js, etc.
  │
  └── depth 3: core/repository.js, core/db.js
```

**Max depth:** 3 layers (manageable, no circular dependencies)

---

## Circular Dependency Check

**Status:** No circular dependencies detected.

**Patterns that prevent cycles:**
- Views import APIs but APIs don't import views
- APIs emit events; views subscribe to events (decoupled)
- Core modules (db, router, events) have no imports from features
- Features don't import each other directly (use dashboard for aggregation)

---

## Service Worker Dependency

**sw.js:**
- Standalone script (not a module)
- Pre-lists all static assets to cache on install
- No imports; uses browser Cache API and fetch events
- Not imported by any other module

**Asset list in sw.js must be kept in sync with:**
- New `.js` files added to features/
- New `.css` files added to styles/
- Changes to core/, ui/, features/ directories

**Current cache list:** 42 files (as of 2026-06-07)

---

## Import Order & Initialization

**Bootstrap sequence (app.js):**

```
1. import { initTheme } from './core/theme.js'           // sync
2. import { registerRoute, start } from './core/router.js' // sync
3. import { initDrawer, ... } from './ui/drawerNav.js'    // sync
4-9. import feature views (sync)

10. DOMContentLoaded event fires
    ├── initTheme()            // restore theme from localStorage
    ├── initDrawer()           // populate drawer HTML
    ├── document.addEventListener('theme-btn') // theme toggle
    ├── registerRoute(...) × 7 // register all routes
    ├── start()                // begin hash router
    └── navigator.serviceWorker.register('./sw.js') // async, non-blocking
```

**All imports are ES6 `import` statements (top-level module scope).** No dynamic imports in critical path (calculator.view may lazy-load chart if heavy).

---

## File Structure & Dependencies Summary

```
d:\AI-CLAUDE\寵物紀錄app\
├── index.html          (entry point, references app.js)
├── app.js              (orchestrator, imports core + views)
├── sw.js               (service worker, standalone)
├── manifest.json       (PWA metadata)
├── icon.svg            (app icon)
│
├── core/               (shared, no cross-imports)
│   ├── db.js           (IndexedDB wrapper)
│   ├── repository.js   (CRUD factory, imports db.js, id.js)
│   ├── id.js           (UUID generator)
│   ├── router.js       (SPA router, pure)
│   ├── events.js       (pub/sub, pure)
│   └── theme.js        (localStorage, pure)
│
├── ui/                 (shared components, minimal imports)
│   ├── drawerNav.js    (nav UI, imports core/theme.js)
│   ├── modal.js        (modal overlay)
│   ├── toast.js        (notifications)
│   ├── confirm.js      (dialogs)
│   ├── imagePicker.js  (photo upload)
│   ├── photoViewer.js  (photo modal)
│   ├── emptyState.js   (empty template)
│   ├── lineChart.js    (chart render)
│   └── bottomNav.js    (legacy nav)
│
├── styles/             (CSS only, no imports)
│   ├── tokens.css      (design tokens)
│   ├── base.css        (reset, typography)
│   ├── components.css  (UI elements)
│   └── views.css       (page styles)
│
└── features/           (modular features)
    ├── pets/
    │   ├── pets.repo.js   (imports core/repository.js)
    │   ├── pets.api.js    (imports *.repo.js, core/events.js)
    │   └── pets.view.js   (imports *.api.js, core/*, ui/*)
    │
    ├── expenses/
    │   ├── expenses.repo.js
    │   ├── expenses.api.js
    │   └── expenses.view.js
    │
    ├── weight/
    │   ├── weight.repo.js
    │   ├── weight.api.js
    │   └── weight.view.js
    │
    ├── medical/
    │   ├── medical.repo.js
    │   └── medical.view.js
    │
    ├── calculator/
    │   ├── calculator.data.js  (constants, no imports)
    │   ├── calculator.core.js  (pure math, imports *.data.js)
    │   └── calculator.view.js  (imports *.core.js, core/*, ui/*)
    │
    └── dashboard/
        └── dashboard.view.js   (imports all feature APIs, core/*, ui/*)
```

---

## Module Responsibility Matrix

| Module Type | Responsibility | Example |
|-------------|-----------------|---------|
| `core/*.js` | Platform/app infrastructure | routing, events, storage, theme |
| `ui/*.js` | Reusable UI components | modal, toast, chart |
| `features/*/api.js` | Business logic, CRUD interface | expense filtering, monthly totals |
| `features/*/repo.js` | Data access (IndexedDB) | query by index, transaction handling |
| `features/*/view.js` | DOM rendering, user interaction | form submission, list render |
| `features/*/data.js` | Data constants | expense categories, RER coefficients |
| `features/*/core.js` | Pure computation | feeding calculator math |

---

## Future Refactoring Opportunities

1. **Extract shared forms** → `ui/forms.js` (pet form, expense form, etc.)
2. **Extract shared list rendering** → `ui/listRenderer.js`
3. **Consolidate medical API** → move `listByPet()` from repo to api.js
4. **Add error boundary** → wrap view renders in try-catch
5. **Lazy-load heavy modules** → calculator.core only when route changes to calculator

