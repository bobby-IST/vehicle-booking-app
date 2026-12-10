process.env.NODE_ENV = 'test';
const request = require('supertest');
const app = require('../src/app');
const store = require('../src/db/store');
const { seed } = require('../src/seed');

const day = (offset) => new Date(Date.now() + offset * 864e5).toISOString().slice(0, 10);
const auth = (t) => ({ Authorization: `Bearer ${t}` });

let adminToken, userToken, user2Token, userId, user2Id, vehicles;

const login = async (email, password) => (await request(app).post('/api/auth/login').send({ email, password })).body.data;

beforeAll(async () => {
  store.reset();
  seed();
  adminToken = (await login('admin@vehiclebook.com', 'Admin@12345')).token;
  const u = await login('user@example.com', 'User@12345');
  userToken = u.token; userId = u.user.id;
  const r = await request(app).post('/api/auth/register').send({ name: 'Second User', email: 'second@example.com', password: 'Passw0rdX' });
  user2Token = r.body.data.token; user2Id = r.body.data.user.id;
  vehicles = (await request(app).get('/api/vehicles?limit=100')).body.data;
});

describe('Health & misc', () => {
  test('GET /api/health', async () => {
    const r = await request(app).get('/api/health');
    expect(r.status).toBe(200); expect(r.body.status).toBe('ok');
  });
  test('unknown route -> 404 JSON', async () => {
    const r = await request(app).get('/api/nope');
    expect(r.status).toBe(404); expect(r.body.success).toBe(false);
  });
  test('malformed JSON -> 400', async () => {
    const r = await request(app).post('/api/auth/login').set('Content-Type', 'application/json').send('{bad');
    expect(r.status).toBe(400); expect(r.body.message).toBe('Invalid JSON body');
  });
});

describe('Auth', () => {
  test('register success returns token, no password hash, role=user', async () => {
    const r = await request(app).post('/api/auth/register').send({ name: 'New Person', email: 'NEW@Example.com', password: 'Secret123', phone: '+919876543210' });
    expect(r.status).toBe(201);
    expect(r.body.data.token).toBeTruthy();
    expect(r.body.data.user.email).toBe('new@example.com');
    expect(r.body.data.user.role).toBe('user');
    expect(r.body.data.user.passwordHash).toBeUndefined();
  });
  test('register cannot self-assign admin role', async () => {
    const r = await request(app).post('/api/auth/register').send({ name: 'Sneaky', email: 'sneaky@example.com', password: 'Secret123', role: 'admin' });
    expect(r.status).toBe(201); expect(r.body.data.user.role).toBe('user');
  });
  test('register duplicate email -> 409', async () => {
    const r = await request(app).post('/api/auth/register').send({ name: 'Dup', email: 'user@example.com', password: 'Secret123' });
    expect(r.status).toBe(409);
  });
  test('register validation -> 400 with field errors', async () => {
    const r = await request(app).post('/api/auth/register').send({ name: 'x', email: 'bad', password: 'short' });
    expect(r.status).toBe(400);
    expect([...new Set(r.body.errors.map((e) => e.field))].sort()).toEqual(['email', 'name', 'password']);
  });
  test('login success', async () => {
    const r = await request(app).post('/api/auth/login').send({ email: 'user@example.com', password: 'User@12345' });
    expect(r.status).toBe(200); expect(r.body.data.token).toBeTruthy();
  });
  test('login wrong password / unknown user -> 401', async () => {
    expect((await request(app).post('/api/auth/login').send({ email: 'user@example.com', password: 'wrong' })).status).toBe(401);
    expect((await request(app).post('/api/auth/login').send({ email: 'ghost@example.com', password: 'whatever1' })).status).toBe(401);
  });
  test('login validation -> 400', async () => {
    expect((await request(app).post('/api/auth/login').send({})).status).toBe(400);
  });
  test('GET /me with token', async () => {
    const r = await request(app).get('/api/auth/me').set(auth(userToken));
    expect(r.status).toBe(200); expect(r.body.data.email).toBe('user@example.com');
  });
  test('GET /me without / with bad token -> 401', async () => {
    expect((await request(app).get('/api/auth/me')).status).toBe(401);
    expect((await request(app).get('/api/auth/me').set(auth('garbage'))).status).toBe(401);
  });
});

