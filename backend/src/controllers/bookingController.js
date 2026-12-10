const asyncHandler = require('../utils/asyncHandler');
const bookingService = require('../services/bookingService');

exports.create = asyncHandler(async (req, res) => {
  res.status(201).json({ success: true, data: await bookingService.create(req.user, req.valid.body) });
});
exports.listMine = asyncHandler(async (req, res) => {
  const { data, meta } = await bookingService.listMine(req.user, req.valid.query);
  res.json({ success: true, data, meta });
});
exports.listAll = asyncHandler(async (req, res) => {
  const { data, meta } = await bookingService.listAll(req.valid.query);
  res.json({ success: true, data, meta });
});
exports.get = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await bookingService.get(req.user, req.valid.params.id) });
});
exports.cancel = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await bookingService.cancel(req.user, req.valid.params.id) });
});
exports.updateStatus = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await bookingService.updateStatus(req.valid.params.id, req.valid.body.status) });
});
