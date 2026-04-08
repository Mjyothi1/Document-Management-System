const express = require('express');
const router = express.Router();

const auth            = require('../middlewares/auth');
const checkPermission = require('../middlewares/permission');
const shareCtrl       = require('../controllers/shareController');

// All share routes require the user to be owner (enforced in controller)
// checkPermission('VIEW') just loads req.document; owner check is inside shareCtrl
router.post('/:id/share',          auth, checkPermission('VIEW'), shareCtrl.shareDocument);
router.put('/:id/share/:userId',   auth, checkPermission('VIEW'), shareCtrl.updatePermission);
router.delete('/:id/share/:userId', auth, checkPermission('VIEW'), shareCtrl.removeAccess);

module.exports = router;
