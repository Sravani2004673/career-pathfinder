import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import sqlite3 from 'sqlite3';
import { open } from 'sqlite';

const app = express();
const PORT = Number(process.env.PORT || 4000);
const JWT_SECRET = process.env.JWT_SECRET || 'change-me-in-env';
const memoryStore = {
  enabled: false,
  users: [],
  reports: [],
  userId: 1,
  reportId: 1,
};

// SQLite database connection
let db;

async function initDb() {
  db = await open({
    filename: './career_pathfinder.db',
    driver: sqlite3.Database,
  });

  await db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      education_level TEXT,
      related_course TEXT,
      password_hash TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE IF NOT EXISTS reports (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      top_career TEXT NOT NULL,
      match_score INTEGER NOT NULL,
      scores_json TEXT NOT NULL,
      sub_scores_json TEXT NOT NULL,
      career_ranking_json TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );
  `);

  console.log('SQLite database initialized successfully');
}

app.use(
  cors({
    origin(origin, callback) {
      // Allow local frontend on any localhost/127.0.0.1 port (dev and preview).
      if (!origin || /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(origin)) {
        return callback(null, true);
      }
      return callback(new Error('CORS origin not allowed'));
    },
    credentials: true,
  })
);
app.use(express.json());

async function createUser(name, email, passwordHash, educationLevel, relatedCourse) {
  if (memoryStore.enabled) {
    const exists = memoryStore.users.find((u) => u.email === email);
    if (exists) {
      const err = new Error('duplicate');
      err.code = 'ER_DUP_ENTRY';
      throw err;
    }
    const user = {
      id: memoryStore.userId++,
      name,
      email,
      education_level: educationLevel,
      related_course: relatedCourse,
      password_hash: passwordHash,
      created_at: new Date(),
    };
    memoryStore.users.push(user);
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      educationLevel: user.education_level,
      relatedCourse: user.related_course,
    };
  }

  try {
    const result = await db.run(
      'INSERT INTO users (name, email, education_level, related_course, password_hash) VALUES (?, ?, ?, ?, ?)',
      [name, email, educationLevel, relatedCourse, passwordHash]
    );
    return {
      id: result.lastID,
      name,
      email,
      educationLevel,
      relatedCourse,
    };
  } catch (error) {
    if (error.message.includes('UNIQUE constraint failed')) {
      const err = new Error('duplicate');
      err.code = 'ER_DUP_ENTRY';
      throw err;
    }
    throw error;
  }
}

async function findUserByEmail(email) {
  if (memoryStore.enabled) {
    return memoryStore.users.find((u) => u.email === email) || null;
  }

  const row = await db.get(
    `SELECT id, name, email, education_level, related_course, password_hash
     FROM users
     WHERE email = ?
     LIMIT 1`,
    [email]
  );
  return row || null;
}

async function getAllUsers() {
  if (memoryStore.enabled) {
    return [...memoryStore.users]
      .sort((a, b) => b.id - a.id)
      .map((u) => ({
        id: u.id,
        name: u.name,
        email: u.email,
        education_level: u.education_level || '',
        related_course: u.related_course || '',
        created_at: u.created_at || new Date(),
      }));
  }

  const rows = await db.all(
    `SELECT id, name, email, education_level, related_course, created_at
     FROM users
     ORDER BY created_at DESC`
  );
  return rows;
}

function csvEscape(value) {
  const stringValue = String(value ?? '');
  if (/[",\n]/.test(stringValue)) {
    return `"${stringValue.replace(/"/g, '""')}"`;
  }
  return stringValue;
}

async function getReportsByUser(userId) {
  if (memoryStore.enabled) {
    return memoryStore.reports
      .filter((r) => r.user_id === userId)
      .sort((a, b) => b.created_at - a.created_at)
      .slice(0, 50)
      .map((r) => ({
        id: r.id,
        top_career: r.top_career,
        match_score: r.match_score,
        scores_json: r.scores_json,
        sub_scores_json: r.sub_scores_json,
        career_ranking_json: r.career_ranking_json,
        created_at: r.created_at,
      }));
  }

  const rows = await db.all(
    `SELECT id, top_career, match_score, scores_json, sub_scores_json, career_ranking_json, created_at
     FROM reports
     WHERE user_id = ?
     ORDER BY created_at DESC
     LIMIT 50`,
    [userId]
  );
  return rows;
}

