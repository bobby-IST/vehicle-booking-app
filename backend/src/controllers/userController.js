const asyncHandler = require('../utils/asyncHandler');
const userService = require('../services/userService');

exports.list = asyncHandler(async (req, res) => {
  const { data, meta } = await userService.list(req.valid.query);
  res.json({ success: true, data, meta });
});
exports.updateMe = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await userService.updateProfile(req.user.id, req.valid.body) });
});
exports.updateRole = asyncHandler(async (req, res) => {
  res.json({ success: true, data: await userService.updateRole(req.user, req.valid.params.id, req.valid.body.role) });
});
