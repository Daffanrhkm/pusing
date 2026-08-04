const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const app = express();
app.use(cors());
app.use(bodyParser.json());

const DB_DIR = path.join(__dirname, '..', 'data');
const DB_PATH = path.join(DB_DIR, 'db.sqlite');
const fs = require('fs');
if (!fs.existsSync(DB_DIR)) fs.mkdirSync(DB_DIR, { recursive: true });

const db = new sqlite3.Database(DB_PATH);

// create table if not exists
db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS applications (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      company TEXT NOT NULL,
      position TEXT NOT NULL,
      date_applied TEXT,
      status TEXT,
      platform TEXT,
      job_link TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
});

// helpers
function rowToObj(row) {
  if (!row) return null;
  return {
    id: row.id,
    company: row.company,
    position: row.position,
    date_applied: row.date_applied,
    status: row.status,
    platform: row.platform,
    job_link: row.job_link,
    created_at: row.created_at,
    updated_at: row.updated_at
  };
}

// list
app.get('/api/applications', (req, res) => {
  db.all('SELECT * FROM applications ORDER BY date_applied DESC, id DESC', [], (err, rows) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(rows.map(rowToObj));
  });
});

// create
app.post('/api/applications', (req, res) => {
  const { company, position, date_applied, status, platform, job_link } = req.body;
  if (!company || !position) return res.status(400).json({ error: 'company and position are required' });
  const stmt = db.prepare(`INSERT INTO applications (company, position, date_applied, status, platform, job_link) VALUES (?, ?, ?, ?, ?, ?)`);
  stmt.run([company, position, date_applied || null, status || null, platform || null, job_link || null], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    db.get('SELECT * FROM applications WHERE id = ?', [this.lastID], (err, row) => {
      if (err) return res.status(500).json({ error: err.message });
      res.status(201).json(rowToObj(row));
    });
  });
});

// get by id
app.get('/api/applications/:id', (req, res) => {
  db.get('SELECT * FROM applications WHERE id = ?', [req.params.id], (err, row) => {
    if (err) return res.status(500).json({ error: err.message });
    if (!row) return res.status(404).json({ error: 'not found' });
    res.json(rowToObj(row));
  });
});

// update
app.put('/api/applications/:id', (req, res) => {
  const { company, position, date_applied, status, platform, job_link } = req.body;
  db.run(
    `UPDATE applications SET company = ?, position = ?, date_applied = ?, status = ?, platform = ?, job_link = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
    [company, position, date_applied || null, status || null, platform || null, job_link || null, req.params.id],
    function(err) {
      if (err) return res.status(500).json({ error: err.message });
      if (this.changes === 0) return res.status(404).json({ error: 'not found' });
      db.get('SELECT * FROM applications WHERE id = ?', [req.params.id], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rowToObj(row));
      });
    }
  );
});

// delete
app.delete('/api/applications/:id', (req, res) => {
  db.run('DELETE FROM applications WHERE id = ?', [req.params.id], function(err) {
    if (err) return res.status(500).json({ error: err.message });
    if (this.changes === 0) return res.status(404).json({ error: 'not found' });
    res.status(204).end();
  });
});

const port = process.env.PORT || 4000;
app.listen(port, () => console.log(`Backend listening on http://localhost:${port}`));
