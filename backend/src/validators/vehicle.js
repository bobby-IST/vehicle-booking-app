const { z } = require('zod');
const { dateStr, pagination } = require('./common');

const TYPES = ['car', 'suv', 'bike', 'van', 'truck'];
const TRANSMISSIONS = ['manual', 'automatic'];
const FUELS = ['petrol', 'diesel', 'electric', 'hybrid'];

const base = z.object({
  name: z.string().trim().min(2).max(100),
  brand: z.string().trim().min(1).max(50),
  model: z.string().trim().min(1).max(50),
  type: z.enum(TYPES),
  year: z.number().int().min(1990).max(new Date().getFullYear() + 1),
  seats: z.number().int().min(1).max(60),
  transmission: z.enum(TRANSMISSIONS),
  fuel: z.enum(FUELS),
  pricePerDay: z.number().positive().max(1_000_000),
  licensePlate: z.string().trim().min(3).max(20),
  imageUrl: z.string().url().optional(),
  description: z.string().trim().max(1000).optional(),
  isActive: z.boolean().optional(),
});

exports.create = base;
exports.update = base
  .partial()
  .refine((o) => Object.keys(o).length > 0, 'Provide at least one field to update');

exports.list = z
  .object({
    type: z.enum(TYPES).optional(),
    brand: z.string().trim().optional(),
    transmission: z.enum(TRANSMISSIONS).optional(),
    fuel: z.enum(FUELS).optional(),
    seats: z.coerce.number().int().min(1).optional(),
    minPrice: z.coerce.number().min(0).optional(),
    maxPrice: z.coerce.number().min(0).optional(),
    search: z.string().trim().max(80).optional(),
    startDate: dateStr.optional(),
    endDate: dateStr.optional(),
    sortBy: z.enum(['pricePerDay', 'year', 'name', 'createdAt']).default('createdAt'),
    order: z.enum(['asc', 'desc']).default('desc'),
    includeInactive: z.enum(['true', 'false']).optional(),
    ...pagination,
  })
  .refine((q) => (q.startDate === undefined) === (q.endDate === undefined), {
    message: 'startDate and endDate must be provided together',
    path: ['startDate'],
  })
  .refine((q) => !q.startDate || q.endDate > q.startDate, { message: 'endDate must be after startDate', path: ['endDate'] })
  .refine((q) => q.minPrice === undefined || q.maxPrice === undefined || q.minPrice <= q.maxPrice, {
    message: 'minPrice cannot exceed maxPrice',
    path: ['minPrice'],
  });

exports.availability = z
  .object({ startDate: dateStr.optional(), endDate: dateStr.optional() })
  .refine((q) => (q.startDate === undefined) === (q.endDate === undefined), {
    message: 'startDate and endDate must be provided together',
    path: ['startDate'],
  })
  .refine((q) => !q.startDate || q.endDate > q.startDate, { message: 'endDate must be after startDate', path: ['endDate'] });
