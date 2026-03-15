# Full-Stack Learning Management System (LMS)

A modern, sequential LMS platform built with Next.js 14 and Express.

## Architecture

- **Frontend**: Next.js 14 (App Router), Tailwind CSS, Zustand (State), Axios (API Client with Interceptors), YouTube IFrame API.
- **Backend**: Node.js, Express, JWT Authentication, SQLite (for local development/portability).
- **Features**: 
  - Sequential Learning: Lessons unlock only after the previous one is completed.
  - Progress Tracking: Resumes video from last watched position.
  - Automatic Next Lesson navigation.
  - Secure Auth: HTTP-only Refresh Tokens, JWT Access Tokens.

## Project Structure

- `backend/`: Express server, SQLite database, JWT auth modules.
- `frontend/`: Next.js application, Zustand stores, Tailwind components.

## How to Run

1. **Install Dependencies**:
   - Backend: `cd backend && npm install`
   - Frontend: `cd frontend && npm install`

2. **Setup Database**:
   - `cd backend && node init-db.js`
   - `cd backend && node seed.js` (to add the mock Next.js course)

3. **Start Services**:
   - Backend: `cd backend && node index.js` (runs on port 5000)
   - Frontend: `cd frontend && npm run dev` (runs on port 3000)

## Sequential Learning Logic
The backend returns a `tree` of sections and videos. Each video has an `unlocked` property. A video is unlocked if:
1. It is the first video in the course.
2. The immediately preceding video is marked as `is_completed`.

Progress is synced to the backend every 5 seconds during playback and once more when the video ends.
