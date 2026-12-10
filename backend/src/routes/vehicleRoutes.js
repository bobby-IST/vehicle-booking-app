const router = require('express').Router();
const c = require('../controllers/vehicleController');
const v = require('../validators/vehicle');
const { idParam } = require('../validators/common');
const validate = require('../middleware/validate');
const { authenticate, authorize } = require('../middleware/auth');
const optionalAuth = require('../middleware/optionalAuth');

// Public
router.get('/', optionalAuth, validate({ query: v.list }), c.list);
router.get('/:id', validate({ params: idParam }), c.get);
router.get('/:id/availability', validate({ params: idParam, query: v.availability }), c.availability);

// Admin
router.post('/', authenticate, authorize('admin'), validate({ body: v.create }), c.create);
router.put('/:id', authenticate, authorize('admin'), validate({ params: idParam, body: v.update }), c.update);
router.delete('/:id', authenticate, authorize('admin'), validate({ params: idParam }), c.remove);

module.exports = router;
