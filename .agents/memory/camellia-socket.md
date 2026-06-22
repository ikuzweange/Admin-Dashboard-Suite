---
name: Camellia Socket.io configuration
description: Socket.io path must match between server and client.
---

## Rule
Socket.io path is `/api/socket.io` on both server and client.

**Why:** The API server serves all routes under `/api`. Socket.io is initialized with `path: "/api/socket.io"` in `artifacts/api-server/src/lib/socket.ts`. The public menu page connects with `io({ path: "/api/socket.io" })`. They must match or the WebSocket handshake fails silently.

**How to apply:** If the API base path changes, update both the server `initSocket` call and the client `io()` call in `menu.tsx`.
