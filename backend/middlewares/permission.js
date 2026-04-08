const Document = require('../models/Document');

/**
 * Middleware factory that checks if the authenticated user has the
 * required permission on the requested document.
 *
 * Permission hierarchy:
 *   admin  → always allowed
 *   owner  → always allowed
 *   EDIT   → allowed for VIEW and EDIT operations
 *   VIEW   → allowed for VIEW operations only
 *   NONE   → blocked
 */
const checkPermission = (requiredPermission) => {
  return async (req, res, next) => {
    try {
      const doc = await Document.findById(req.params.id);
      if (!doc) return res.status(404).json({ message: 'Document not found' });

      // Attach document to request so controllers don't re-fetch
      req.document = doc;

      // Admins have unrestricted access
      if (req.user.role === 'admin') return next();

      // Owner has full access
      if (doc.owner.toString() === req.user._id.toString()) return next();

      // Check shared-with list
      const share = doc.sharedWith.find(
        (s) => s.user.toString() === req.user._id.toString()
      );

      if (!share || share.permission === 'NONE') {
        return res.status(403).json({ message: 'Access denied' });
      }

      // For edit routes, VIEW permission is not enough
      if (requiredPermission === 'EDIT' && share.permission !== 'EDIT') {
        return res.status(403).json({ message: 'Edit permission required' });
      }

      next();
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  };
};

module.exports = checkPermission;
