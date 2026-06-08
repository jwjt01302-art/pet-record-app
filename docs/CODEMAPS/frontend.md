<!-- Generated: 2026-06-07 | Files scanned: 42 | Token estimate: ~920 -->

# Frontend Codemap

**Last Updated:** 2026-06-07  
**View Layer:** Vanilla DOM (no framework)  
**Styling:** CSS custom properties + responsive design  
**State:** Event-driven (pub/sub pattern)

---

## Page Hierarchy

Each route handler receives `(container, params)` and renders HTML into `#view`.

```
index.html
  ├── <header id="app-header">
  │   ├── Menu button (☰) → openDrawer()
  │   ├── Page title (dynamic)
  │   └── Theme toggle (🌙/☀️) → toggleTheme()
  │
  ├── <main id="view"> ← Dynamic content inserted here
  │   │
  │   ├── Dashboard (#/)
  │   │   ├── Summary banner (monthly total all pets)
  │   │   ├── Pet cards (name, species, latest weight, photo)
  │   │   ├── Quick nav grid (pets, expenses, weight, calculator)
  │   │   └── Recent expenses list (last 5)
  │   │
  │   ├── Pets (#/pets, #/pets/new, #/pets/:id)
  │   │   ├── List view (all pets + add button)
  │   │   ├── Pet form (name, species, gender, birthday, photo)
  │   │   └── Pet detail (edit, remove, weight/expense/medical history)
  │   │
  │   ├── Expenses (#/expenses)
  │   │   ├── Month/year selector
  │   │   ├── Pie chart (by category breakdown)
  │   │   ├── Monthly total banner
  │   │   ├── Expense list (filterable by pet)
  │   │   └── Add expense form (pet, category, amount, date, note)
  │   │
  │   ├── Weight (#/weight)
  │   │   ├── Pet selector dropdown
  │   │   ├── Line chart (weight over time)
  │   │   ├── Latest weight display
  │   │   └── Add weight form (date, kg)
  │   │
  │   ├── Medical (#/medical)
  │   │   ├── Pet selector dropdown
  │   │   ├── Medical records list (by date desc)
  │   │   └── Add record form (date, type, clinic, note)
  │   │
  │   └── Calculator (#/calculator)
  │       ├── Pet selector
  │       ├── Life stage selector (puppy, adult, senior for dogs)
  │       ├── Food kcal/kg input
  │       ├── Treat kcal input
  │       ├── Results (RER, DER, portion grams, per-meal)
  │       └── Weight loss mode (target weight → adjusted calories)
  │
  ├── <nav id="bottom-nav">
  │   └── Navigation items (legacy; drawer is primary in v2)
  │
  ├── <div id="drawer"> ← Drawer navigation
  │   ├── Drawer header (gradient bg: 🐾 Pet Records)
  │   ├── Nav items (Home, Pets, Expenses, Weight, Medical, Calculator)
  │   └── Footer (🌙 Dark mode toggle)
  │
  ├── <div id="drawer-backdrop"> ← Click to close drawer
  │   └── Backdrop overlay
  │
  ├── <div id="modal-overlay"> ← Managed by modal.js
  │   └── Modal dialog (add/edit forms, photo viewer)
  │
  └── <div id="toast-container"> ← Managed by toast.js
      └── Toast notifications
```

---

## View Renderers (*.view.js)

### dashboard.view.js

**Exports:** `render(container, params)`

**Renders:**
- Summary banner (monthly all-pet expenses, month/year, pet count)
- Pet cards (photo, name, species icon, latest weight, recent expenses count)
- Quick nav grid (icons + labels: pets, expenses, weight, calculator)
- Recent expenses section (pet icon, category icon, amount, date)

**Dependencies:**
- `pets.api.listPets()`
- `expenses.api.getMonthlyTotalAll(yearMonth)`
- `expenses.api.listRecent(petId, limit)`
- `weight.api.getLatestWeight(petId)`

**Event listeners:** `EXPENSES_CHANGED`, `WEIGHTS_CHANGED` → re-render

---

### pets.view.js

**Exports:** `render(container, params)`

**Routes handled:**
- `#/pets` → list all pets with add button
- `#/pets/new` → form to create pet
- `#/pets/:id` → pet detail + edit form

**Renders (list mode):**
- Pet cards (photo, name, species, gender, birthday)
- Add pet button

**Renders (detail mode):**
- Pet form (name, species, gender, birthday, photo picker)
- Action buttons (save, delete, back)
- Tabs or sections: info, weight history, expenses, medical

**Form fields:**
- Name (text, required)
- Species (select: dog, cat, other)
- Gender (select: male, female, unknown)
- Birthday (date)
- Photo (file picker → imagePicker.js)

**Event listeners:** `PETS_CHANGED` → re-render on save

---

### expenses.view.js

**Exports:** `render(container, params)`

