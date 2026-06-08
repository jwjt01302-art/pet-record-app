<!-- Generated: 2026-06-07 | Files scanned: 42 | Token estimate: ~870 -->

# Data Codemap

**Last Updated:** 2026-06-07  
**Storage Engine:** IndexedDB (browser-side)  
**Persistence:** Local to device (no cloud sync)  
**Pattern:** Repository (createRepository factory)

---

## IndexedDB Schema

### Database Info
- **DB Name:** `pet-records-db`
- **Version:** 1
- **Initialization:** `core/db.js` → `openDB()`
- **Upgrade Logic:** Runs on first load or version bump

---

## Object Stores & Indexes

### 1. `pets` (Pet Records)

**Key Path:** `id` (unique identifier)

**Indexes:**
- `by_name` → query by pet name
- `by_species` → query by species (dog, cat, other)

**Schema:**
```javascript
{
  id: string (UUID),
  name: string (required),
  species: 'dog' | 'cat' | 'other',
  gender: 'male' | 'female' | 'unknown',
  birthday: string (YYYY-MM-DD),
  photo: string | null (base64 data URL or null),
  createdAt: number (timestamp ms),
  updatedAt: number (timestamp ms),
  // Additional fields (future use)
  breed?: string,
  microchipId?: string,
  weight?: number,
}
```

**CRUD API** (pets.api.js):
```javascript
listPets() → Promise<Pet[]>     // sorted by createdAt
getPet(id) → Promise<Pet | null>
getPetName(id) → Promise<string>

// Actual CRUD via pets.repo.js
petsRepo.findAll()
petsRepo.findById(id)
petsRepo.create({ name, species, gender, birthday, photo })
petsRepo.update(id, { name, species, ... })
petsRepo.remove(id)
```

**Event:** `EVENTS.PETS_CHANGED`

---

### 2. `expenses` (Pet Expenses)

**Key Path:** `id` (unique identifier)

**Indexes:**
- `by_pet` → query expenses for a single pet
- `by_date` → query by date range
- `by_pet_date` → compound index (petId, date)

**Schema:**
```javascript
{
  id: string (UUID),
  petId: string (reference to pets.id),
  date: string (YYYY-MM-DD),
  category: 'food' | 'medical' | 'grooming' | 'supplies' | 
            'training' | 'travel' | 'insurance' | 'other',
  amount: number (currency, e.g., 150.5),
  note: string | null (optional memo),
  createdAt: number (timestamp ms),
  updatedAt: number (timestamp ms),
  // Future fields
  paymentMethod?: 'cash' | 'card' | 'other',
  clinic?: string, // if category is 'medical'
}
```

**CRUD API** (expenses.api.js):
```javascript
listByPet(petId) → Promise<Expense[]>          // sorted by date desc
getMonthlyTotal(petId, yearMonth) → Promise<number>
getMonthlyTotalAll(yearMonth) → Promise<number> // all pets
listRecent(petId?, limit?) → Promise<Expense[]>
getCategoryInfo(value) → { value, label, icon }

// Actual CRUD via expenses.repo.js
expensesRepo.findAll()
expensesRepo.findById(id)
expensesRepo.create({ petId, date, category, amount, note })
expensesRepo.update(id, { amount, note, ... })
expensesRepo.remove(id)
expensesRepo.queryByIndex('by_pet', IDBKeyRange.only(petId))
```

**Categories:**
```javascript
[
  { value: 'food',     label: '飲食',   icon: '🍖' },
  { value: 'medical',  label: '醫療',   icon: '💊' },
  { value: 'grooming', label: '美容',   icon: '✂️' },
  { value: 'supplies', label: '用品',   icon: '🛍️' },
  { value: 'training', label: '訓練',   icon: '🎓' },
  { value: 'travel',   label: '交通',   icon: '🚗' },
  { value: 'insurance',label: '保險',   icon: '🛡️' },
  { value: 'other',    label: '其他',   icon: '📌' },
]
```

**Event:** `EVENTS.EXPENSES_CHANGED`

---

### 3. `weights` (Pet Weight Tracking)

**Key Path:** `id` (unique identifier)

**Indexes:**
- `by_pet` → query all weights for a pet
- `by_pet_date` → compound index (petId, date)

**Schema:**
```javascript
{
  id: string (UUID),
  petId: string (reference to pets.id),
  date: string (YYYY-MM-DD),
  weightKg: number (weight in kilograms, e.g., 5.2),
  createdAt: number (timestamp ms),
  updatedAt: number (timestamp ms),
  // Future fields
  note?: string,
}
```

