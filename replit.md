# Camellia Restaurant System

A full-stack restaurant management app for Camellia — a Kigali café chain. Features a public digital menu and a hidden admin dashboard with real-time sync.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port varies, set by workflow)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string, `JWT_SECRET` (optional, has default), `PORT`

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- API: Express 5 + Socket.io (real-time menu updates)
- DB: PostgreSQL + Drizzle ORM
- Auth: JWT (jsonwebtoken) + bcryptjs — username/password (NOT email)
- Frontend: React 19 + Vite, Tailwind CSS v4, React Query, Wouter
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle for API server)

## Where things live

- `lib/api-spec/openapi.yaml` — OpenAPI spec (source of truth for API contracts)
- `lib/api-client-react/src/generated/` — Generated React Query hooks + Zod schemas (do not edit)
- `lib/db/src/schema/` — Drizzle schema: `admins.ts`, `categories.ts`, `menuItems.ts`
- `artifacts/api-server/src/` — Express backend
  - `routes/` — auth, categories, menuItems, menu, dashboard, health
  - `lib/jwt.ts` — JWT sign/verify helpers
  - `lib/socket.ts` — Socket.io init and `getIo()` singleton
  - `middlewares/auth.ts` — JWT bearer auth middleware
- `artifacts/camellia/src/` — React frontend
  - `pages/menu.tsx` — Public menu (real-time via Socket.io)
  - `pages/admin/` — Login, Dashboard, Menu Items, Categories
  - `components/AdminLayout.tsx` — Sidebar layout for admin pages
  - `components/AdminGuard.tsx` — Route protection (redirects to /admin/login)
  - `contexts/AuthContext.tsx` — Auth state (token in localStorage)
  - `contexts/ThemeContext.tsx` — Dark/light theme toggle

## Architecture decisions

- JWT stored in `localStorage` under key `camellia_admin_token`; injected by `setAuthTokenGetter` in `main.tsx`
- Socket.io path is `/api/socket.io` — matches the path prefix for the API server
- Public menu endpoint (`GET /api/menu`) requires no auth; all admin endpoints require `Authorization: Bearer <token>`
- Socket.io emits `menu:updated` on any category or menu item change; public menu page listens and invalidates React Query cache
- Admin routes are hidden (not linked from the public menu except a small "Admin" link in the header)

## Product

- **Public menu** (`/`) — Beautiful Kigali café menu with Playfair Display + Inter fonts, warm amber/cream palette, category tabs, real-time updates via Socket.io, dark mode
- **Admin portal** (`/admin/login`) — JWT-protected login with demo credentials (admin / camellia2024)
- **Dashboard** (`/admin/dashboard`) — Stats: total categories, total/active/inactive items, recent items
- **Menu Items** (`/admin/menu-items`) — Full CRUD, search, filter by category/availability, pagination
- **Categories** (`/admin/categories`) — Full CRUD with sort order

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Seed the database with: run the inline Node.js script in the project root (uses pg and bcryptjs from pnpm store). Admin credentials: `admin` / `camellia2024`
- `bcryptjs` is NOT in the pnpm catalog — it must be specified as a direct version in package.json (`"^3.0.3"`)
- `@workspace/api-client-react` needs a `"./custom-fetch"` export in its `package.json` for `setAuthTokenGetter` to work in the frontend
- Socket.io path `/api/socket.io` must match between `lib/socket.ts` (server) and `menu.tsx` (client)
- Do NOT add leaf workspace packages to root `tsconfig.json` references

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
