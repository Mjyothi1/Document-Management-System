const mongoose = require('mongoose');

// Embedded sub-schema for each file version
const VersionSchema = new mongoose.Schema({
  versionNumber: { type: Number, required: true },
  filePath:      { type: String, required: true },
  originalName:  { type: String },
  size:          { type: Number },
  uploadedBy:    { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  uploadedAt:    { type: Date, default: Date.now }
});

// Embedded sub-schema for sharing permissions
const SharedUserSchema = new mongoose.Schema({
  user:       { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  permission: { type: String, enum: ['VIEW', 'EDIT', 'NONE'], default: 'VIEW' }
});

const DocumentSchema = new mongoose.Schema({
  name:           { type: String, required: true, trim: true },
  owner:          { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  tags:           [{ type: String, trim: true }],
  filePath:       { type: String, required: true },   // current version file
  originalName:   { type: String },
  mimeType:       { type: String },
  size:           { type: Number },
  currentVersion: { type: Number, default: 1 },
  versions:       [VersionSchema],
  sharedWith:     [SharedUserSchema],
  isStarred:      { type: Boolean, default: false },
  lastAccessed:   { type: Date, default: Date.now }
}, { timestamps: true });

// Indexes for search efficiency
DocumentSchema.index({ name: 'text', tags: 'text' });
DocumentSchema.index({ owner: 1 });
DocumentSchema.index({ 'sharedWith.user': 1 });

module.exports = mongoose.model('Document', DocumentSchema);
