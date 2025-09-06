import express from 'express';
import db from '../db.js';
import { requireAuth } from '../middleware/auth.js';
const router = express.Router();
router.get('/schools', (req, res) => { const rows = db.prepare('SELECT * FROM schools ORDER BY name').all(); res.json(rows); });
router.post('/', requireAuth, (req, res) => {
  const { class_level, school_code } = req.body;
  db.prepare('UPDATE users SET class_level=?, school_code=? WHERE id=?').run(class_level || null, school_code || null, req.user.id);
  const user = db.prepare('SELECT id, name, email, role, class_level, school_code, points FROM users WHERE id=?').get(req.user.id);
  res.json(user);
});
export default router;
