const mongoose = require("mongoose");

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      // Atlas-compatible options (useNewUrlParser / useUnifiedTopology removed — deprecated in Mongoose 7+)
      serverSelectionTimeoutMS: 5000,  // fail fast if Atlas is unreachable
      socketTimeoutMS: 45000,          // close idle sockets after 45s
      family: 4,                       // force IPv4 — avoids IPv6 lookup issues on some systems
    });

    console.log(`✅ MongoDB Atlas Connected: ${conn.connection.host}`);
    console.log(`📦 Database: ${conn.connection.name}`);
  } catch (error) {
    console.error(`❌ MongoDB Atlas Connection Error: ${error.message}`);
    console.error("👉 Make sure your Atlas cluster is running and your IP is whitelisted.");
    process.exit(1);
  }
};

module.exports = connectDB;
