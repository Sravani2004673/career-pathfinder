## MySQL Backend Setup

1. Create `.env` in `web-app/` from `.env.example`.
2. Ensure MySQL is running and DB credentials in `.env` are correct.
3. Create DB/tables:
   - Option A: run `server/schema.sql` manually in MySQL.
   - Option B: start server; it auto-creates tables in `DB_NAME`.
4. Install dependencies:
   - `npm install`
5. Start API:
   - `npm run server`
6. Start frontend:
   - `npm run dev`

API base URL for frontend is read from `VITE_API_BASE_URL`.
