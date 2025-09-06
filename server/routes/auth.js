import express from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import db from '../db.js';
const router = express.Router();
router.post('/register', (req, res) => {
  const { name, email, password, role, class_level, school_code } = req.body;
  if (!name || !email || !password) return res.status(400).json({ error: 'Missing fields' });
  const hash = bcrypt.hashSync(password, 10);
  try {
    const stmt = db.prepare('INSERT INTO users (name, email, password_hash, role, class_level, school_code) VALUES (?,?,?,?,?,?)');
    const info = stmt.run(name, email.toLowerCase(), hash, role && ['student','teacher','admin'].includes(role) ? role : 'student', class_level || '', school_code || null);
    const user = db.prepare('SELECT id, name, email, role, class_level, school_code, points FROM users WHERE id=?').get(info.lastInsertRowid);
    return res.json(user);
  } catch (e) {
    return res.status(400).json({ error: 'Email already registered' });
  }
});
router.post('/login', (req, res) => {
  const { email, password } = req.body;
  const user = db.prepare('SELECT * FROM users WHERE email=?').get((email || '').toLowerCase());
  if (!user) return res.status(401).json({ error: 'Invalid credentials' });
  const ok = bcrypt.compareSync(password || '', user.password_hash);
  if (!ok) return res.status(401).json({ error: 'Invalid credentials' });
  const token = jwt.sign({ id: user.id, name: user.name, email: user.email, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });
  return res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role, class_level: user.class_level, school_code: user.school_code, points: user.points } });
});
export default router;
