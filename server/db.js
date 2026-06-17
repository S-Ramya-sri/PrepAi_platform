const fs = require('fs');
const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

const DB_PATH = path.join(dataDir, 'db.sqlite3');
const db = new sqlite3.Database(DB_PATH);

function initialize() {
  const createUsers = `
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      name TEXT,
      email TEXT,
      role TEXT,
      password_hash TEXT NOT NULL,
      created_at TEXT,
      stats TEXT,
      resume_profile TEXT
    );
  `;

  db.serialize(() => {
    db.run(createUsers);
  });
}

module.exports = {
  db,
  initialize
};