**Renders:**
- Month/year selector (prev/next buttons)
- All-pet or pet-filtered toggle
- Monthly total banner (sum of selected month)
- Pie chart (by category, using ui/pieChart.js or basic div breakdown)
- Expense list (sorted by date desc)
- Add expense button → modal form

**Form fields:**
- Pet (select from listPets())
- Date (date picker)
- Category (select from EXPENSE_CATEGORIES)
- Amount (number, required)
- Note (optional text)

**Dependencies:**
- `expenses.api.listByPet()` / `findAll()`
- `expenses.api.getMonthlyTotal(petId, yearMonth)`
- `expenses.api.getCategoryInfo(value)`

**Event listeners:** `EXPENSES_CHANGED` → re-render

---

### weight.view.js

**Exports:** `render(container, params)`

**Renders:**
- Pet selector (dropdown)
- Line chart (x: date, y: weight kg, using ui/lineChart.js)
- Latest weight display
- Add weight button → modal form
- Weight list (date, kg, sorted by date desc)

**Form fields:**
- Date (date picker)
- Weight (number, kg, required)

**Dependencies:**
- `weight.api.listByPet(petId)`
- `weight.api.getSeries(petId)` → for chart
- `weight.api.getLatestWeight(petId)`

**Event listeners:** `WEIGHTS_CHANGED` → re-render

---

### medical.view.js

**Exports:** `render(container, params)`

**Renders:**
- Pet selector (dropdown)
- Medical records list (date, type, clinic, note)
- Add record button → modal form

**Form fields:**
- Date (date picker)
- Type (text or select: checkup, vaccine, surgery, etc.)
- Clinic (text)
- Note (textarea)

**Dependencies:**
- `medical.repo.listByPet(petId)`

**Event listeners:** `MEDICAL_CHANGED` → re-render

---

### calculator.view.js

**Exports:** `render(container, params)`

**Renders:**
- Pet selector (dropdown)
- Input section
  - Life stage (select: puppy, adult, senior)
  - Food kcal/kg (number, typical: 300–400)
  - Treat kcal (number, optional)
  - Meal count (number, default: 2)
  - Weight loss mode toggle
  - Target weight input (if weight loss enabled)
- Results section
  - RER (displayed, read-only)
  - DER (displayed, read-only)
  - Warning if treat > 10% of DER
  - Food grams per day
  - Food grams per meal
  - Treat grams or kcal equivalent

**Dependencies:**
- `calculator.core.calculateFeeding(input)`
- `calculator.core.weightLossRate(species, currentWeightKg, pct)`
- `calculator.data` (constants: RER_COEFF, RER_EXP, TREAT_MAX_RATIO, WL_K)

**User interactions:** Real-time calculation on input change (no form submission)

---

## UI Components (core/ui/)

### drawerNav.js

**Exports:**
- `initDrawer(drawerEl)` — populate drawer HTML
- `setDrawerActiveItem(hash)` — highlight active nav item

**Structure:**
```
Drawer Header (gradient bg, orange-dark to orange)
  ├── Logo icon (🐾)
  ├── App title (寵物紀錄)
  └── Subtitle (記錄毛孩的每一天)

Nav items (flex column, centered text + icon)
  ├── # 首頁
  ├── # 寵物
  ├── # 費用
  ├── # 體重
  ├── # 就醫
  └── # 飼料計算器

Footer (toggle row)
  └── Dark mode toggle (checkbox → toggleTheme())
```

**Behavior:**
- Click nav item → `window.location.hash = href` → close drawer
- On `hashchange` → highlight matching item

---

### modal.js

**Exports:**
- `showModal(html, onClose)` — display modal with close button
- `showForm(formHtml, onSubmit)` — form modal with save/cancel

**DOM:**
```
#modal-overlay (hidden by default)
  ├── Semi-transparent backdrop
  └── Modal dialog (centered card)
      ├── Modal header (title)
      ├── Modal body (content or form)
      └── Modal footer (buttons)
```

**Used by:** Pet add/edit, expense add, weight add, medical add

---

### toast.js

**Exports:**
- `showToast(message, type)` — show notification
  - `type`: 'success' | 'error' | 'info' (default: 'info')
  - Auto-dismiss after 3–4 seconds

**DOM:**
```
#toast-container
  └── Toast (fixed bottom-right, auto-remove)
```

**Usage:** Feedback after CRUD operations (saved, deleted, error)

---

### imagePicker.js

**Exports:**
- `renderImagePicker(container)` — UI for file upload
- `displayBlob(blob, imgElement)` → set `src` to data URL
- `getImageData()` → return blob if changed

