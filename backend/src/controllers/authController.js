const asyncHandler = require('../utils/asyncHandler');
const authService = require('../services/authService');
const { publicUser } = require('../utils/serialize');

exports.register = asyncHandler(async (req, res) => {
  res.status(201).json({ success: true, data: await authService.register(req.valid.body) });
});
exports.login = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await authService.login(req.valid.body) });
});
exports.me = (req, res) => res.json({ success: true, data: publicUser(req.user) });
