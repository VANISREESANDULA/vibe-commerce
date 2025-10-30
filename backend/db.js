const Database = require('better-sqlite3');
const db = new Database('vibe.sqlite');

db.exec(`
CREATE TABLE IF NOT EXISTS cart (id TEXT PRIMARY KEY,productId TEXT,name TEXT,
price REAL,qty INTEGER);`);

module.exports = db;