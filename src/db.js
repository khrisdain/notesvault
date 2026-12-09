const Database = require('better-sqlite3');

function createDb(file = ':memory:') {
  const db = new Database(file);
  db.exec(`
    CREATE TABLE IF NOT EXISTS notes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      body TEXT NOT NULL,
      team TEXT NOT NULL
    );
  `);
  const count = db.prepare('SELECT COUNT(*) AS n FROM notes').get().n;
  if (count === 0) {
    const insert = db.prepare('INSERT INTO notes (title, body, team) VALUES (?, ?, ?)');
    insert.run('Refund policy', 'Refunds within 30 days with receipt.', 'support');
    insert.run('Escalation path', 'Tier 1 to Tier 2 after 24h without reply.', 'support');
    insert.run('Payroll cutoff', 'Timesheets lock every second Friday.', 'hr');
    insert.run('VPN setup', 'Use the WireGuard profile from the IT portal.', 'it');
  }
  return db;
}

module.exports = { createDb };
