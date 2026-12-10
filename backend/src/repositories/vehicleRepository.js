const crypto = require('crypto');
const store = require('../db/store');

const vehicleRepository = {
  async create(data) {
    const now = new Date().toISOString();
    const vehicle = {
      id: crypto.randomUUID(),
      imageUrl: null,
      description: '',
      isActive: true,
      ...data,
      licensePlate: data.licensePlate.toUpperCase(),
      createdAt: now,
      updatedAt: now,
    };
    store.vehicles.push(vehicle);
    return vehicle;
  },
  async findById(id) { return store.vehicles.find((v) => v.id === id) || null; },
  async findByPlate(plate) { return store.vehicles.find((v) => v.licensePlate === plate.toUpperCase()) || null; },
  async findAll(filters = {}, { excludeIds = [], includeInactive = false } = {}) {
    const { type, brand, minPrice, maxPrice, seats, transmission, fuel, search } = filters;
    let list = store.vehicles.filter((v) => !excludeIds.includes(v.id));
    if (!includeInactive) list = list.filter((v) => v.isActive);
    if (type) list = list.filter((v) => v.type === type);
    if (brand) list = list.filter((v) => v.brand.toLowerCase() === brand.toLowerCase());
    if (transmission) list = list.filter((v) => v.transmission === transmission);
    if (fuel) list = list.filter((v) => v.fuel === fuel);
    if (seats) list = list.filter((v) => v.seats >= seats);
    if (minPrice !== undefined) list = list.filter((v) => v.pricePerDay >= minPrice);
    if (maxPrice !== undefined) list = list.filter((v) => v.pricePerDay <= maxPrice);
    if (search) {
      const q = search.toLowerCase();
      list = list.filter((v) => `${v.name} ${v.brand} ${v.model}`.toLowerCase().includes(q));
    }
    return list;
  },
  async update(id, patch) {
    const v = await this.findById(id);
    if (!v) return null;
    if (patch.licensePlate) patch.licensePlate = patch.licensePlate.toUpperCase();
    Object.assign(v, patch, { updatedAt: new Date().toISOString() });
    return v;
  },
  async remove(id) {
    const i = store.vehicles.findIndex((v) => v.id === id);
    if (i === -1) return false;
    store.vehicles.splice(i, 1);
    return true;
  },
};
module.exports = vehicleRepository;