**Behavior:**
- File input (accept: image/*)
- Preview image
- Remove button (clear selection)
- Blob stored as base64 in IndexedDB record

---

### lineChart.js

**Exports:**
- `renderChart(container, series)` — render chart
  - `series: [{ x: "2026-01-15", y: 5.2 }, ...]`

**Features:**
- Simple SVG or canvas chart
- X-axis: dates
- Y-axis: weight (kg)
- Dots connected by line
- Responsive to container width

---

### emptyState.js

**Exports:**
- `renderEmptyState(container, config)` — show empty state
  - `config: { icon, title, message, actionLabel, onAction }`

**Example:**
```javascript
renderEmptyState(container, {
  icon: '🐾',
  title: 'No pets yet',
  message: 'Add your first pet to get started',
  actionLabel: '+ Add Pet',
  onAction: () => navigate('/pets'),
})
```

---

### confirm.js

**Exports:**
- `showConfirm(message, onConfirm, onCancel)` — confirmation modal

**Usage:** Before deleting pet or expense

---

### photoViewer.js

**Exports:**
- `showPhotoViewer(imageUrl)` — full-screen photo modal

**Usage:** Click pet photo to enlarge

---

## CSS Architecture

### tokens.css

```css
:root {
  /* Colors */
  --orange: #F97316;
  --orange-light: #FFEDD5;
  --orange-dark: #EA580C;
  
  /* Light mode (default) */
  --bg: #FFFBF5;
  --surface: #FFFFFF;
  --surface-2: #FEF3E2;
  --surface-3: #FDE8C8;
  --text: #1C1917;
  --text-2: #57534E;
  --text-3: #78716C;
  --border: #E7E5E4;
  
  /* Dark mode */
  [data-theme="dark"] {
    --bg: #1A1A1A;
    --surface: #2D2D2D;
    --text: #E8E8E8;
    /* ... */
  }
  
  /* Typography */
  --font: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto;
  --text-xs: 0.75rem;
  --text-sm: 0.875rem;
  --text-base: 1rem;
  --text-lg: 1.125rem;
  --text-xl: 1.25rem;
  --text-2xl: 1.5rem;
  --text-3xl: 1.875rem;
  
  /* Spacing */
  --space-1: 0.5rem;
  --space-2: 1rem;
  --space-3: 1.5rem;
  --space-4: 2rem;
  
  /* Shadows & Effects */
  --shadow-sm: 0 1px 2px rgba(0,0,0,0.05);
  --shadow: 0 4px 6px rgba(0,0,0,0.1);
  --shadow-lg: 0 10px 15px rgba(0,0,0,0.1);
  
  /* Border radius */
  --radius-sm: 0.375rem;
  --radius: 0.5rem;
  --radius-lg: 0.75rem;
  
  /* Transitions */
  --duration-fast: 150ms;
  --duration: 300ms;
  --ease: ease-in-out;
}
```

### base.css

- Reset (margin, padding, box-sizing)
- HTML font-size, body font/color/bg
- Links, buttons, form elements
- Responsive media queries (mobile-first)

### components.css

- `.app-header` (sticky, flex, icon buttons)
- `.nav-item`, `.drawer-nav-item` (flex, center, hover effects)
- `.btn`, `.btn-primary`, `.btn-secondary` (padding, radius, shadow)
- `.card`, `.surface` (bg, radius, shadow)
- `.input`, `.textarea`, `.select` (border, focus ring, padding)
- `.modal-overlay`, `.modal` (fixed, overlay, transition)
- `.toast` (fixed bottom-right, slide-in animation)
- `.drawer` (fixed left, animation, header gradient)
- `.summary-banner` (gradient bg, large text, flex layout)
- `.pet-card` (image, info, flex column, hover lift)
- `.expense-item` (icon, flex row, category/amount)
- `.chart-container` (responsive, fixed aspect ratio)

### views.css

- `.dashboard` (grid, pet cards, spacing)
- `.pets-list` (flex column, gaps)
- `.expenses-form` (flex column, inputs, button)
- `.weight-chart` (container, SVG responsive)
- `.calculator-inputs` (grid, inputs, results live-update)
- `.medical-list` (timeline or list, dates)

---

## State Mutations & Re-renders

**When view updates:**

1. User submits form (pet, expense, weight, medical)
2. Handler calls Feature API (`pets.api.createPet()`, etc.)
3. API calls Repository (`petsRepo.create()`)
4. Repository executes IndexedDB transaction
5. Transaction completes → promise resolves with new item
6. Feature API emits event (`events.emit(EVENTS.PETS_CHANGED)`)
7. Other views listening → call render() again with fresh data
8. Toast notification shown (success message)

**No manual DOM manipulation after initial render.** Views are re-rendered entirely on data change.

---

## Responsive Breakpoints

- **Mobile (default):** 0–767px
- **Tablet:** 768px–1023px
- **Desktop:** 1024px+

Drawer nav is primary on all breakpoints (no sidebar). Bottom nav is legacy (kept for accessibility but drawer is main nav).

---

## Accessibility Features

- Semantic HTML (`<header>`, `<main>`, `<nav>`, `<form>`)
- ARIA labels on buttons and nav items
- Form labels associated with inputs
- Color contrast compliant (AA minimum)
- Focus rings visible (`:focus-visible`)
- Keyboard navigation supported (drawer close on ESC, form submit on Enter)
- Reduced motion respected (`prefers-reduced-motion` media query)

