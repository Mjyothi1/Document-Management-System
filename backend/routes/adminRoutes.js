const express    = require('express');
const router     = express.Router();
const auth       = require('../middlewares/auth');
const adminOnly  = require('../middlewares/adminOnly');
const adminCtrl  = require('../controllers/adminController');

// All admin routes require valid JWT + admin role
router.use(auth, adminOnly);

router.get('/stats',             adminCtrl.getStats);
router.get('/users',             adminCtrl.getAllUsers);
router.get('/documents',         adminCtrl.getAllDocuments);
router.delete('/users/:id',      adminCtrl.deleteUser);
router.delete('/documents/:id',  adminCtrl.deleteDocument);

module.exports = router;
