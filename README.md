# pusing — Job application tracker

A simple single-user job application tracker (MVP).

Stack:
- Backend: Node.js + Express + SQLite
- Frontend: React + Vite

Fields: perusahaan, posisi, tanggal, status, platform, link

Getting started (local):

1) Backend

cd backend
npm install
npm start

This starts the backend on http://localhost:4000

2) Frontend

cd frontend
npm install
npm run dev

This starts the frontend on http://localhost:5173 and talks to the backend.

Notes:
- The backend uses a sqlite file at backend/data/db.sqlite created at first run.
- This is a minimal scaffold; we can extend it (auth, attachments, reminders) on request.
