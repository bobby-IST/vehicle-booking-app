const router = require('express').Router();
const c = require('../controllers/userController');
const v = require('../validators/auth');
const { idParam } = require('../validators/common');
const validate = require('../middleware/validate');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);
router.patch('/me', validate({ body: v.updateProfile }), c.updateMe); // must come before /:id
router.get('/', authorize('admin'), validate({ query: v.listUsers }), c.list);
router.patch('/:id/role', authorize('admin'), validate({ params: idParam, body: v.updateRole }), c.updateRole);

module.exports = router;
