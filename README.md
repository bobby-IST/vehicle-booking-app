# DriveEasy – Vehicle Booking

A full-stack vehicle rental/booking app. Customers browse vehicles, check availability for their dates and book; admins manage the fleet, bookings and users.

**Stack:** Node · Express · React (Vite) · Supabase (Postgres) · Vercel
**Status:** Phase 1 backend ✅ · Phase 2 frontend ✅ · Phase 3 Supabase + Vercel deployment ⏳ (the API currently uses an in-memory store behind a repository layer, so the swap won't touch routes or controllers)

```
vehicle-booking/
├── backend/    Express REST API (validators, middleware, routes, services, repositories, tests)
├── frontend/   React app (Vite) – browse, book, my bookings, admin panel
├── postman/    Postman/Thunder Client collection + local environment (21 requests)
└── README.md
```

## Run it locally
```bash
npm run install:all                # installs backend + frontend
cp backend/.env.example backend/.env

npm run dev:backend                # terminal 1 -> http://localhost:5000
npm run dev:frontend               # terminal 2 -> http://localhost:5173
```
Open http://localhost:5173. The dev server proxies `/api` to the backend, so there is nothing else to configure.

**Demo logins**
| Role | Email | Password |
|---|---|---|
| Admin | admin@vehiclebook.com | Admin@12345 |
| User | user@example.com | User@12345 |

Data is in memory: restarting the backend resets everything to the seed data.

## Roles
| Role | Can |
|---|---|
| Guest | browse/search vehicles, check availability, register, log in |
| User | + book vehicles, view/cancel own bookings, edit own profile |
| Admin | + vehicle CRUD, all bookings (confirm / complete / cancel), list users, change roles |

## Testing the API
- **Automated:** `npm test` (42 Jest + Supertest tests across every endpoint)
- **One command, prints every step:** `npm run demo` (backend must be running)
- **Postman / Thunder Client:** import `postman/vehicle-booking.postman_collection.json` and `postman/local.postman_environment.json`, select the environment, then run the folders top to bottom. Tokens and ids are pre-filled. Restart the backend to reset the data before re-running.
- **Local HTTPS (optional):** `cd backend && npm run dev:https` (self-signed certificate; turn off SSL verification in your API client)

Full endpoint list: see `backend/README.md`.

## Booking rules
Dates are `YYYY-MM-DD` and the end date is exclusive, so a vehicle returned on day X can be picked up on day X. Start can't be in the past; overlapping active bookings get `409`. Total = days × daily rate. Status flow: `pending → confirmed → completed`, or `cancelled`.

## Next: Supabase + Vercel
1. Create the Supabase tables (users, vehicles, bookings) and replace the three files in `backend/src/repositories/`.
2. Deploy `backend/` and `frontend/` as two Vercel projects (`vercel.json` is already in each). Set `JWT_SECRET`, `CORS_ORIGIN` and the Supabase keys on the backend, and `VITE_API_URL` on the frontend.
