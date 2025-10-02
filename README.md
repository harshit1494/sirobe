# Clinical Trial Analytics API (Backend)

Tech: Node.js, Express, MongoDB (Mongoose)

Endpoints:
- GET /api/analytics/locations
- GET /api/analytics/demographics
- GET /api/analytics/trials-per-city?top=10

Setup:
1. Copy `.env.example` to `.env` and set MONGODB_URI, FRONTEND_URL, PORT.
2. Install deps: `npm install`
3. Seed database with your provided dataset: `npm run seed`
4. Start server: `npm run dev` (default http://localhost:5000)

Indexes are created for faster aggregation on `country`, `city`, `sex`, and `facility`.
