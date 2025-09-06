import express from 'express';
import db from '../db.js';
import { requireAuth } from '../middleware/auth.js';
const router = express.Router();
router.get('/catalog', (req, res) => { const rows = db.prepare('SELECT * FROM badges ORDER BY id').all(); res.json(rows); });
router.get('/mine', requireAuth, (req, res) => {
  const rows = db.prepare('SELECT b.* FROM user_badges ub JOIN badges b ON b.id=ub.badge_id WHERE ub.user_id=? ORDER BY ub.earned_at DESC').all(req.user.id);
  res.json(rows);
});
router.get('/levels', (req, res) => { const rows = db.prepare('SELECT * FROM levels ORDER BY min_points ASC').all(); res.json(rows); });
export default router;
