// Runs db.sql to create the database, the patients table and the sample rows.
// Uses the same DB_* settings as server.js. db.sql never drops or
// duplicates anything, so this is safe to run on every deploy.
const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');

async function main() {
  const sql = fs.readFileSync(path.join(__dirname, 'db.sql'), 'utf8');

  const connection = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    multipleStatements: true, // db.sql contains several statements
  });

  try {
    await connection.query(sql);
    // db.sql runs USE patients_db, so this connection now points at that database.
    const [rows] = await connection.query('SELECT COUNT(*) AS count FROM patients');
    console.log(`Database ready: patients table has ${rows[0].count} rows.`);
  } finally {
    await connection.end();
  }
}

main().catch((err) => {
  // Connection failures can have an empty message, so log the code too.
  console.error('Database setup failed:', err.code, err.message);
  process.exit(1); // non-zero exit makes Railway stop the deploy
});
