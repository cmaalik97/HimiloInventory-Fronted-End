# Himilo WareHouse — Frontend (React)

React + Vite + Tailwind frontend for the Himilo WareHouse system, built from the
approved design brief (5 roles: Admin, Stocker, Branch Manager, Manager, Receiver Manager).

## Run it

```bash
npm install
npm run dev
```

Then open the URL Vite prints (usually http://localhost:5173).

> This project was built in a sandbox without internet access, so `npm install`
> has not been run or tested here yet. Run it on your own machine — everything
> in `package.json` is a standard, current package (React 18, react-router-dom 6,
> Tailwind 3, react-icons, recharts), so it should install cleanly.

## Structure

```
src/
  components/       Sidebar, Topbar, StatCard, DataTable, DashboardLayout (shared shell)
  pages/
    Landing.jsx      Public landing page (hero + Stock Movement flow + role cards)
    auth/            SignIn, SignUp (Admin-only registration)
    admin/           Admin dashboard, Users & Roles, Branches, All Reports
    stocker/         Dashboard, Create Item (multi-lot/multi-stock), Stock Out, History, Inventory
    branch-manager/  Dashboard, Acceptance, Sales, History, Inventory
    manager/         Dashboard (date-range filter, read-only), Warehouse Summary,
                      Branch Performance, Item Reports, Stock Reports
    receiver-manager/ Dashboard, Payments, Refunds, Transaction History
  routes/roleNav.js  Single source of truth for each role's sidebar nav
  mockData.js        Placeholder data — replace with real API calls
```

## What's real vs. placeholder

- **Real**: routing, layout, sidebar-per-role, all forms (including Stocker's
  multi-lot/multi-stock item form), tables with search/sort/pagination, brand
  tokens (colors, fonts) from the approved mockup.
- **Placeholder**: `mockData.js` stands in for the backend. Every form's
  `handleSubmit` has a `// TODO` marking where the real API call goes. Sign in
  currently routes straight to the dashboard for the selected role — no JWT yet.

## Next steps

1. Stand up the Spring Boot + PostgreSQL backend (entities: Users, Roles,
   Branches, Items, Lots, Stocks, StockMovements/Acceptance, Sales, Transactions).
2. Add an `src/api/` layer (fetch/axios) and swap each `mockData` import and
   `TODO` for a real call.
3. Add JWT auth: store the token, protect routes by role, redirect unauthenticated
   users to `/signin`.
