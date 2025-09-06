import db from './db.js';
function todayISO(){ return new Date().toISOString().slice(0,10); }
export function updateStreak(userId){
  const u = db.prepare('SELECT last_activity_date, current_streak, longest_streak FROM users WHERE id=?').get(userId);
  const today = todayISO();
  if (!u || !u.last_activity_date) {
    db.prepare('UPDATE users SET last_activity_date=?, current_streak=1, longest_streak=max(longest_streak,1) WHERE id=?').run(today, userId);
    return;
  }
  if (u.last_activity_date === today) return;
  const last = new Date(u.last_activity_date);
  const prev = new Date(today); prev.setDate(prev.getDate()-1);
  const isYesterday = last.toISOString().slice(0,10) === prev.toISOString().slice(0,10);
  const newStreak = isYesterday ? (u.current_streak + 1) : 1;
  const newLongest = Math.max(u.longest_streak, newStreak);
  db.prepare('UPDATE users SET last_activity_date=?, current_streak=?, longest_streak=? WHERE id=?').run(today, newStreak, newLongest, userId);
}
export function checkBadges(userId){
  const user = db.prepare('SELECT * FROM users WHERE id=?').get(userId);
  const badges = db.prepare('SELECT * FROM badges').all();
  const has = new Set(db.prepare('SELECT b.code FROM user_badges ub JOIN badges b ON b.id=ub.badge_id WHERE ub.user_id=?').all(userId).map(x=>x.code));
  const award = db.prepare('INSERT OR IGNORE INTO user_badges (user_id, badge_id) VALUES (?,?)');
  badges.forEach(b=>{
    if (has.has(b.code)) return;
    let earn=false;
    if (b.points_threshold && user.points >= b.points_threshold) earn=true;
    if (!earn && b.rule) {
      try {
        const rule=JSON.parse(b.rule);
        if (rule.type==='streak_at_least' && user.current_streak>=rule.days) earn=true;
        if (rule.type==='first_quest'){
          const c=db.prepare('SELECT COUNT(1) as c FROM user_quests WHERE user_id=? AND status="approved"').get(userId).c;
          if (c>=1) earn=true;
        }
        if (rule.type==='quiz_score_at_least'){
          const row=db.prepare('SELECT MAX(CAST(score as REAL)/total) AS best FROM quiz_attempts WHERE user_id=?').get(userId);
          if (row && row.best && row.best>=rule.ratio) earn=true;
        }
      } catch {}
    }
    if (earn) award.run(userId,b.id);
  });
}
export function applyGamification(userId){ updateStreak(userId); checkBadges(userId); }
