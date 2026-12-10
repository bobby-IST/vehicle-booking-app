const router = require('express').Router();
const c = require('../controllers/authController');
const v = require('../validators/auth');
const validate = require('../middleware/validate');
const { authenticate } = require('../middleware/auth');

router.post('/register', validate({ body: v.register }), c.register);
router.post('/login', validate({ body: v.login }), c.login);
router.get('/me', authenticate, c.me);

module.exports = router;
