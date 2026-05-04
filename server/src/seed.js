/**
 * Database seed script.
 * Creates the default HR user.
 */
require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('./config/db');
const { createDefaultHr } = require('./controllers/hrController');

const run = async () => {
  await connectDB();
  const hr = await createDefaultHr();
  console.log('Seed complete. HR account:');
  console.log('username: hr');
  console.log('password: hr123456');
  console.log('email:', hr.email);
  await mongoose.disconnect();
};

run().catch(async (error) => {
  console.error(error);
  await mongoose.disconnect();
  process.exit(1);
});