**CRUD API** (weight.api.js):
```javascript
listByPet(petId) → Promise<Weight[]>           // sorted by date asc
getLatestWeight(petId) → Promise<Weight | null>
getSeries(petId) → Promise<{ x: date, y: weightKg }[]> // for chart

// Actual CRUD via weight.repo.js
weightRepo.findAll()
weightRepo.findById(id)
weightRepo.create({ petId, date, weightKg })
weightRepo.update(id, { weightKg })
weightRepo.remove(id)
weightRepo.queryByIndex('by_pet', IDBKeyRange.only(petId))
```

**Event:** `EVENTS.WEIGHTS_CHANGED`

---

### 4. `medical` (Medical Records)

**Key Path:** `id` (unique identifier)

**Indexes:**
- `by_pet` → query all medical records for a pet
- `by_pet_date` → compound index (petId, date)

**Schema:**
```javascript
{
  id: string (UUID),
  petId: string (reference to pets.id),
  date: string (YYYY-MM-DD),
  type: string (e.g., '疫苗接種', '健康檢查', '手術', '就診'),
  clinic: string (veterinary clinic name),
  note: string | null (symptoms, treatment, medication),
  createdAt: number (timestamp ms),
  updatedAt: number (timestamp ms),
  // Future fields
  doctor?: string,
  diagnosis?: string,
  treatment?: string,
  cost?: number,
}
```

**CRUD API** (medical.repo.js):
```javascript
listByPet(petId) → Promise<Medical[]>         // sorted by date desc

// Actual CRUD via medical.repo.js
medicalRepo.findAll()
medicalRepo.findById(id)
medicalRepo.create({ petId, date, type, clinic, note })
medicalRepo.update(id, { type, clinic, note })
medicalRepo.remove(id)
medicalRepo.queryByIndex('by_pet', IDBKeyRange.only(petId))
```

**Event:** `EVENTS.MEDICAL_CHANGED`

---

### 5. `settings` (App Configuration)

**Key Path:** `key` (string identifier)

**No indexes**

**Schema:**
```javascript
{
  key: string (e.g., 'theme', 'language'),
  value: any,
  updatedAt: number (timestamp ms),
}
```

**Current Usage:**
- Theme is stored in `localStorage` (not IndexedDB)
- Settings store reserved for future use (backup, export, preferences)

---

## Repository Pattern

### Core Module: `core/repository.js`

**Factory Function:**
```javascript
export function createRepository(storeName) {
  return {
    async findAll() → Promise<T[]>,
    async findById(id: string) → Promise<T | null>,
    async create(data: Partial<T>) → Promise<T>,
    async update(id: string, patch: Partial<T>) → Promise<T>,
    async remove(id: string) → Promise<void>,
    async queryByIndex(indexName: string, range?: IDBKeyRange) → Promise<T[]>,
  }
}
```

**Implementations:**
```javascript
// features/*/repo.js
export const petsRepo = createRepository('pets');
export const expensesRepo = createRepository('expenses');
export const weightRepo = createRepository('weights');
export const medicalRepo = createRepository('medical');
```

### Transaction Management

All operations are **fully isolated:**
1. Each method creates a fresh transaction
2. Reads occur in `'readonly'` mode
3. Writes occur in `'readwrite'` mode
4. Transaction auto-commits on success, auto-aborts on error
5. No lingering state between operations

**Example: Update with fetch-then-put**
```javascript
async update(id, patch) {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const store = tx.objectStore(storeName);
    
    // Fetch current
    const getReq = store.get(id);
    getReq.onsuccess = () => {
      if (!getReq.result) { reject(new Error(`Not found: ${id}`)); return; }
      // Merge patch
      const updated = { ...getReq.result, ...patch, id, updatedAt: Date.now() };
      // Put (upsert)
      store.put(updated);
      tx.oncomplete = () => resolve(updated);
    };
    tx.onerror = () => reject(tx.error);
  });
}
```

### Feature API Layer

Each feature has a public API (`*.api.js`) that:
1. Calls repository methods
2. Applies business logic (sorting, filtering, aggregation)
3. Emits events on mutation
4. Hides repository details from views

