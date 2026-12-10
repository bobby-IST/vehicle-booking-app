const jwt = require('jsonwebtoken');
const config = require('../config/env');

exports.sign = (user) => jwt.sign({ sub: user.id, role: user.role }, config.jwtSecret, { expiresIn: config.jwtExpiresIn });
exports.verify = (token) => jwt.verify(token, config.jwtSecret);
