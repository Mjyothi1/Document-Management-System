const express = require('express');
const cors    = require('cors');
const path    = require('path');
require('dotenv').config();
const connectDB = require('./config/db');

const authRoutes     = require('./routes/authRoutes');
const documentRoutes = require('./routes/documentRoutes');
const shareRoutes    = require('./routes/shareRoutes');
const adminRoutes    = require('./routes/adminRoutes');

const app = express();

connectDB();

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

app.use('/api/auth',      authRoutes);
app.use('/api/documents', documentRoutes);
app.use('/api/documents', shareRoutes);
app.use('/api/admin',     adminRoutes);

app.get('/', (req, res) => res.json({ message: 'DMS API running', version: '1.0.0' }));

// Global error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: err.message || 'Internal Server Error' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`DMS server running on http://localhost:${PORT}`));
