const router = require('express').Router();

router.get('/health', (req, res) => res.json({ success: true, status: 'ok', uptime: process.uptime() }));
router.use('/auth', require('./authRoutes'));
router.use('/users', require('./userRoutes'));
router.use('/vehicles', require('./vehicleRoutes'));
router.use('/bookings', require('./bookingRoutes'));

module.exports = router;
