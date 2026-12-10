# Vehicle Booking API: Phase 1 (in-memory)

Node + Express. Data lives in memory (resets on restart). All data access goes through `src/repositories/*`, so Phase 3 swaps in Supabase without touching routes, controllers or services.

## Run
```bash
npm install
cp .env.example .env
npm run dev          # http://localhost:5000
npm test             # 42 endpoint tests (Jest + Supertest)
node scripts/demo.js    # live walkthrough of every endpoint
```
Seeded: admin `admin@vehiclebook.com` / `Admin@12345`, user `user@example.com` / `User@12345`, 8 vehicles.

## Roles
| Role | Can |
|---|---|
| Guest | register, login, browse/search vehicles, check availability |
| User | + create bookings, view/cancel own bookings, edit own profile |
| Admin | + vehicle CRUD, all bookings, confirm/complete/cancel, list users, change roles |

## Endpoints (all under `/api`)
| Method | Path | Access |
|---|---|---|
| GET | /health | public |
| POST | /auth/register | public |
| POST | /auth/login | public |
| GET | /auth/me | user |
| PATCH | /users/me | user |
| GET | /users | admin |
| PATCH | /users/:id/role | admin |
| GET | /vehicles | public (filters: type, brand, seats, minPrice, maxPrice, transmission, fuel, search, startDate+endDate, sortBy, order, page, limit) |
| GET | /vehicles/:id | public |
| GET | /vehicles/:id/availability?startDate&endDate | public |
| POST | /vehicles | admin |
| PUT | /vehicles/:id | admin |
| DELETE | /vehicles/:id | admin |
| POST | /bookings | user |
| GET | /bookings/my | user |
| GET | /bookings/:id | owner/admin |
| PATCH | /bookings/:id/cancel | owner/admin |
| GET | /bookings | admin |
| PATCH | /bookings/:id/status | admin |

Auth: `Authorization: Bearer <token>`. Responses: `{ success, data, meta? }` or `{ success:false, message, errors? }`.

## Booking rules
Dates are `YYYY-MM-DD`; end is exclusive (return and pick-up on the same day is allowed). Start can't be in the past. Overlaps with pending/confirmed bookings return 409. Total = days x daily rate. Status flow: pending -> confirmed -> completed; pending/confirmed -> cancelled.

## Layout
`routes -> validators (zod) -> middleware (auth, role) -> controllers -> services -> repositories -> store`

## Later phases
Phase 2: React frontend. Phase 3: Supabase repositories + Vercel (`api/index.js` and `vercel.json` are already in place).
