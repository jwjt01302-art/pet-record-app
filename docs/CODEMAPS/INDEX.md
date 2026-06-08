<!-- Generated: 2026-06-07 -->

# Codemap Index

**Project:** 寵物紀錄 (Pet Records PWA)  
**Last Updated:** 2026-06-07  
**Total Files Scanned:** 42  
**Total Codemaps:** 4

---

## Codemap Overview

This directory contains comprehensive architectural documentation for the Pet Records PWA, auto-generated from source code analysis.

### Quick Navigation

| Codemap | Focus | Best For |
|---------|-------|----------|
| **[architecture.md](./architecture.md)** | System layers, routing, data flow | Understanding overall app structure |
| **[frontend.md](./frontend.md)** | Pages, UI components, styling | Working on views and UI |
| **[data.md](./data.md)** | IndexedDB schema, repository pattern | Working with data & storage |
| **[dependencies.md](./dependencies.md)** | Module imports, dependency graph | Understanding module relationships |

---

## Architecture at a Glance

```
┌──────────────────────────────┐
│     Browser (Vanilla JS)     │
├──────────────────────────────┤
│ Views (*.view.js)            │
│   ↓ (calls)                  │
│ Feature APIs (*.api.js)      │
│   ↓ (calls)                  │
│ Repositories (*.repo.js)     │
│   ↓ (CRUD via IndexedDB)     │
│ IndexedDB (client-side only) │
└──────────────────────────────┘
```

**No external dependencies.** Pure vanilla JavaScript + native browser APIs.

---

## Feature Breakdown

| Feature | Routes | Purpose | Data |
|---------|--------|---------|------|
| **Dashboard** | `#/` | Home view, monthly summary, quick links | Aggregates data from all features |
| **Pets** | `#/pets`, `#/pets/new`, `#/pets/:id` | Manage pet profiles | pets store |
| **Expenses** | `#/expenses` | Track pet spending, pie charts, monthly breakdown | expenses store |
| **Weight** | `#/weight` | Weight tracking, line chart trends | weights store |
| **Medical** | `#/medical` | Medical records (vet visits, vaccines) | medical store |
| **Calculator** | `#/calculator` | Feeding portion calculator (RER → DER) | No storage (pure math) |

---

## Key Technologies

| Layer | Tech | Details |
|-------|------|---------|
| **Storage** | IndexedDB | 5 object stores: pets, expenses, weights, medical, settings |
| **Routing** | Hash-based SPA | Regex pattern matching with params extraction |
| **State** | Pub/sub events | Decoupled feature communication via core/events.js |
| **Styling** | CSS custom properties | Design tokens + light/dark theme toggle |
| **PWA** | Service Worker | Cache-First strategy, offline support |
| **UI** | Vanilla DOM | No framework; direct HTML rendering |

---

## Getting Started with Codemaps

### I want to...

**Add a new feature page**
→ Read [frontend.md](./frontend.md#page-hierarchy) (Page Hierarchy section)  
→ Reference [architecture.md](./architecture.md#routing-hash-based-spa) (Routing)  
→ Use [dependencies.md](./dependencies.md#feature-modules) (Feature module pattern)

**Work with data / add a new data field**
→ Read [data.md](./data.md) (whole file)  
→ Check [data.md#object-stores--indexes](./data.md#object-stores--indexes) for schema

**Understand how events work**
→ Read [architecture.md#data-flow-pattern](./architecture.md#data-flow-pattern)  
→ Reference [dependencies.md](./dependencies.md#events-corereeventsjs) (Event usage)

**Add a new UI component**
→ Check [frontend.md#ui-components](./frontend.md#ui-components-coreui)  
→ Review [dependencies.md#ui-components-ui](./dependencies.md#ui-components-ui) (how components are used)

**Debug module imports**
→ Read [dependencies.md](./dependencies.md) (whole file)  
→ Focus on [dependencies.md#import-map-by-destination](./dependencies.md#import-map-by-destination)

**Optimize bundle size**
→ Check [dependencies.md#external-dependencies](./dependencies.md#external-dependencies)  
→ Review [dependencies.md#service-worker-dependency](./dependencies.md#service-worker-dependency) (cache list)

---

## Scanning Summary

**Files analyzed:**
- Entry point: `index.html`, `app.js`, `sw.js`, `manifest.json`
- Core modules: `core/*.js` (6 files)
- UI components: `ui/*.js` (9 files)
- Features: `features/*/` (17 files across 6 features)
- Styles: `styles/*.css` (4 files)

**No external dependencies detected.** Project uses only:
- Native browser APIs (IndexedDB, localStorage, Service Worker, fetch, DOM)
- Vanilla JavaScript (ES6 modules)
- Plain CSS3 (custom properties, grid, flexbox)
- Semantic HTML5

---

## Freshness & Maintenance

**Last generated:** 2026-06-07

**When to regenerate codemaps:**
1. New major features added (routes, stores, API endpoints)
2. Significant refactoring (module structure, layer organization)
3. Architecture changes (e.g., add external dependency, change storage engine)
4. Schema updates (IndexedDB structure changes)

**Low-priority regeneration triggers:**
- Bug fixes (unless they reveal architectural gaps)
- Internal refactoring (same structure, different implementation)
- Minor UI improvements (same page structure)

---

## Related Documentation

- **[d:\AI-CLAUDE\寵物紀錄app\]** — Project root
  - `PLAN.md` (if exists) — Feature roadmap
  - `README.md` (if exists) — Setup & user guide

---

## Questions?

These codemaps aim to be a **single source of truth** for the architecture. If something doesn't match reality, the code is correct—regenerate the codemaps to update them.

**Remember:** Documentation that diverges from code is worse than no documentation.

