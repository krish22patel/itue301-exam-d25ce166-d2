# SwiftParcel - Courier Booking & Tracking System

ITUE301: Advanced Web Development Frameworks - Open-Book Practical Examination, **Set A**.

Customers register, book parcels and track or cancel them; delivery agents move parcels through
their delivery stages and switch hubs on or off. The hub list is served from an in-memory cache,
and booking notifications run in the background without delaying the API response.

**Stack:** React 19 (Vite) + React Router · Express 5 · MongoDB with Mongoose · `jsonwebtoken`,
`bcrypt`, `node-cache`, Node.js `events`.

## Folder structure

```
backend/
  server.js            entry point: loads .env, connects to MongoDB, registers the listener, starts Express
  app.js               middleware pipeline and routers
  config/db.js         Mongoose connection
  models/              Customer, Hub, Parcel schemas
  middleware/          requestLogger, authGuard, authorize, validateParcel, notFound, errorHandler
  controllers/         auth, hub and parcel logic
  routes/              /health, /auth, /hubs, /parcels routers
  events/parcelEvents.js              shared EventEmitter instance
  listeners/notificationListener.js   simulated 2-second SMS
  utils/               charge rule, cache instance, httpError, asyncHandler
  seed.js              3 hubs + 1 agent account
frontend/
  src/pages/           LoginPage, BookParcelPage, MyParcelsPage, AgentPanel (lazy-loaded)
  src/components/      ParcelCard, NavBar, ProtectedRoute, Footer (live API status), Icon (inline SVGs)
  src/context/         AuthContext
  src/api.js           fetch wrapper (base URL from VITE_API_URL)
  src/index.css        site theme (navy + orange), responsive down to phone width
```

## Features

- **Customers:** register and log in, book a parcel with a live charge breakdown, see every parcel
  as a card with a four-step delivery tracker, filter by status, cancel a parcel that is still booked.
- **Delivery agents:** a lazy-loaded panel to move parcels to their next status and open or close hubs.
- **Platform:** JWT authentication with role checks, schema validation, a cached hub list, background
  notifications, and a footer indicator that shows whether the API and database are reachable.

## Setup and run

Prerequisites: Node.js 20 or newer, and MongoDB (a local server or an Atlas cluster).

### 1. MongoDB

- **Local:** install MongoDB Community Server and make sure the `MongoDB` service is running.
  The default URI `mongodb://127.0.0.1:27017/swiftparcel` then works as it is.
- **Atlas:** create a cluster, add a database user, allow your IP address, and use the connection
  string (with `/swiftparcel` as the database name) as `MONGO_URI`.

The database is created on first use. Collections are named exactly `Customer`, `Hub` and `Parcel`.

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env      # Windows PowerShell: Copy-Item .env.example .env
```

Edit `backend/.env`:

| Variable | Purpose |
| --- | --- |
| `PORT` | Port for the API (default 5000) |
| `MONGO_URI` | MongoDB connection string |
| `JWT_SECRET` | Long random string used to sign tokens |

```bash
npm run seed              # creates 3 hubs (one not operational) and the agent account
npm start                 # same as: node server.js
```

The API is then available at `http://localhost:5000/api/v1`.

The seed script creates one delivery agent, because the register endpoint always creates
customers: **agent@swiftparcel.com / Agent@123** (set `SEED_AGENT_PASSWORD` before seeding to use
a different password).

### 3. Frontend

```bash
cd frontend
npm install
cp .env.example .env      # VITE_API_URL=http://localhost:5000/api/v1
npm run dev               # http://localhost:5173
npm run build             # production build in frontend/dist
```

## API reference

Base URL: `/api/v1`. Protected routes need the header `Authorization: Bearer <token>`.

| Method | Endpoint | Access | Purpose |
| --- | --- | --- | --- |
| POST | `/auth/register` | Public | Register a customer (bcrypt hash; role is always `customer`) |
| POST | `/auth/login` | Public | Verify password, return a JWT (`id`, `role`; expires in 1h) |
| GET | `/hubs` | Public | List hubs (cached 60 s; `X-Cache: HIT` or `MISS`) |
| PATCH | `/hubs/:id` | Agent | Toggle `isOperational` and invalidate the hub cache |
| POST | `/parcels` | Customer | Book a parcel (server computes `charge` and `trackingId`) |
| GET | `/parcels/my` | Customer | The logged-in customer's parcels, newest first |
| PATCH | `/parcels/:id/cancel` | Owner only | Cancel own parcel while it is still `booked` |
| PATCH | `/parcels/:id/status` | Agent | Move a parcel to the next status; body `{ "status": "in-transit" }` |
| GET | `/health` | Public | Connection check: 200 when the API is connected to MongoDB, 503 otherwise |
| GET | `/auth/customers` | Admin | List every account (no password hash) |
| GET | `/parcels` | Admin | List every parcel |

Every error has the same shape, with no stack trace:

```json
{ "success": false, "message": "Validation failed", "errors": ["Weight cannot exceed 30 kg"] }
```

