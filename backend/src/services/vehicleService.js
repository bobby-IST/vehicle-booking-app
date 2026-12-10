const AppError = require('../utils/AppError');
const paginate = require('../utils/paginate');
const vehicleRepository = require('../repositories/vehicleRepository');
const bookingRepository = require('../repositories/bookingRepository');

exports.list = async (q, isAdmin) => {
  const { page, limit, sortBy, order, startDate, endDate, includeInactive, ...filters } = q;
  let excludeIds = [];
  if (startDate) {
    const busy = await bookingRepository.findActiveOverlapping(null, startDate, endDate);
    excludeIds = busy.map((b) => b.vehicleId);
  }
  const list = await vehicleRepository.findAll(filters, {
    excludeIds,
    includeInactive: isAdmin && includeInactive === 'true',
  });
  const dir = order === 'asc' ? 1 : -1;
  list.sort((a, b) => (a[sortBy] > b[sortBy] ? 1 : a[sortBy] < b[sortBy] ? -1 : 0) * dir);
  return paginate(list, page, limit);
};

exports.get = async (id) => {
  const v = await vehicleRepository.findById(id);
  if (!v) throw AppError.notFound('Vehicle not found');
  return v;
};

exports.availability = async (id, { startDate, endDate }) => {
  await exports.get(id);
  const active = await bookingRepository.findActiveByVehicle(id);
  const bookedRanges = active
    .map((b) => ({ startDate: b.startDate, endDate: b.endDate }))
    .sort((a, b) => a.startDate.localeCompare(b.startDate));
  const result = { vehicleId: id, bookedRanges };
  if (startDate) {
    const conflicts = await bookingRepository.findActiveOverlapping(id, startDate, endDate);
    result.available = conflicts.length === 0;
    result.requested = { startDate, endDate };
  }
  return result;
};

exports.create = async (data) => {
  if (await vehicleRepository.findByPlate(data.licensePlate)) throw AppError.conflict('License plate already exists');
  return vehicleRepository.create(data);
};

exports.update = async (id, patch) => {
  await exports.get(id);
  if (patch.licensePlate) {
    const other = await vehicleRepository.findByPlate(patch.licensePlate);
    if (other && other.id !== id) throw AppError.conflict('License plate already exists');
  }
  return vehicleRepository.update(id, patch);
};

exports.remove = async (id) => {
  await exports.get(id);
  const active = await bookingRepository.findActiveByVehicle(id);
  if (active.length) throw AppError.conflict('Vehicle has active bookings; cancel them first or deactivate the vehicle');
  await vehicleRepository.remove(id);
};
