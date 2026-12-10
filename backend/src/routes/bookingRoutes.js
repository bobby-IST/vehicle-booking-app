const router = require('express').Router();
const c = require('../controllers/bookingController');
const v = require('../validators/booking');
const { idParam } = require('../validators/common');
const validate = require('../middleware/validate');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);
router.post('/', validate({ body: v.create }), c.create);
router.get('/my', validate({ query: v.myList }), c.listMine); // before /:id
router.get('/', authorize('admin'), validate({ query: v.list }), c.listAll);
router.get('/:id', validate({ params: idParam }), c.get);
router.patch('/:id/cancel', validate({ params: idParam }), c.cancel);
router.patch('/:id/status', authorize('admin'), validate({ params: idParam, body: v.updateStatus }), c.updateStatus);

module.exports = router;
