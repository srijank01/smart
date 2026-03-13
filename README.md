# SmartQueue — Digital Queue Management System

A fully functional React prototype with **real-time cross-tab sync** via localStorage.

## Quick Start

```bash
cd smartqueue
npm install
npm start
```

App opens at `http://localhost:3000`

---

## Demo Flow (for presentations)

### Setup: Open two browser windows/tabs side by side

**Tab 1 — User View** → `http://localhost:3000`
**Tab 2 — Admin Panel** → `http://localhost:3000/admin`

### Demo script:

1. **Tab 1 (User):** Tap any institution card (e.g. "Kathmandu Valley Hospital")
2. **Tab 1 (User):** Select a department → click **Book →**
3. **Tab 1 (User):** Tap **"View Live Queue →"** → you're on the Live Tracking screen
4. **Tab 2 (Admin):** Find the same institution/department
5. **Tab 2 (Admin):** Click **▶ Serve Next** — or use the green **"Serve Next in User's Department"** shortcut
6. **Watch Tab 1** — the "Now Serving" token, position, wait time, and progress ring all update **instantly, without any refresh**

The notification banner auto-changes to the alert state when the user is 4 away, and shows "It's your turn!" when position reaches 0.

---

## Architecture

```
src/
├── data.js                    # Mock institutions, initial state, helpers
├── hooks/
│   └── useQueueStore.js       # Core hook: localStorage read/write + storage event listener
├── context/
│   └── QueueContext.jsx       # React Context wrapping the store hook
├── components/
│   └── UI.jsx                 # Shared UI primitives (StatusBar, BackBtn, ProgressRing, etc.)
├── screens/
│   ├── HomeScreen.jsx         # Service discovery dashboard
│   ├── DetailScreen.jsx       # Institution detail + department booking
│   └── TrackingScreen.jsx     # Live queue tracker (hero feature)
├── admin/
│   └── AdminPanel.jsx         # Hidden /admin route — queue control panel
├── App.jsx                    # Router + QueueProvider
└── index.css                  # Global styles + CSS variables
```

## How real-time sync works

```
Tab A (Admin)                          Tab B (User)
─────────────────                      ─────────────────
serveNext(deptId)                      useEffect sets up:
  → updates React state                  window.addEventListener('storage', handler)
  → writes to localStorage
                         ──────────►  browser fires 'storage' event to ALL OTHER tabs
                                        handler calls setQueueState(parsed)
                                        React re-renders TrackingScreen
                                        wait time, position, progress ring update instantly
```

The `storage` event is **only fired in other tabs**, not the one that wrote.
This is the native browser cross-tab broadcast mechanism — no WebSocket, no polling.

## localStorage keys

| Key | Contents |
|-----|----------|
| `smartqueue_state` | Queue state for all departments `{ [deptId]: { currentServing, nextToken, waitPerPerson, lastUpdated } }` |
| `smartqueue_booked_token` | The user's active booked token `{ instId, deptId, tokenStr, tokenNumber, prefix, ... }` |

## Resetting state

Open DevTools → Application → Local Storage → delete `smartqueue_state` and `smartqueue_booked_token`, then refresh.
