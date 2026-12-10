const bcrypt = require('bcryptjs');
const config = require('../config/env');
const AppError = require('../utils/AppError');
const { sign } = require('../utils/jwt');
const { publicUser } = require('../utils/serialize');
const userRepository = require('../repositories/userRepository');

exports.register = async ({ name, email, password, phone }) => {
  if (await userRepository.findByEmail(email)) throw AppError.conflict('Email already registered');
  const passwordHash = await bcrypt.hash(password, config.bcryptRounds);
  // Public registration can only ever create the "user" role.
  const user = await userRepository.create({ name, email, passwordHash, phone, role: 'user' });
  return { user: publicUser(user), token: sign(user) };
};

exports.login = async ({ email, password }) => {
  const user = await userRepository.findByEmail(email);
  const ok = user && (await bcrypt.compare(password, user.passwordHash));
  if (!ok) throw AppError.unauthorized('Invalid email or password');
  return { user: publicUser(user), token: sign(user) };
};
