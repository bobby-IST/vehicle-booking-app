const asyncHandler = require('../utils/asyncHandler');
const vehicleService = require('../services/vehicleService');

exports.list = asyncHandler(async (req, res) => {
  const { data, meta } = await vehicleService.list(req.valid.query, req.user?.role === 'admin');
  res.json({ success: true, data, meta });
});
exports.get = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await vehicleService.get(req.valid.params.id) });
});
exports.availability = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await vehicleService.availability(req.valid.params.id, req.valid.query) });
});
exports.create = asyncHandler(async (req, res) => {
  res.status(201).json({ success: true, data: await vehicleService.create(req.valid.body) });
});
exports.update = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await vehicleService.update(req.valid.params.id, req.valid.body) });
});
exports.remove = asyncHandler(async (req, res) => {
  await vehicleService.remove(req.valid.params.id);
  res.json({ success: true, message: 'Vehicle deleted' });
});