async function createReport(userId, topCareer, match, scores, subScores, careerRanking) {
  if (memoryStore.enabled) {
    const row = {
      id: memoryStore.reportId++,
      user_id: userId,
      top_career: topCareer,
      match_score: match,
      scores_json: JSON.stringify(scores),
      sub_scores_json: JSON.stringify(subScores),
      career_ranking_json: JSON.stringify(careerRanking || []),
      created_at: new Date(),
    };
    memoryStore.reports.push(row);
    return row.id;
  }

  const result = await db.run(
    `INSERT INTO reports (user_id, top_career, match_score, scores_json, sub_scores_json, career_ranking_json)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [userId, topCareer, match, JSON.stringify(scores), JSON.stringify(subScores), JSON.stringify(careerRanking || [])]
  );
  return result.lastID;
}

function signToken(user) {
  return jwt.sign(
    {
      sub: user.id,
      email: user.email,
      name: user.name,
    },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

function authRequired(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;

  if (!token) {
    return res.status(401).json({ message: 'Missing auth token' });
  }

  try {
    const payload = jwt.verify(token, JWT_SECRET);
    req.user = { id: payload.sub, email: payload.email, name: payload.name };
    return next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.post('/api/auth/signup', async (req, res) => {
  const { name, email, password, educationLevel } = req.body || {};
  if (!name || !email || !password || !educationLevel) {
    return res
      .status(400)
      .json({ message: 'name, email, password, and educationLevel are required' });
  }

  const loweredEmail = String(email).trim().toLowerCase();
  const passwordHash = await bcrypt.hash(String(password), 10);
  const normalizedName = String(name).trim();

  try {
    const user = await createUser(
      normalizedName,
      loweredEmail,
      passwordHash,
      String(educationLevel),
      null
    );

    return res.status(201).json({ user, token: signToken(user) });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'Email already exists' });
    }
    return res.status(500).json({ message: 'Failed to create user' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ message: 'email and password are required' });
  }

  const loweredEmail = String(email).trim().toLowerCase();
  const userRow = await findUserByEmail(loweredEmail);

  if (!userRow) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }

  const ok = await bcrypt.compare(String(password), userRow.password_hash);
  if (!ok) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }

  const user = {
    id: userRow.id,
    name: userRow.name,
    email: userRow.email,
    educationLevel: userRow.education_level || '',
    relatedCourse: userRow.related_course || '',
  };
  return res.json({ user, token: signToken(user) });
});

app.get('/api/users/export', authRequired, async (_req, res) => {
  const rows = await getAllUsers();
  const header = 'ID,Name,Email,Education Stage,Related Course,Created At';
  const lines = rows.map((row) =>
    [
      csvEscape(row.id),
      csvEscape(row.name),
      csvEscape(row.email),
      csvEscape(row.education_level),
      csvEscape(row.related_course),
      csvEscape(new Date(row.created_at).toISOString()),
    ].join(',')
  );
  const csv = [header, ...lines].join('\n');

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', 'attachment; filename="users-details.csv"');
  return res.status(200).send(csv);
});

app.get('/api/reports', authRequired, async (req, res) => {
  const rows = await getReportsByUser(req.user.id);

  const reports = rows.map((r) => ({
    id: r.id,
    topCareer: r.top_career,
    match: r.match_score,
    scores: JSON.parse(r.scores_json),
    subScores: JSON.parse(r.sub_scores_json),
    careerRanking: r.career_ranking_json ? JSON.parse(r.career_ranking_json) : [],
    date: new Date(r.created_at).toLocaleString(),
  }));

  return res.json({ reports });
});

app.post('/api/reports', authRequired, async (req, res) => {
  const { topCareer, match, scores, subScores, careerRanking } = req.body || {};
  if (!topCareer || typeof match !== 'number' || !scores || !subScores) {
    return res.status(400).json({ message: 'topCareer, match, scores, and subScores are required' });
  }

  const reportId = await createReport(req.user.id, topCareer, match, scores, subScores, careerRanking);

  return res.status(201).json({
    report: {
      id: reportId,
      topCareer,
      match,
      scores,
      subScores,
      careerRanking: careerRanking || [],
      date: new Date().toLocaleString(),
    },
  });
});

initDb()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`API server running on http://127.0.0.1:${PORT}`);
    });
  })
  .catch((err) => {
    memoryStore.enabled = true;
    console.warn(`Database init failed: ${err.message}`);
    console.warn('Running in memory mode. Data will reset when server restarts.');
    app.listen(PORT, () => {
      console.log(`API server running on http://127.0.0.1:${PORT}`);
    });
  });