describe('Users', () => {
  test('PATCH /users/me updates own profile', async () => {
    const r = await request(app).patch('/api/users/me').set(auth(userToken)).send({ name: 'Demo Renamed', phone: '9876543210' });
    expect(r.status).toBe(200); expect(r.body.data.name).toBe('Demo Renamed');
  });
  test('PATCH /users/me empty body -> 400', async () => {
    expect((await request(app).patch('/api/users/me').set(auth(userToken)).send({})).status).toBe(400);
  });
  test('GET /users: admin ok, user 403, anon 401', async () => {
    const a = await request(app).get('/api/users').set(auth(adminToken));
    expect(a.status).toBe(200); expect(a.body.meta.total).toBeGreaterThanOrEqual(3);
    expect(a.body.data.every((u) => u.passwordHash === undefined)).toBe(true);
    expect((await request(app).get('/api/users').set(auth(userToken))).status).toBe(403);
    expect((await request(app).get('/api/users')).status).toBe(401);
  });
  test('GET /users filter by role', async () => {
    const r = await request(app).get('/api/users?role=admin').set(auth(adminToken));
    expect(r.body.data.every((u) => u.role === 'admin')).toBe(true);
  });
  test('PATCH /users/:id/role: admin promotes, user forbidden, invalid role 400, self 400, unknown 404', async () => {
    expect((await request(app).patch(`/api/users/${user2Id}/role`).set(auth(user2Token)).send({ role: 'admin' })).status).toBe(403);
    expect((await request(app).patch(`/api/users/${user2Id}/role`).set(auth(adminToken)).send({ role: 'superman' })).status).toBe(400);
    const adminId = (await request(app).get('/api/auth/me').set(auth(adminToken))).body.data.id;
    expect((await request(app).patch(`/api/users/${adminId}/role`).set(auth(adminToken)).send({ role: 'user' })).status).toBe(400);
    expect((await request(app).patch('/api/users/00000000-0000-4000-8000-000000000000/role').set(auth(adminToken)).send({ role: 'admin' })).status).toBe(404);
    const ok = await request(app).patch(`/api/users/${user2Id}/role`).set(auth(adminToken)).send({ role: 'admin' });
    expect(ok.status).toBe(200); expect(ok.body.data.role).toBe('admin');
    // revert
    await request(app).patch(`/api/users/${user2Id}/role`).set(auth(adminToken)).send({ role: 'user' });
  });
});

