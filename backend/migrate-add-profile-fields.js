const Database = require('better-sqlite3');
const path = require('path');

const DB_PATH = process.env.SQLITE_PATH || path.join(__dirname, 'planposeidon.db');
const db = new Database(DB_PATH);

console.log('📦 Running migration: Adding profile fields...');

try {
  // Check if columns exist and add them if they don't
  const columns = db.pragma('table_info(clients)').map(col => col.name);
  
  const newColumns = [
    { name: 'occupation', type: 'TEXT' },
    { name: 'activeIncome', type: 'REAL' },
    { name: 'passiveIncome', type: 'REAL' },
    { name: 'cashFlowStatus', type: 'TEXT' }
  ];

  for (const col of newColumns) {
    if (!columns.includes(col.name)) {
      db.exec(`ALTER TABLE clients ADD COLUMN ${col.name} ${col.type}`);
      console.log(`✅ Added column: ${col.name}`);
    } else {
      console.log(`⏭️ Column already exists: ${col.name}`);
    }
  }

  console.log('✅ Migration completed successfully!');
} catch (error) {
  console.error('❌ Migration failed:', error);
  process.exit(1);
} finally {
  db.close();
}