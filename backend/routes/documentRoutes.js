const express = require('express');
const router = express.Router();

const auth            = require('../middlewares/auth');
const checkPermission = require('../middlewares/permission');
const upload          = require('../middlewares/upload');
const docCtrl         = require('../controllers/documentController');

// Static routes first (before /:id)
router.get('/recent',  auth, docCtrl.getRecent);
router.get('/starred', auth, docCtrl.getStarred);
router.get('/shared',  auth, docCtrl.getSharedWithMe);

// Collection
router.get('/',    auth, docCtrl.getMyDocuments);
router.post('/upload', auth, upload.single('file'), docCtrl.upload);

// Single document — VIEW permission required
router.get('/:id',      auth, checkPermission('VIEW'), docCtrl.getDocument);
router.get('/:id/download', auth, checkPermission('VIEW'), docCtrl.downloadDocument);
router.get('/:id/versions/:versionId/download', auth, checkPermission('VIEW'), docCtrl.downloadVersion);

// EDIT permission required
router.put('/:id',         auth, checkPermission('EDIT'), docCtrl.updateDocument);
router.post('/:id/version', auth, checkPermission('EDIT'), upload.single('file'), docCtrl.uploadVersion);

// Star — any VIEW user can star
router.put('/:id/star', auth, checkPermission('VIEW'), docCtrl.toggleStar);

// Delete — owner/admin only (checked inside controller)
router.delete('/:id', auth, docCtrl.deleteDocument);

module.exports = router;