**Pattern:**
```javascript
// expenses.api.js
export async function listByPet(petId) {
  const all = await expensesRepo.queryByIndex('by_pet', IDBKeyRange.only(petId));
  return all.sort((a, b) => b.date.localeCompare(a.date)); // newest first
}

export async function getMonthlyTotal(petId, yearMonth) {
  const all = await listByPet(petId);
  return all
    .filter(e => e.date.startsWith(yearMonth))
    .reduce((sum, e) => sum + (e.amount ?? 0), 0);
}

// View calls API, not repo directly
const total = await expensesApi.getMonthlyTotal(petId, '2026-06');
```

---

## Data Relationships

```
pets (1)
  ├── (1:N) expenses
  │   └── Each expense.petId → pets.id
  │
  ├── (1:N) weights
  │   └── Each weight.petId → pets.id
  │
  └── (1:N) medical
      └── Each medical.petId → pets.id
```

**No referential integrity enforced.** Foreign keys are plain strings.

**Cascade behavior:**
- **Delete pet:** Views should manually delete related expenses, weights, medical records
- **Current code:** No cascade implementation (manual cleanup if needed)

---

## Data Flow Examples

### Create Expense
```
User fills form in expenses.view.js
  ↓ calls
expensesApi.createExpense({ petId, date, category, amount, note })
  ↓ calls
expensesRepo.create(...)
  ↓ executes IndexedDB transaction:
     - Generate new UUID
     - Set createdAt = now
     - INSERT into 'expenses' store
  ↓ returns new Expense object
  ↓ back in view:
     - emit(EVENTS.EXPENSES_CHANGED)
     - showToast('費用已新增')
     - re-render dashboard & expenses view
```

### Update Pet Weight
```
User enters weight in weight.view.js
  ↓ calls
weightRepo.create({ petId, date, weightKg })
  ↓ IndexedDB transaction:
     - Fetch existing weight record (if updating)
     - Merge data
     - PUT into 'weights' store
  ↓ returns updated Weight
  ↓ emit(EVENTS.WEIGHTS_CHANGED)
     - Dashboard pet card re-renders with latest weight
     - Weight view chart updates
```

### List All Expenses by Month
```
expenses.view.js renders month view
  ↓ calls
expensesApi.getMonthlyTotalAll('2026-06')
  ↓ calls
expensesRepo.findAll()
  ↓ returns all expenses (no filtering in DB, done in JS)
  ↓ filter by yearMonth = '2026-06'
  ↓ sum amounts
  ↓ return total
```

---

## Persistence & Offline

**IndexedDB is truly client-side:**
- Data stored in browser quota (typically 50 MB per origin)
- No automatic cloud sync
- Data persists across page reloads and browser sessions
- Closing the app does **not** delete data
- Clearing browser cache **deletes all data**

**Service Worker:**
- Caches HTML/CSS/JS assets
- Does **not** intercept IndexedDB operations
- App remains fully functional offline (reads & writes to IndexedDB)

**Theme Persistence:**
- Stored in `localStorage` (not IndexedDB)
- Key: `"pet-records-theme"`
- Value: `"light"` or `"dark"`

---

## Data Validation & Constraints

**No schema validation in repository layer.** Validation happens:
1. **View layer** (HTML5 form validation for required fields)
2. **API layer** (business logic checks before calling repo)
3. **At write time** (caller must provide valid data)

**Examples:**
```javascript
// View: HTML5 validation
<input type="text" name="petName" required />
<input type="date" name="birthday" />
<input type="number" name="amount" required min="0" />

// API: Business logic
export async function createExpense(data) {
  if (!data.petId || !data.amount) throw new Error('Missing required fields');
  return expensesRepo.create({
    ...data,
    date: data.date || new Date().toISOString().split('T')[0],
  });
}
```

---

## ID Generation

**Module:** `core/id.js`

**Export:**
```javascript
export function generateId() → string (UUID-like)
```

**Called by:**
- `repository.create()` → auto-generates `id` if not provided
- Feature API may also generate IDs before calling repo

**Format:** Simple UUID (RFC 4122 or similar). Exact implementation in core/id.js.

---

## Future Considerations

### Possible Enhancements
1. **Data export** (JSON, CSV) → settings.js
2. **Data import** → bulk create from file
3. **Cloud sync** → sync with Firebase or backend API
4. **Data validation layer** → Zod or simple schema checks
5. **Audit log** → track changes to records (who, when, what)
6. **Soft deletes** → mark deleted instead of hard delete (recovery)
7. **Compound queries** → multiple pet expenses by date range
8. **Full-text search** → pet name, note search

