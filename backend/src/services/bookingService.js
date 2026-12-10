const AppError = require('../utils/AppError');
const paginate = require('../utils/paginate');
const { todayStr, diffDays } = require('../utils/dates');
const bookingRepository = require('../repositories/bookingRepository');
const vehicleRepository = require('../repositories/vehicleRepository');
const userRepository = require('../repositories/userRepository');

// Allowed admin transitions
const TRANSITIONS = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['completed', 'cancelled'],
  completed: [],
  cancelled: [],
};

const withRelations = async (b) => {
  const [vehicle, user] = await Promise.all([vehicleRepository.findById(b.vehicleId), userRepository.findById(b.userId)]);
  return {
    ...b,
    vehicle: vehicle && { id: vehicle.id, name: vehicle.name, brand: vehicle.brand, model: vehicle.model, type: vehicle.type, imageUrl: vehicle.imageUrl, licensePlate: vehicle.licensePlate },
    user: user && { id: user.id, name: user.name, email: user.email },
  };
};

exports.create = async (user, { vehicleId, startDate, endDate, notes }) => {
  if (startDate < todayStr()) throw AppError.badRequest('startDate cannot be in the past');
  const vehicle = await vehicleRepository.findById(vehicleId);
  if (!vehicle) throw AppError.notFound('Vehicle not found');
  if (!vehicle.isActive) throw AppError.conflict('Vehicle is not available for booking');
  const conflicts = await bookingRepository.findActiveOverlapping(vehicleId, startDate, endDate);
  if (conflicts.length) throw AppError.conflict('Vehicle is already booked for the selected dates');

  const days = diffDays(startDate, endDate);
  const booking = await bookingRepository.create({
    userId: user.id,
    vehicleId,
    startDate,
    endDate,
    days,
    pricePerDay: vehicle.pricePerDay,
    totalPrice: Math.round(days * vehicle.pricePerDay * 100) / 100,
    notes: notes || '',
  });
  return withRelations(booking);
};

const listFor = async (filters, { page, limit }) => {
  const { data, meta } = paginate(await bookingRepository.findAll(filters), page, limit);
  return { data: await Promise.all(data.map(withRelations)), meta };
};

exports.listMine = (user, { page, limit, ...f }) => listFor({ ...f, userId: user.id }, { page, limit });
exports.listAll = ({ page, limit, ...f }) => listFor(f, { page, limit });

exports.get = async (user, id) => {
  const b = await bookingRepository.findById(id);
  // Users must not learn that other users' bookings exist.
  if (!b || (user.role !== 'admin' && b.userId !== user.id)) throw AppError.notFound('Booking not found');
  return withRelations(b);
};

exports.cancel = async (user, id) => {
  const b = await bookingRepository.findById(id);
  if (!b || (user.role !== 'admin' && b.userId !== user.id)) throw AppError.notFound('Booking not found');
  if (!TRANSITIONS[b.status].includes('cancelled')) throw AppError.conflict(`Cannot cancel a ${b.status} booking`);
  return withRelations(await bookingRepository.update(id, { status: 'cancelled' }));
};

exports.updateStatus = async (id, status) => {
  const b = await bookingRepository.findById(id);
  if (!b) throw AppError.notFound('Booking not found');
  if (!TRANSITIONS[b.status].includes(status))
    throw AppError.conflict(`Invalid status change: ${b.status} -> ${status}`);
  return withRelations(await bookingRepository.update(id, { status }));
};
