// scripts/migrate.js
const mongoose = require('mongoose');
require('dotenv').config();

async function migrate() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to database');
    
    // Add indexes for better performance
    const db = mongoose.connection;
    
    // Example: Create indexes
    await db.collection('clients').createIndex({ email: 1 }, { unique: true });
    await db.collection('clients').createIndex({ status: 1 });
    await db.collection('clients').createIndex({ createdAt: -1 });
    await db.collection('users').createIndex({ email: 1 }, { unique: true });
    
    console.log('✅ Indexes created successfully');
    process.exit(0);
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
}

migrate();