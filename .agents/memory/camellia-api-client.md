---
name: Camellia API client custom-fetch export
description: The api-client-react package needs a custom-fetch subpath export or Vite fails on import.
---

## Rule
`lib/api-client-react/package.json` must include `"./custom-fetch": "./src/custom-fetch.ts"` in its `exports` map.

**Why:** `artifacts/camellia/src/main.tsx` calls `setAuthTokenGetter` from `@workspace/api-client-react/custom-fetch` to inject the JWT from localStorage into every API request. Without the export, Vite throws `Missing "./custom-fetch" specifier` and the app fails to load.

**How to apply:** Whenever re-scaffolding or modifying the api-client-react package.json, ensure both `.` and `./custom-fetch` exports are present.