describe('Vehicles (public + admin)', () => {
  test('list is public with pagination meta', async () => {
    const r = await request(app).get('/api/vehicles?limit=3&page=2');
    expect(r.status).toBe(200); expect(r.body.data).toHaveLength(3);
    expect(r.body.meta).toMatchObject({ page: 2, limit: 3, total: 8, totalPages: 3 });
  });
  test('filters: type, price range, seats, search, sort', async () => {
    expect((await request(app).get('/api/vehicles?type=bike')).body.data.every((v) => v.type === 'bike')).toBe(true);
    const price = (await request(app).get('/api/vehicles?minPrice=2000&maxPrice=3500')).body.data;
    expect(price.length).toBeGreaterThan(0); expect(price.every((v) => v.pricePerDay >= 2000 && v.pricePerDay <= 3500)).toBe(true);
    expect((await request(app).get('/api/vehicles?seats=7')).body.data.every((v) => v.seats >= 7)).toBe(true);
    expect((await request(app).get('/api/vehicles?search=creta')).body.data).toHaveLength(1);
    const sorted = (await request(app).get('/api/vehicles?sortBy=pricePerDay&order=asc')).body.data.map((v) => v.pricePerDay);
    expect(sorted).toEqual([...sorted].sort((a, b) => a - b));
  });
  test('list validation errors', async () => {
    expect((await request(app).get('/api/vehicles?type=spaceship')).status).toBe(400);
    expect((await request(app).get('/api/vehicles?limit=1000')).status).toBe(400);
    expect((await request(app).get(`/api/vehicles?startDate=${day(1)}`)).status).toBe(400);
    expect((await request(app).get(`/api/vehicles?startDate=${day(5)}&endDate=${day(2)}`)).status).toBe(400);
    expect((await request(app).get('/api/vehicles?minPrice=500&maxPrice=100')).status).toBe(400);
  });
  test('GET /:id ok, bad uuid 400, unknown 404', async () => {
    expect((await request(app).get(`/api/vehicles/${vehicles[0].id}`)).status).toBe(200);
    expect((await request(app).get('/api/vehicles/not-a-uuid')).status).toBe(400);
    expect((await request(app).get('/api/vehicles/00000000-0000-4000-8000-000000000000')).status).toBe(404);
  });

  const payload = { name: 'Test Van', brand: 'Force', model: 'Traveller', type: 'van', year: 2023, seats: 12, transmission: 'manual', fuel: 'diesel', pricePerDay: 3500, licensePlate: 'ka09zz9999' };
  let createdId;
  test('POST: admin creates (plate uppercased), user 403, anon 401', async () => {
    expect((await request(app).post('/api/vehicles').send(payload)).status).toBe(401);
    expect((await request(app).post('/api/vehicles').set(auth(userToken)).send(payload)).status).toBe(403);
    const r = await request(app).post('/api/vehicles').set(auth(adminToken)).send(payload);
    expect(r.status).toBe(201); expect(r.body.data.licensePlate).toBe('KA09ZZ9999'); createdId = r.body.data.id;
  });
  test('POST: duplicate plate 409, invalid body 400', async () => {
    expect((await request(app).post('/api/vehicles').set(auth(adminToken)).send(payload)).status).toBe(409);
    const r = await request(app).post('/api/vehicles').set(auth(adminToken)).send({ ...payload, pricePerDay: -5, type: 'boat', licensePlate: 'AB12' + 'X' });
    expect(r.status).toBe(400); expect(r.body.errors.length).toBeGreaterThanOrEqual(2);
  });
  test('PUT: admin updates, empty 400, user 403, dup plate 409, unknown 404', async () => {
    const ok = await request(app).put(`/api/vehicles/${createdId}`).set(auth(adminToken)).send({ pricePerDay: 3600 });
    expect(ok.status).toBe(200); expect(ok.body.data.pricePerDay).toBe(3600);
    expect((await request(app).put(`/api/vehicles/${createdId}`).set(auth(adminToken)).send({})).status).toBe(400);
    expect((await request(app).put(`/api/vehicles/${createdId}`).set(auth(userToken)).send({ pricePerDay: 1 })).status).toBe(403);
    expect((await request(app).put(`/api/vehicles/${createdId}`).set(auth(adminToken)).send({ licensePlate: 'KA01AB1001' })).status).toBe(409);
    expect((await request(app).put('/api/vehicles/00000000-0000-4000-8000-000000000000').set(auth(adminToken)).send({ pricePerDay: 1 })).status).toBe(404);
  });
  test('inactive vehicles hidden from public, visible to admin with includeInactive', async () => {
    await request(app).put(`/api/vehicles/${createdId}`).set(auth(adminToken)).send({ isActive: false });
    expect((await request(app).get('/api/vehicles?limit=100')).body.meta.total).toBe(8);
    expect((await request(app).get('/api/vehicles?limit=100&includeInactive=true').set(auth(adminToken))).body.meta.total).toBe(9);
    expect((await request(app).get('/api/vehicles?limit=100&includeInactive=true')).body.meta.total).toBe(8);
  });
  test('booking an inactive vehicle -> 409', async () => {
    const r = await request(app).post('/api/bookings').set(auth(userToken)).send({ vehicleId: createdId, startDate: day(1), endDate: day(2) });
    expect(r.status).toBe(409);
  });
  test('DELETE: user 403, admin ok, then 404', async () => {
    expect((await request(app).delete(`/api/vehicles/${createdId}`).set(auth(userToken))).status).toBe(403);
    expect((await request(app).delete(`/api/vehicles/${createdId}`).set(auth(adminToken))).status).toBe(200);
    expect((await request(app).get(`/api/vehicles/${createdId}`)).status).toBe(404);
  });
});

