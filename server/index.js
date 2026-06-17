const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const path = require('path');
const { db, initialize } = require('./db');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Initialize DB tables
initialize();

app.get('/api/ping', (req, res) => res.json({ ok: true }));

app.post('/api/register', (req, res) => {
  const { username, name, email, password, role } = req.body || {};
  if (!username || !password) return res.status(400).json({ error: 'username and password required' });

  const cleanUsername = username.trim().toLowerCase();
  db.get('SELECT id FROM users WHERE username = ?', [cleanUsername], (err, row) => {
    if (err) return res.status(500).json({ error: 'db error' });
    if (row) return res.status(409).json({ error: 'username exists' });

    const passwordHash = bcrypt.hashSync(password, 10);
    const createdAt = new Date().toISOString();
    const stats = JSON.stringify({ interviewsCompleted: 0, avgScore: 0, hoursPracticed: 0, resumeUploaded: false });

    db.run(
      'INSERT INTO users (username, name, email, role, password_hash, created_at, stats) VALUES (?,?,?,?,?,?,?)',
      [cleanUsername, name || '', email || '', role || 'frontend', passwordHash, createdAt, stats],
      function (insertErr) {
        if (insertErr) return res.status(500).json({ error: 'insert failed' });

        const user = {
          id: this.lastID,
          username: cleanUsername,
          name: name || '',
          email: email || '',
          role: role || 'frontend',
          createdAt,
          stats: JSON.parse(stats)
        };

        res.json({ user });
      }
    );
  });
});

app.post('/api/login', (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) return res.status(400).json({ error: 'username and password required' });

  const cleanUsername = username.trim().toLowerCase();
  db.get('SELECT * FROM users WHERE username = ?', [cleanUsername], (err, row) => {
    if (err) return res.status(500).json({ error: 'db error' });
    if (!row) return res.status(401).json({ error: 'invalid credentials' });

    const match = bcrypt.compareSync(password, row.password_hash);
    if (!match) return res.status(401).json({ error: 'invalid credentials' });

    const user = {
      id: row.id,
      username: row.username,
      name: row.name,
      email: row.email,
      role: row.role,
      createdAt: row.created_at,
      stats: row.stats ? JSON.parse(row.stats) : null,
      resumeProfile: row.resume_profile ? JSON.parse(row.resume_profile) : null
    };

    res.json({ user });
  });
});

const distPath = path.join(__dirname, '..', 'dist');
app.use(express.static(distPath));

app.get('*', (req, res) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ error: 'Not found' });
  }

  res.sendFile(path.join(distPath, 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Auth server listening on http://localhost:${PORT}`);
});
