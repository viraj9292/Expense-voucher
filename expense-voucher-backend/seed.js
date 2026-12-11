// Creates demo accounts: one admin (manager) and one employee.
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  const accounts = [
    { name: 'Manager', email: 'admin@company.com', password: 'admin123', role: 'admin' },
    { name: 'Demo Employee', email: 'employee@company.com', password: 'employee123', role: 'employee' },
  ];
  for (const a of accounts) {
    if (await User.findOne({ email: a.email })) {
      console.log(`${a.email} already exists`);
    } else {
      await User.create(a);
      console.log(`Created ${a.role}: ${a.email} / ${a.password}`);
    }
  }
  await mongoose.disconnect();
})();
