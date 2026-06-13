const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    await mongoose.connect('mongodb://127.0.0.1:27017/kinosayt');
    console.log('MongoDB ulandi ✅');
  } catch (err) {
    console.error('MongoDB xatosi:', err);
    process.exit(1);
  }
};

module.exports = connectDB;