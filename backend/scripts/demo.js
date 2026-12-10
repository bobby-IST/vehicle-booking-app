// One-command API demo. Run the server first (npm run dev), then in a 2nd terminal:  node scripts/demo.js
const BASE = process.env.BASE || 'http://localhost:5000';
const plate = 'KA05' + Math.floor(1000 + Math.random() * 9000);
const day = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
let fails = 0;

async function call(label, method, path, expected, { body, token } = {}) {
  const res = await fetch(BASE + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: body ? JSON.stringify(body) : undefined,
  });
  const json = await res.json().catch(() => ({}));
  const ok = res.status === expected;
  if (!ok) fails++;
  console.log(`${ok ? '✔' : '✘'} ${String(res.status)}  ${method.padEnd(6)} ${path}   <- ${label}`);
  return json;
}

(async () => {
  console.log(`\nVehicle Booking API demo -> ${BASE}\n`);
  await call('Health check', 'GET', '/api/health', 200);
  const reg = await call('Register new user', 'POST', '/api/auth/register', 201, {
    body: { name: 'Demo Person', email: `demo${Date.now()}@example.com`, password: 'Secret123' },
  });
  const login = await call('Login as user', 'POST', '/api/auth/login', 200, { body: { email: 'user@example.com', password: 'User@12345' } });
  const adminLogin = await call('Login as admin', 'POST', '/api/auth/login', 200, { body: { email: 'admin@vehiclebook.com', password: 'Admin@12345' } });
  const user = login.data?.token, admin = adminLogin.data?.token;

  await call('List all vehicles', 'GET', '/api/vehicles', 200);
  await call('Filter vehicles (SUV)', 'GET', '/api/vehicles?type=suv', 200);

  const created = await call('ADMIN creates vehicle', 'POST', '/api/vehicles', 201, {
    token: admin,
    body: { name: 'Demo Bike', brand: 'Bajaj', model: 'Pulsar', type: 'bike', year: 2024, seats: 2, transmission: 'manual', fuel: 'petrol', pricePerDay: 700, licensePlate: plate },
  });
  const id = created.data?.id;
  const upd = await call('ADMIN updates price (PUT)', 'PUT', `/api/vehicles/${id}`, 200, { token: admin, body: { pricePerDay: 2500 } });
  console.log(`     new price: ${upd.data?.pricePerDay}`);

  const booking = await call('USER books the vehicle', 'POST', '/api/bookings', 201, { token: user, body: { vehicleId: id, startDate: day(10), endDate: day(13) } });
  console.log(`     status: ${booking.data?.status}, days: ${booking.data?.days}, total: ${booking.data?.totalPrice}`);
  await call('USER double-books same dates (should be blocked)', 'POST', '/api/bookings', 409, { token: user, body: { vehicleId: id, startDate: day(11), endDate: day(12) } });
  await call('USER lists own bookings', 'GET', '/api/bookings/my', 200, { token: user });
  await call('USER tries admin route (should be blocked)', 'GET', '/api/bookings', 403, { token: user });
  await call('ADMIN confirms booking', 'PATCH', `/api/bookings/${booking.data?.id}/status`, 200, { token: admin, body: { status: 'confirmed' } });
  await call('USER cancels booking', 'PATCH', `/api/bookings/${booking.data?.id}/cancel`, 200, { token: user });
  await call('ADMIN deletes vehicle', 'DELETE', `/api/vehicles/${id}`, 200, { token: admin });
  await call('Deleted vehicle is gone', 'GET', `/api/vehicles/${id}`, 404);

  console.log(fails ? `\n${fails} step(s) did not match.\n` : '\nAll steps passed.\n');
  process.exit(fails ? 1 : 0);
})();
