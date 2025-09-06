EcoVerse (Upgraded) — Beginner-Friendly Quick Start

1) Backend (server)
   cd server
   cp .env.example .env          # then open .env and set JWT_SECRET
   npm install
   npm run seed                  # creates sample data (quests, quiz, badges, levels, schools, season)
   npm start                     # http://localhost:4000

2) Frontend (client)
   cd client
   cp .env.example .env          # points to your API
   npm install
   npm run dev                   # http://localhost:5173

Login/Register:
 - Use the Register tab to create your first user, then login.

Approve Quest Submissions (teacher):
 - For demo, quest approvals can be done via POST /api/quests/:id/review with { userQuestId, status:'approved' } using a tool like Postman (or add a simple teacher UI later).

Deploy:
 - Frontend on Vercel (set VITE_API_URL to your backend URL).
 - Backend on Render/Railway (Node 18+). Set env:
     PORT=4000
     CLIENT_ORIGIN=https://your-vercel-domain.vercel.app
     JWT_SECRET=your-secret
     DB_DIR=/opt/render/project/data   # Render persistent disk path (or /data on Railway)
   Start command: node server.js
   Run seed once after first deploy.

Switch DB later:
 - Keep API unchanged. Replace better-sqlite3 with MongoDB or PostgreSQL client in db.js and adapt queries.