| Status | When |
| --- | --- |
| 200 / 201 | Success / resource created |
| 400 | `validateParcel` failure, Mongoose `ValidationError` (with a list of messages), `CastError` (malformed id), malformed JSON, hub missing or not operational, illegal status move |
| 401 | Token missing, invalid or expired; wrong email or password |
| 403 | Role not allowed; cancelling someone else's parcel |
| 404 | Unknown route, hub or parcel |
| 409 | Duplicate key (code 11000), e.g. email already registered |
| 500 | Anything unexpected (logged on the server, generic message to the client) |

Middleware order in `app.js`: `requestLogger` → `cors` → `express.json()` → routers → 404 handler →
error handler. Protected routes pass through `authGuard`; role-restricted routes also pass through
`authorize(role)`; `POST /parcels` additionally passes through `validateParcel`.

Charge rule: `charge = round((50 + 20 × weightKg) × (1.5 if express))`, e.g. 2 kg express = ₹135.
Status flow: `booked → in-transit → out-for-delivery → delivered`, one step at a time.

## Richardson Maturity Model (Task 3)

The API reaches **Level 2**. Every resource has its own URI (`/hubs`, `/parcels/:id`) and is handled
with the proper HTTP verbs (GET, POST, PATCH) and status codes (200, 201, 400, 401, 403, 404, 409).
It is not Level 3 because responses carry no hypermedia links (HATEOAS) telling the client which
actions are available next.

## Bundle size before and after lazy loading (Task 2)

Output of `npm run build` (Vite 8), with `AgentPanel` imported normally and then with `React.lazy`:

| Build | Main JS bundle | Gzip | Separate chunks |
| --- | --- | --- | --- |
| Before lazy loading (static `import`) | `index-Dm0dJRmh.js` - 278.01 kB | 87.55 kB | none |
| After lazy loading (`React.lazy` + `Suspense`) | `index-qv_7G11e.js` - 277.21 kB | 87.81 kB | `AgentPanel-DD_0Tq7b.js` - 2.73 kB (gzip 1.15 kB) |

`AgentPanel` now lives in its own chunk, which is requested only when an agent opens `/agent`;
customers never download it. The main bundle shrinks by only 0.80 kB because the panel is a small
page (React and React Router make up almost all of the bundle), and the gzip size is marginally
larger because the main bundle now also contains the small loader for dynamic imports. The saving
grows with the size of whatever is lazy-loaded.

## Cache response times for `GET /api/v1/hubs` (Task 5b)

Server response times as printed by `requestLogger`, on a local machine with local MongoDB. Each
MISS was taken immediately after an agent `PATCH /hubs/:id` had cleared the cache; each HIT is the
request straight after it.

| Request | `X-Cache: MISS` (from MongoDB) | `X-Cache: HIT` (from cache) |
| --- | --- | --- |
| 1 | 3.62 ms | 0.89 ms |
| 2 | 3.79 ms | 0.65 ms |
| 3 | 1.53 ms | 0.52 ms |
| **Average** | **2.98 ms** | **0.69 ms** |

A HIT is answered from process memory without a round trip to MongoDB, so it is about four times
faster than a MISS here, and the gap widens as the collection grows or the database moves to
another machine.

## Event-driven background notification (Task 5c)

`POST /parcels` saves the parcel, emits `parcel-booked` on the shared `ParcelEvents` emitter and
sends the 201 straight away. `listeners/notificationListener.js` simulates a 2-second SMS. The
`requestLogger` line for the POST appears about two seconds before `[NOTIFY] done`:

```
[NOTIFY] start 2026-12-08T08:22:29.947Z - SMS for SP1796718149944076 to smoke.a.1796718148559@example.com (destination: Surat)
[POST] [/api/v1/parcels] [201] [5.74 ms]
[NOTIFY] done  2026-12-08T08:22:31.949Z - SMS for SP1796718149944076 sent
```

The listener wraps its work in `try/catch`, so a failed notification is logged and never crashes
the server.

## Scaling analysis: 3 instances behind a load balancer (Task 5d)

- **node-cache:** each instance holds its own private cache. A `PATCH /hubs/:id` clears the cache
  only on the instance that handled it, so the other two keep serving the old hub list for up to
  60 seconds, and identical requests return different data depending on where the load balancer
  sends them. Replace it with a shared cache such as **Redis**, so all instances read and
  invalidate the same entry.
- **In-process EventEmitter:** the event exists only in the memory of the instance that emitted
  it. If that instance crashes or is restarted during the 2-second job, the notification is lost,
  with no retry and no way for another instance to take it over. Replace it with a durable
  **message queue** (for example BullMQ on Redis, or RabbitMQ) consumed by separate worker processes.
- **Stateless service design:** an instance should keep nothing in its own memory that a later
  request depends on. Authentication already works this way (the JWT carries `id` and `role`, so
  there is no server-side session); moving the cache and the job queue to shared external services
  makes the instances interchangeable, so any of them can serve any request and they can be added
  or removed freely.
