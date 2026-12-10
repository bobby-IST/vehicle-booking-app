const { z } = require('zod');
const { dateStr, pagination } = require('./common');

const STATUSES = ['pending', 'confirmed', 'completed', 'cancelled'];

exports.create = z
  .object({
    vehicleId: z.string().uuid('Invalid vehicleId'),
    startDate: dateStr,
    endDate: dateStr,
    notes: z.string().trim().max(500).optional(),
  })
  .refine((b) => b.endDate > b.startDate, { message: 'endDate must be after startDate', path: ['endDate'] });

exports.list = z.object({
  status: z.enum(STATUSES).optional(),
  vehicleId: z.string().uuid().optional(),
  userId: z.string().uuid().optional(),
  ...pagination,
});

exports.myList = z.object({ status: z.enum(STATUSES).optional(), ...pagination });

exports.updateStatus = z.object({ status: z.enum(['confirmed', 'completed', 'cancelled']) });
