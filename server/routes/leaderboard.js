import express from 'express';
import db from '../db.js';
import { requireAuth } from '../middleware/auth.js';
const router = express.Router();
router.get('/', (req, res) => {
  const rows = db.prepare('SELECT id, name, role, school_code, points FROM users ORDER BY points DESC LIMIT 100').all();
  res.json(rows);
});
router.get('/school', (req, res) => {
  const rows = db.prepare('SELECT school_code, SUM(points) AS total_points FROM users WHERE school_code IS NOT NULL GROUP BY school_code ORDER BY total_points DESC').all();
  res.json(rows);
});
router.get('/season/:id', (req, res) => {
  const season = db.prepare('SELECT * FROM seasons WHERE id=?').get(req.params.id);
  if (!season) return res.status(404).json({ error: 'Season not found' });
  const rows = db.prepare(`
    SELECT u.id, u.name, u.role, u.school_code,
      COALESCE((SELECT SUM(score) FROM quiz_attempts qa WHERE qa.user_id=u.id AND qa.created_at BETWEEN ? AND ?),0) +
      COALESCE((SELECT SUM(q.points) FROM user_quests uq JOIN quests q ON q.id=uq.quest_id WHERE uq.user_id=u.id AND uq.status='approved' AND uq.created_at BETWEEN ? AND ?),0) AS season_points
    FROM users u
    ORDER BY season_points DESC
    LIMIT 100
  `).all(season.start_date, season.end_date, season.start_date, season.end_date);
  res.json({ season, rows });
});
router.get('/me', requireAuth, (req, res) => {
  const user = db.prepare('SELECT id, name, email, role, class_level, school_code, points, current_streak, longest_streak, last_activity_date FROM users WHERE id=?').get(req.user.id);
  res.json(user);
});
export default router;
