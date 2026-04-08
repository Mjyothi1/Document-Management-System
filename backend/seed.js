/**
 * Seed script — run once before first launch:
 *   node seed.js
 *
 * Creates admin + two demo users if they don't already exist.
 */
require('dotenv').config();
const mongoose = require('mongoose');
const User     = require('./models/User');

const USERS = [
  { name: 'Admin',  email: 'admin@dms.com', password: 'admin123', role: 'admin' },
  { name: 'Alice',  email: 'alice@dms.com', password: 'alice123', role: 'user'  },
  { name: 'Bob',    email: 'bob@dms.com',   password: 'bob123',   role: 'user'  }
];

(async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB\n');

    for (const u of USERS) {
      const exists = await User.findOne({ email: u.email });
      if (exists) {
        console.log(`  SKIP  ${u.email}  (already exists)`);
      } else {
        await User.create(u);
        console.log(`  OK    ${u.email}  role=${u.role}`);
      }
    }

    console.log('\nSeeding complete.');
    console.log('Login: admin@dms.com / admin123');
  } catch (err) {
    console.error('Seed failed:', err.message);
  } finally {
    await mongoose.disconnect();
  }
})();
