const crypto = require('crypto');
const store = require('../db/store');

const ACTIVE = ['pending', 'confirmed'];
// Ranges are [start, end): a vehicle returned on day X can be picked up on day X.
const overlaps = (b, start, end) => b.startDate < end && b.endDate > start;

const bookingRepository = {
  ACTIVE,
  async create(data) {
    const now = new Date().toISOString();
    const booking = { id: crypto.randomUUID(), status: 'pending', notes: '', ...data, createdAt: now, updatedAt: now };
    store.bookings.push(booking);
    return booking;
  },
  async findById(id) { return store.bookings.find((b) => b.id === id) || null; },
  async findAll({ userId, vehicleId, status } = {}) {
    let list = [...store.bookings];
    if (userId) list = list.filter((b) => b.userId === userId);
    if (vehicleId) list = list.filter((b) => b.vehicleId === vehicleId);
    if (status) list = list.filter((b) => b.status === status);
    return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },
  async findActiveOverlapping(vehicleId, start, end) {
    return store.bookings.filter(
      (b) => (!vehicleId || b.vehicleId === vehicleId) && ACTIVE.includes(b.status) && overlaps(b, start, end)
    );
  },
  async findActiveByVehicle(vehicleId) {
    return store.bookings.filter((b) => b.vehicleId === vehicleId && ACTIVE.includes(b.status));
  },
  async update(id, patch) {
    const b = await this.findById(id);
    if (!b) return null;
    Object.assign(b, patch, { updatedAt: new Date().toISOString() });
    return b;
  },
};
module.exports = bookingRepository;
