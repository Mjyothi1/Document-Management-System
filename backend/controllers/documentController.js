const fs = require('fs');
const path = require('path');
const Document = require('../models/Document');

const UPLOADS_DIR = path.join(__dirname, '../uploads');

// POST /api/documents/upload
exports.upload = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

    const { name, tags } = req.body;
    const tagArray = tags
      ? tags.split(',').map((t) => t.trim()).filter(Boolean)
      : [];

    const doc = await Document.create({
      name:           name || req.file.originalname,
      owner:          req.user._id,
      tags:           tagArray,
      filePath:       req.file.filename,
      originalName:   req.file.originalname,
      mimeType:       req.file.mimetype,
      size:           req.file.size,
      currentVersion: 1,
      versions: [{
        versionNumber: 1,
        filePath:      req.file.filename,
        originalName:  req.file.originalname,
        size:          req.file.size,
        uploadedBy:    req.user._id
      }]
    });

    res.status(201).json({ message: 'Document uploaded successfully', document: doc });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/documents  — my documents with search + pagination
exports.getMyDocuments = async (req, res) => {
  try {
    const { search, page = 1, limit = 10 } = req.query;
    const query = { owner: req.user._id };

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
        .sort({ updatedAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Document.countDocuments(query)
    ]);

    res.json({ documents, total, page: Number(page), pages: Math.ceil(total / Number(limit)) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/documents/shared  — documents shared with me
exports.getSharedWithMe = async (req, res) => {
  try {
    const { search, page = 1, limit = 10 } = req.query;

    const query = {
      sharedWith: {
        $elemMatch: { user: req.user._id, permission: { $ne: 'NONE' } }
      }
    };

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { tags: { $regex: search, $options: 'i' } }
      ];
    }

    const skip = (Number(page) - 1) * Number(limit);
    const [docs, total] = await Promise.all([
      Document.find(query)
        .populate('owner', 'name email')
        .sort({ updatedAt: -1 })
        .skip(skip)
        .limit(Number(limit)),
      Document.countDocuments(query)
    ]);

    // Attach the current user's permission to each doc
    const documents = docs.map((doc) => {
      const share = doc.sharedWith.find(
        (s) => s.user.toString() === req.user._id.toString()
      );
      return { ...doc.toObject(), myPermission: share?.permission };
    });

    res.json({ documents, total, page: Number(page), pages: Math.ceil(total / Number(limit)) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/documents/recent
exports.getRecent = async (req, res) => {
  try {
    const myDocs = await Document.find({ owner: req.user._id })
      .populate('owner', 'name email')
      .sort({ lastAccessed: -1 })
      .limit(5);

    const sharedDocs = await Document.find({
      sharedWith: { $elemMatch: { user: req.user._id, permission: { $ne: 'NONE' } } }
    })
      .populate('owner', 'name email')
      .sort({ lastAccessed: -1 })
      .limit(5);

    const combined = [...myDocs, ...sharedDocs]
      .sort((a, b) => b.lastAccessed - a.lastAccessed)
      .slice(0, 10);

    res.json({ recent: combined });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/documents/starred
exports.getStarred = async (req, res) => {
  try {
    const documents = await Document.find({ owner: req.user._id, isStarred: true })
      .populate('owner', 'name email')
      .sort({ updatedAt: -1 });
    res.json({ documents });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/documents/:id
exports.getDocument = async (req, res) => {
  try {
    // Update last accessed
    await Document.findByIdAndUpdate(req.params.id, { lastAccessed: new Date() });

    const doc = await Document.findById(req.params.id)
      .populate('owner', 'name email')
      .populate('sharedWith.user', 'name email')
      .populate('versions.uploadedBy', 'name email');

    if (!doc) return res.status(404).json({ message: 'Document not found' });

    const isOwner = doc.owner._id.toString() === req.user._id.toString();
    const share   = doc.sharedWith.find((s) => s.user._id.toString() === req.user._id.toString());
    const myPermission =
      req.user.role === 'admin' || isOwner ? 'OWNER' : share?.permission;

    res.json({ document: { ...doc.toObject(), myPermission } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/documents/:id  — update name / tags
exports.updateDocument = async (req, res) => {
  try {
    const { name, tags } = req.body;
    const update = {};
    if (name) update.name = name;
    if (tags !== undefined) {
      update.tags = Array.isArray(tags)
        ? tags
        : tags.split(',').map((t) => t.trim()).filter(Boolean);
    }

    const doc = await Document.findByIdAndUpdate(req.params.id, update, { new: true });
    res.json({ message: 'Document updated', document: doc });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// DELETE /api/documents/:id
exports.deleteDocument = async (req, res) => {
  try {
    const doc = req.document || await Document.findById(req.params.id);
    if (!doc) return res.status(404).json({ message: 'Document not found' });

    const isOwner = doc.owner.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin')
      return res.status(403).json({ message: 'Only owner or admin can delete' });

    // Delete all stored files
    doc.versions.forEach((v) => {
      const fp = path.join(UPLOADS_DIR, v.filePath);
      if (fs.existsSync(fp)) fs.unlinkSync(fp);
    });

    await Document.findByIdAndDelete(req.params.id);
    res.json({ message: 'Document deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// PUT /api/documents/:id/star
exports.toggleStar = async (req, res) => {
  try {
    const doc = req.document || await Document.findById(req.params.id);
    if (!doc) return res.status(404).json({ message: 'Document not found' });
    doc.isStarred = !doc.isStarred;
    await doc.save();
    res.json({ isStarred: doc.isStarred });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// POST /api/documents/:id/version  — upload new version
exports.uploadVersion = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' });

    const doc = req.document || await Document.findById(req.params.id);
    const newVersion = doc.currentVersion + 1;

    doc.versions.push({
      versionNumber: newVersion,
      filePath:      req.file.filename,
      originalName:  req.file.originalname,
      size:          req.file.size,
      uploadedBy:    req.user._id
    });

    doc.currentVersion = newVersion;
    doc.filePath       = req.file.filename;
    doc.originalName   = req.file.originalname;
    doc.size           = req.file.size;

    await doc.save();
    res.json({ message: `Version ${newVersion} uploaded`, document: doc });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/documents/:id/download
exports.downloadDocument = async (req, res) => {
  try {
    const doc = req.document || await Document.findById(req.params.id);
    if (!doc) return res.status(404).json({ message: 'Document not found' });

    const filePath = path.join(UPLOADS_DIR, doc.filePath);
    if (!fs.existsSync(filePath))
      return res.status(404).json({ message: 'File not found on disk' });

    res.download(filePath, doc.originalName || doc.name);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// GET /api/documents/:id/versions/:versionId/download
exports.downloadVersion = async (req, res) => {
  try {
    const doc = req.document || await Document.findById(req.params.id);
    if (!doc) return res.status(404).json({ message: 'Document not found' });

    const version = doc.versions.find(
      (v) => v._id.toString() === req.params.versionId
    );
    if (!version) return res.status(404).json({ message: 'Version not found' });

    const filePath = path.join(UPLOADS_DIR, version.filePath);
    if (!fs.existsSync(filePath))
      return res.status(404).json({ message: 'File not found on disk' });

    res.download(filePath, version.originalName || `v${version.versionNumber}-${doc.name}`);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};
