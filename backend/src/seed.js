const bcrypt = require('bcryptjs');
const config = require('./config/env');
const store = require('./db/store');

// Fixed ids so API-client collections (Thunder Client / Postman) keep working after every restart.
const ID = {
  admin: '00000000-0000-4000-8000-000000000001',
  user: '00000000-0000-4000-8000-000000000002',
  staff: '00000000-0000-4000-8000-000000000003',
  vehicle: (n) => `00000000-0000-4000-8000-0000000001${String(n).padStart(2, '0')}`,
  booking: '00000000-0000-4000-8000-000000000201',
};

const VEHICLES = [
  { name: 'Swift Dzire', brand: 'Maruti', model: 'Dzire', type: 'car', year: 2023, seats: 5, transmission: 'manual', fuel: 'petrol', pricePerDay: 1800, licensePlate: 'KA01AB1001' },
  { name: 'Creta SX', brand: 'Hyundai', model: 'Creta', type: 'suv', year: 2024, seats: 5, transmission: 'automatic', fuel: 'diesel', pricePerDay: 3200, licensePlate: 'KA01AB1002' },
  { name: 'Innova Crysta', brand: 'Toyota', model: 'Crysta', type: 'van', year: 2022, seats: 7, transmission: 'manual', fuel: 'diesel', pricePerDay: 4200, licensePlate: 'KA01AB1003' },
  { name: 'Royal Enfield Classic 350', brand: 'Royal Enfield', model: 'Classic 350', type: 'bike', year: 2024, seats: 2, transmission: 'manual', fuel: 'petrol', pricePerDay: 900, licensePlate: 'KA01AB1004' },
  { name: 'Nexon EV', brand: 'Tata', model: 'Nexon EV', type: 'suv', year: 2024, seats: 5, transmission: 'automatic', fuel: 'electric', pricePerDay: 3000, licensePlate: 'KA01AB1005' },
  { name: 'Activa 6G', brand: 'Honda', model: 'Activa', type: 'bike', year: 2023, seats: 2, transmission: 'automatic', fuel: 'petrol', pricePerDay: 500, licensePlate: 'KA01AB1006' },
  { name: 'Tata 407', brand: 'Tata', model: '407', type: 'truck', year: 2021, seats: 3, transmission: 'manual', fuel: 'diesel', pricePerDay: 5000, licensePlate: 'KA01AB1007' },
  { name: 'City ZX', brand: 'Honda', model: 'City', type: 'car', year: 2023, seats: 5, transmission: 'automatic', fuel: 'petrol', pricePerDay: 2600, licensePlate: 'KA01AB1008' },
];

exports.ID = ID;

exports.seed = () => {
  if (store.users.length) return; // idempotent (warm serverless instances)
  const now = new Date().toISOString();
  const hash = (p) => bcrypt.hashSync(p, config.bcryptRounds);
  const addUser = (id, name, email, password, role) =>
    store.users.push({ id, name, email, passwordHash: hash(password), phone: null, role, createdAt: now, updatedAt: now });

  addUser(ID.admin, 'Admin', config.adminEmail, config.adminPassword, 'admin');
  if (!config.seedDemo) return;

  addUser(ID.user, 'Demo User', 'user@example.com', 'User@12345', 'user');
  addUser(ID.staff, 'Staff Member', 'staff@example.com', 'Staff@12345', 'user');
  VEHICLES.forEach((v, i) =>
    store.vehicles.push({ id: ID.vehicle(i + 1), imageUrl: null, description: '', isActive: true, ...v, createdAt: now, updatedAt: now })
  );
  store.bookings.push({
    id: ID.booking, userId: ID.user, vehicleId: ID.vehicle(5), startDate: '2027-03-01', endDate: '2027-03-03',
    days: 2, pricePerDay: 3000, totalPrice: 6000, status: 'pending', notes: 'Seeded demo booking', createdAt: now, updatedAt: now,
  });
};
