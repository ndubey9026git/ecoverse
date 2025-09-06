import express from 'express';
import db from '../db.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { applyGamification } from '../gamification.js';
const router = express.Router();
router.get('/', (req, res) => { const rows = db.prepare('SELECT * FROM quizzes').all(); res.json(rows); });
router.get('/:id', (req, res) => {
  const quizId = req.params.id;
  const qs = db.prepare('SELECT * FROM questions WHERE quiz_id=?').all(quizId).map(q => ({ id: q.id, question: q.question, options: JSON.parse(q.options) }));
  const quiz = db.prepare('SELECT * FROM quizzes WHERE id=?').get(quizId);
  res.json({ quiz, questions: qs });
});
router.post('/', requireAuth, requireRole('teacher','admin'), (req, res) => {
  const { title, topic, questions } = req.body;
  const info = db.prepare('INSERT INTO quizzes (title, topic) VALUES (?,?)').run(title, topic);
  const quizId = info.lastInsertRowid;
  const insertQ = db.prepare('INSERT INTO questions (quiz_id, question, options, answer_index, points) VALUES (?,?,?,?,?)');
  const trans = db.transaction(qs => { (qs||[]).forEach(q => insertQ.run(quizId, q.question, JSON.stringify(q.options), q.answer_index, q.points || 5)); });
  trans(questions || []);
  const quiz = db.prepare('SELECT * FROM quizzes WHERE id=?').get(quizId); res.json(quiz);
});
router.post('/:id/submit', requireAuth, (req, res) => {
  const quizId = req.params.id; const answers = req.body.answers || {};
  const rows = db.prepare('SELECT * FROM questions WHERE quiz_id=?').all(quizId);
  let score = 0, total = 0;
  rows.forEach(r => { total += r.points; if (Number(answers[String(r.id)]) === r.answer_index) score += r.points; });
  db.prepare('INSERT INTO quiz_attempts (user_id, quiz_id, score, total) VALUES (?,?,?,?)').run(req.user.id, quizId, score, total);
  db.prepare('UPDATE users SET points = points + ? WHERE id=?').run(score, req.user.id);
  applyGamification(req.user.id);
  res.json({ score, total });
});
export default router;
