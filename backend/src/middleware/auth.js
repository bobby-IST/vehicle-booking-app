const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { verify } = require('../utils/jwt');
const userRepository = require('../repositories/userRepository');

exports.authenticate = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) throw AppError.unauthorized('Missing or malformed Authorization header');
  const payload = verify(token); // JsonWebTokenError handled centrally -> 401
  const user = await userRepository.findById(payload.sub);
  if (!user) throw AppError.unauthorized('User no longer exists');
  req.user = user;
  next();
});

exports.authorize = (...roles) => (req, res, next) => {
  if (!req.user) return next(AppError.unauthorized());
  if (!roles.includes(req.user.role)) return next(AppError.forbidden());
  next();
};
