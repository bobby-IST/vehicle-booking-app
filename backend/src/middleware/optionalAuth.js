// Attaches req.user if a valid token is present; never rejects (used on public routes).
const { verify } = require('../utils/jwt');
const userRepository = require('../repositories/userRepository');

module.exports = async (req, res, next) => {
  try {
    const [scheme, token] = (req.headers.authorization || '').split(' ');
    if (scheme === 'Bearer' && token) req.user = (await userRepository.findById(verify(token).sub)) || undefined;
  } catch (_) { /* ignore invalid token on public routes */ }
  next();
};
