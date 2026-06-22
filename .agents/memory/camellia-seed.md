---
name: Camellia database seed approach
description: How to seed the Camellia database when bcryptjs isn't in the pnpm catalog.
---

## Rule
`bcryptjs` is NOT in the pnpm workspace catalog. Do not use `"bcryptjs": "catalog:"` in any package.json — it will fail at install.

**Why:** The pnpm-workspace.yaml catalog does not have a bcryptjs entry; attempting catalog: reference breaks `pnpm install`.

**How to apply:** To seed the database, run an inline Node.js script from the project root, importing pg and bcryptjs from their absolute pnpm store paths:
- `bcryptjs`: `/home/runner/workspace/node_modules/.pnpm/bcryptjs@3.0.3/node_modules/bcryptjs/index.js`
- `pg`: `/home/runner/workspace/node_modules/.pnpm/pg@8.20.0/node_modules/pg/lib/index.js` (via createRequire)

Alternatively, install bcryptjs directly into a package with a specific version string like `"bcryptjs": "^3.0.3"`.
