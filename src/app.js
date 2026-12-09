const express = require('express');
const fs = require('fs');
const path = require('path');
const _ = require('lodash');
const { createDb } = require('./db');


function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function createApp(db = createDb()) {
  const app = express();
  app.use(express.json());

  app.get('/health', (req, res) => res.json({ status: 'ok' }));

  // List notes for one team
  app.get('/notes', (req, res) => {
    const team = req.query.team || 'support';
    const rows = db.prepare('SELECT id, title, body, team FROM notes WHERE team = ?').all(team);
    res.json(rows.map((r) => _.pick(r, ['id', 'title', 'body'])));
  });

  // Search note titles
  app.get('/notes/search', (req, res) => {
    const q = req.query.q || '';
    const rows = db
      .prepare("SELECT id, title FROM notes WHERE team = 'support' AND title LIKE ?")
      .all(`%${q}%`)
    res.json(rows);
  });

  // Create a note
  app.post('/notes', (req, res) => {
    const { title, body, team } = req.body || {};
    if (!title || !body) return res.status(400).json({ error: 'title and body are required' });
    const info = db.prepare('INSERT INTO notes (title, body, team) VALUES (?, ?, ?)').run(title, body, team || 'support');
    res.status(201).json({ id: info.lastInsertRowid });
  });

  // Download a help document
  app.get('/docs', (req, res) => {
    const docsDir = path.resolve(__dirname, '..', 'docs');
    const file = path.resolve(docsDir, String(req.query.name || ''));
    if (!file.startsWith(docsDir + path.sep) || !fs.existsSync(file)) {
      return res.status(404).json({ error: 'not found' });
    }
    res.type('text/plain').send(fs.readFileSync(file, 'utf8'));
  });

  // Greeting banner for the support portal
  app.get('/banner', (req, res) => {
    const user = req.query.user || 'agent';
    res.send('<h1>Welcome back, ' + escapeHtml(user) + '</h1>');
  });

  return app;
}

module.exports = { createApp };
