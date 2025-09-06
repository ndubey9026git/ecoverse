import express from 'express';
import db from '../db.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { applyGamification } from '../gamification.js';
const router = express.Router();
router.get('/', (req, res) => { const rows = db.prepare('SELECT * FROM quests WHERE is_active=1').all(); res.json(rows); });
router.post('/', requireAuth, requireRole('teacher','admin'), (req, res) => {
  const { title, description, points } = req.body;
  const info = db.prepare('INSERT INTO quests (title, description, points) VALUES (?,?,?)').run(title, description, points || 10);
  const quest = db.prepare('SELECT * FROM quests WHERE id=?').get(info.lastInsertRowid);
  res.json(quest);
});
router.post('/:id/submit', requireAuth, (req, res) => {
  const questId = req.params.id; const { proof } = req.body;
  const info = db.prepare('INSERT INTO user_quests (user_id, quest_id, proof, status) VALUES (?,?,?,?)').run(req.user.id, questId, proof || '', 'pending');
  const row = db.prepare('SELECT * FROM user_quests WHERE id=?').get(info.lastInsertRowid); res.json(row);
});
router.post('/:id/review', requireAuth, requireRole('teacher','admin'), (req, res) => {
  const { status, userQuestId } = req.body;
  const uq = db.prepare('SELECT * FROM user_quests WHERE id=?').get(userQuestId);
  if (!uq) return res.status(404).json({ error: 'Submission not found' });
  db.prepare('UPDATE user_quests SET status=? WHERE id=?').run(status, userQuestId);
  if (status === 'approved') {
    const quest = db.prepare('SELECT * FROM quests WHERE id=?').get(req.params.id);
    db.prepare('UPDATE users SET points = points + ? WHERE id=?').run(quest.points, uq.user_id);
    applyGamification(uq.user_id);
  }
  const updated = db.prepare('SELECT * FROM user_quests WHERE id=?').get(userQuestId); res.json(updated);
});
export default router;
