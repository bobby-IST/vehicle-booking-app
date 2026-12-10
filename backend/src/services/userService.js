const AppError = require('../utils/AppError');
const paginate = require('../utils/paginate');
const { publicUser } = require('../utils/serialize');
const userRepository = require('../repositories/userRepository');

exports.list = async ({ page, limit, ...filters }) => {
  const users = await userRepository.findAll(filters);
  const { data, meta } = paginate(users, page, limit);
  return { data: data.map(publicUser), meta };
};

exports.updateProfile = async (id, patch) => publicUser(await userRepository.update(id, patch));

exports.updateRole = async (actor, id, role) => {
  if (actor.id === id) throw AppError.badRequest('You cannot change your own role');
  const user = await userRepository.update(id, { role });
  if (!user) throw AppError.notFound('User not found');
  return publicUser(user);
};
