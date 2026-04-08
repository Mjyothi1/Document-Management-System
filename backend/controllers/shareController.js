const Document = require('../models/Document');
const User = require('../models/User');

// POST /api/documents/:id/share
exports.shareDocument = async (req, res) => {
  try {
    const { email, permission } = req.body;
    if (!email || !permission)
      return res.status(400).json({ message: 'Email and permission are required' });

    const targetUser = await User.findOne({ email });
    if (!targetUser) return res.status(404).json({ message: 'User not found' });

    const doc = req.document; // set by permission middleware (owner check)

    // Prevent sharing with self
    if (targetUser._id.toString() === doc.owner.toString())
      return res.status(400).json({ message: 'Cannot share document with its owner' });

    const existing = doc.sharedWith.findIndex(
      (s) => s.user.toString() === targetUser._id.toString()
    );

    if (existing >= 0) {
      doc.sharedWith[existing].permission = permission;
    } else {
      doc.sharedWith.push({ user: targetUser._id, permission });
    }

    await doc.save();
    await doc.populate('sharedWith.user', 'name email');
    res.json({ message: 'Document shared', sharedWith: doc.sharedWith });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/documents/:id/share/:userId  — update permission
exports.updatePermission = async (req, res) => {
  try {
    const { permission } = req.body;
    const doc = req.document;

    const share = doc.sharedWith.find(
      (s) => s.user.toString() === req.params.userId
    );
    if (!share) return res.status(404).json({ message: 'User not in shared list' });

    share.permission = permission;
    await doc.save();
    await doc.populate('sharedWith.user', 'name email');
    res.json({ message: 'Permission updated', sharedWith: doc.sharedWith });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE /api/documents/:id/share/:userId  — remove access
exports.removeAccess = async (req, res) => {
  try {
    const doc = req.document;
    doc.sharedWith = doc.sharedWith.filter(
      (s) => s.user.toString() !== req.params.userId
    );
    await doc.save();
    res.json({ message: 'Access removed' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
