const User     = require('../models/User');
const Document = require('../models/Document');
const fs       = require('fs');
const path     = require('path');

// GET /api/admin/stats
exports.getStats = async (req, res) => {
  try {
    const [totalUsers, totalDocuments, totalAdmins] = await Promise.all([
      User.countDocuments(),
      Document.countDocuments(),
      User.countDocuments({ role: 'admin' })
    ]);
    res.json({ totalUsers, totalDocuments, totalAdmins });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/admin/users
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    // Attach document count per user
    const enriched = await Promise.all(
      users.map(async (u) => {
        const docCount = await Document.countDocuments({ owner: u._id });
        return { ...u.toObject(), docCount };
      })
    );
    res.json({ users: enriched });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/admin/documents
exports.getAllDocuments = async (req, res) => {
  try {
    const { page = 1, limit = 15, search } = req.query;
    const query = {};
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { tags: { $regex: search, $options: 'i' } }
      ];
    }
    const skip = (Number(page) - 1) * Number(limit);
    const [documents, total] = await Promise.all([
      Document.find(query)
        .populate('owner', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Document.countDocuments(query)
    ]);
    res.json({
      documents,
      total,
      page: Number(page),
      pages: Math.ceil(total / Number(limit))
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE /api/admin/users/:id
exports.deleteUser = async (req, res) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ message: 'Cannot delete your own account' });
    }
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json({ message: 'User deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE /api/admin/documents/:id  (force delete any document)
exports.deleteDocument = async (req, res) => {
  try {
    const doc = await Document.findById(req.params.id);
    if (!doc) return res.status(404).json({ message: 'Document not found' });

    const uploadsDir = path.join(__dirname, '../uploads');
    doc.versions.forEach((v) => {
      const fp = path.join(uploadsDir, v.filePath);
      if (fs.existsSync(fp)) fs.unlinkSync(fp);
    });

    await Document.findByIdAndDelete(req.params.id);
    res.json({ message: 'Document deleted by admin' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
