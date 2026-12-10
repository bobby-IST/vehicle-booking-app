const { z } = require('zod');

const password = z
  .string({ required_error: 'Password is required' })
  .min(8, 'Password must be at least 8 characters')
  .max(72)
  .regex(/[A-Za-z]/, 'Password must contain a letter')
  .regex(/\d/, 'Password must contain a number');

exports.register = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters').max(80),
  email: z.string().trim().toLowerCase().email('Invalid email'),
  password,
  phone: z.string().trim().regex(/^\+?[0-9]{7,15}$/, 'Invalid phone number').optional(),
});

exports.login = z.object({
  email: z.string().trim().toLowerCase().email('Invalid email'),
  password: z.string().min(1, 'Password is required'),
});

exports.updateProfile = z
  .object({
    name: z.string().trim().min(2).max(80).optional(),
    phone: z.string().trim().regex(/^\+?[0-9]{7,15}$/, 'Invalid phone number').optional(),
  })
  .refine((o) => Object.keys(o).length > 0, 'Provide at least one field to update');

exports.updateRole = z.object({ role: z.enum(['user', 'admin']) });

exports.listUsers = z.object({
  role: z.enum(['user', 'admin']).optional(),
  search: z.string().trim().max(80).optional(),
  ...require('./common').pagination,
});
