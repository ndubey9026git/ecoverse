import './db.js';
import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
const dataDir = process.env.DB_DIR ? process.env.DB_DIR : path.resolve('./data');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
const db = new Database(path.join(dataDir, 'ecoverse.sqlite'));
const quests = [
  ['Plant a Tree', 'Plant a native tree and upload a picture/proof.', 20],
  ['Waste Segregation', 'Segregate household waste for a week and submit a log.', 15],
  ['Energy Audit', 'Conduct a home energy audit; list 3 improvements.', 25],
  ['Plastic-Free Day', 'Avoid single-use plastic for a day and share notes.', 10]
];
const insertQuest = db.prepare('INSERT INTO quests (title, description, points) VALUES (?,?,?)');
quests.forEach(q => insertQuest.run(...q));
const info = db.prepare('INSERT INTO quizzes (title, topic) VALUES (?,?)').run('Climate Basics', 'Climate');
const quizId = info.lastInsertRowid;
const insertQ = db.prepare('INSERT INTO questions (quiz_id, question, options, answer_index, points) VALUES (?,?,?,?,?)');
insertQ.run(quizId, 'Which gas is the primary driver of recent climate change?', JSON.stringify(['Oxygen','Nitrogen','Carbon Dioxide','Argon']), 2, 5);
insertQ.run(quizId, 'Which is a renewable energy source?', JSON.stringify(['Coal','Wind','Oil','Natural Gas']), 1, 5);
insertQ.run(quizId, 'Best way to reduce plastic waste?', JSON.stringify(['Single-use bags','Refuse & Reuse','Burn it','Littering']), 1, 5);
const levels = [[1,0],[2,50],[3,150],[4,400],[5,800]];
levels.forEach(([lvl,minp]) => db.prepare('INSERT OR IGNORE INTO levels (level, min_points) VALUES (?,?)').run(lvl,minp));
const badges = [
  ['FIRST_QUEST', 'First Quest', 'Complete your first quest', null, JSON.stringify({ type: 'first_quest' })],
  ['QUIZ_WHIZ', 'Quiz Whiz', 'Score at least 80% on any quiz', null, JSON.stringify({ type: 'quiz_score_at_least', ratio: 0.8 })],
  ['ECO_WARRIOR', 'Eco Warrior', 'Reach 100 total points', 100, null],
  ['WEEK_STREAK_7', '7-Day Streak', 'Sustain a 7 day activity streak', null, JSON.stringify({ type: 'streak_at_least', days: 7 })]
];
badges.forEach(b => db.prepare('INSERT OR IGNORE INTO badges (code, name, description, points_threshold, rule) VALUES (?,?,?,?,?)').run(...b));
[['Green Valley High','GVH01'],['Sunrise College','SRC02']].forEach(s => db.prepare('INSERT OR IGNORE INTO schools (name, code) VALUES (?,?)').run(...s));
const today = new Date(); const start = new Date(today.getFullYear(), today.getMonth(), today.getDate()); const end = new Date(start); end.setDate(end.getDate()+30);
db.prepare('INSERT INTO seasons (name, start_date, end_date) VALUES (?,?,?)').run('EcoVerse 30-Day Challenge', start.toISOString().slice(0,10), end.toISOString().slice(0,10));
console.log('Seed complete.');