describe('Bookings', () => {
  let bookingId;
  const v = () => vehicles[0];

  test('requires auth', async () => {
    expect((await request(app).post('/api/bookings').send({})).status).toBe(401);
    expect((await request(app).get('/api/bookings/my')).status).toBe(401);
  });
  test('create: success computes days & total, status pending', async () => {
    const r = await request(app).post('/api/bookings').set(auth(userToken)).send({ vehicleId: v().id, startDate: day(10), endDate: day(13), notes: 'Airport pickup' });
    expect(r.status).toBe(201);
    expect(r.body.data).toMatchObject({ status: 'pending', days: 3, totalPrice: 3 * v().pricePerDay, userId });
    expect(r.body.data.vehicle.id).toBe(v().id);
    bookingId = r.body.data.id;
  });
  test('create: validation (end<=start, bad date, bad uuid, missing)', async () => {
    const bad = (body) => request(app).post('/api/bookings').set(auth(userToken)).send(body);
    expect((await bad({ vehicleId: v().id, startDate: day(5), endDate: day(5) })).status).toBe(400);
    expect((await bad({ vehicleId: v().id, startDate: day(6), endDate: day(5) })).status).toBe(400);
    expect((await bad({ vehicleId: v().id, startDate: '2026-13-45', endDate: day(5) })).status).toBe(400);
    expect((await bad({ vehicleId: 'abc', startDate: day(5), endDate: day(6) })).status).toBe(400);
    expect((await bad({})).status).toBe(400);
  });
  test('create: past start date -> 400, unknown vehicle -> 404', async () => {
    expect((await request(app).post('/api/bookings').set(auth(userToken)).send({ vehicleId: v().id, startDate: day(-3), endDate: day(2) })).status).toBe(400);
    expect((await request(app).post('/api/bookings').set(auth(userToken)).send({ vehicleId: '00000000-0000-4000-8000-000000000000', startDate: day(5), endDate: day(6) })).status).toBe(404);
  });
  test('create: overlapping dates -> 409 (any user), back-to-back allowed', async () => {
    const overlap = (s, e, t = user2Token) => request(app).post('/api/bookings').set(auth(t)).send({ vehicleId: v().id, startDate: day(s), endDate: day(e) });
    expect((await overlap(11, 12)).status).toBe(409);
    expect((await overlap(9, 11)).status).toBe(409);
    expect((await overlap(12, 20)).status).toBe(409);
    expect((await overlap(8, 10)).status).toBe(201); // ends the day the other starts
    expect((await overlap(13, 15)).status).toBe(201); // starts the day the other ends
  });
  test('availability endpoint reflects bookings', async () => {
    const busy = await request(app).get(`/api/vehicles/${v().id}/availability?startDate=${day(11)}&endDate=${day(12)}`);
    expect(busy.status).toBe(200); expect(busy.body.data.available).toBe(false);
    const free = await request(app).get(`/api/vehicles/${v().id}/availability?startDate=${day(30)}&endDate=${day(32)}`);
    expect(free.body.data.available).toBe(true);
    const ranges = await request(app).get(`/api/vehicles/${v().id}/availability`);
    expect(ranges.body.data.bookedRanges.length).toBeGreaterThanOrEqual(3); expect(ranges.body.data.available).toBeUndefined();
    expect((await request(app).get(`/api/vehicles/${v().id}/availability?startDate=${day(1)}`)).status).toBe(400);
  });
  test('vehicle list with date range excludes booked vehicle', async () => {
    const r = await request(app).get(`/api/vehicles?limit=100&startDate=${day(11)}&endDate=${day(12)}`);
    expect(r.body.data.find((x) => x.id === v().id)).toBeUndefined();
    expect(r.body.meta.total).toBe(7);
  });
  test('delete vehicle with active bookings -> 409', async () => {
    expect((await request(app).delete(`/api/vehicles/${v().id}`).set(auth(adminToken))).status).toBe(409);
  });
  test('GET /my returns only own bookings, supports status filter', async () => {
    const mine = await request(app).get('/api/bookings/my').set(auth(userToken));
    expect(mine.status).toBe(200); expect(mine.body.data.every((b) => b.userId === userId)).toBe(true);
    const u2 = await request(app).get('/api/bookings/my').set(auth(user2Token));
    expect(u2.body.data.every((b) => b.userId === user2Id)).toBe(true);
    expect((await request(app).get('/api/bookings/my?status=cancelled').set(auth(userToken))).body.data).toHaveLength(0);
    expect((await request(app).get('/api/bookings/my?status=bogus').set(auth(userToken))).status).toBe(400);
  });
  test('GET /:id: owner ok, other user 404, admin ok', async () => {
    expect((await request(app).get(`/api/bookings/${bookingId}`).set(auth(userToken))).status).toBe(200);
    expect((await request(app).get(`/api/bookings/${bookingId}`).set(auth(user2Token))).status).toBe(404);
    expect((await request(app).get(`/api/bookings/${bookingId}`).set(auth(adminToken))).status).toBe(200);
    expect((await request(app).get('/api/bookings/xyz').set(auth(userToken))).status).toBe(400);
  });
  test('GET / (all): admin only, filters work', async () => {
    expect((await request(app).get('/api/bookings').set(auth(userToken))).status).toBe(403);
    const r = await request(app).get('/api/bookings').set(auth(adminToken));
    expect(r.status).toBe(200); expect(r.body.meta.total).toBeGreaterThanOrEqual(3);
    const f = await request(app).get(`/api/bookings?userId=${user2Id}`).set(auth(adminToken));
    expect(f.body.data.every((b) => b.userId === user2Id)).toBe(true);
  });
  test('status: user 403; admin pending->confirmed ok; invalid transitions 409; bad status 400', async () => {
    const patch = (t, body) => request(app).patch(`/api/bookings/${bookingId}/status`).set(auth(t)).send(body);
    expect((await patch(userToken, { status: 'confirmed' })).status).toBe(403);
    expect((await patch(adminToken, { status: 'pending' })).status).toBe(400);
    expect((await patch(adminToken, { status: 'completed' })).status).toBe(409); // pending -> completed not allowed
    const ok = await patch(adminToken, { status: 'confirmed' });
    expect(ok.status).toBe(200); expect(ok.body.data.status).toBe('confirmed');
    expect((await patch(adminToken, { status: 'confirmed' })).status).toBe(409);
  });
  test('cancel: other user 404, owner ok, frees dates, repeat 409', async () => {
    expect((await request(app).patch(`/api/bookings/${bookingId}/cancel`).set(auth(user2Token))).status).toBe(404);
    const r = await request(app).patch(`/api/bookings/${bookingId}/cancel`).set(auth(userToken));
    expect(r.status).toBe(200); expect(r.body.data.status).toBe('cancelled');
    expect((await request(app).patch(`/api/bookings/${bookingId}/cancel`).set(auth(userToken))).status).toBe(409);
    const again = await request(app).post('/api/bookings').set(auth(user2Token)).send({ vehicleId: v().id, startDate: day(10), endDate: day(13) });
    expect(again.status).toBe(201); // dates freed
  });
  test('completed bookings cannot be cancelled', async () => {
    const b = await request(app).post('/api/bookings').set(auth(userToken)).send({ vehicleId: vehicles[3].id, startDate: day(40), endDate: day(41) });
    await request(app).patch(`/api/bookings/${b.body.data.id}/status`).set(auth(adminToken)).send({ status: 'confirmed' });
    await request(app).patch(`/api/bookings/${b.body.data.id}/status`).set(auth(adminToken)).send({ status: 'completed' });
    expect((await request(app).patch(`/api/bookings/${b.body.data.id}/cancel`).set(auth(userToken))).status).toBe(409);
  });
  test('admin can cancel any booking', async () => {
    const b = await request(app).post('/api/bookings').set(auth(userToken)).send({ vehicleId: vehicles[4].id, startDate: day(50), endDate: day(52) });
    const r = await request(app).patch(`/api/bookings/${b.body.data.id}/cancel`).set(auth(adminToken));
    expect(r.status).toBe(200);
  });
});
