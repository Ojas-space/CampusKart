# CampusKart

A campus-only marketplace for students to buy, sell, donate and request pre-loved items. Built with React, Vite, Express, MongoDB, JWT and Socket.IO.

## Features
- College-domain email registration (configure COLLEGE_EMAIL_DOMAINS)
- Password hashing with bcrypt and JWT sessions
- Sale, free/donation and wanted listings
- Categories, text search, price sorting and listing status management
- Seller dashboard, wishlist and buyer/seller messaging API
- Authenticated Socket.IO messaging channel and responsive UI
- API rate limiting and protected write routes

## Local setup
1. Install Node.js 20+ and MongoDB (local or Atlas).
2. Copy .env.example to .env and set MONGODB_URI and a long random JWT_SECRET.
3. Set COLLEGE_EMAIL_DOMAINS to your institution's real email domains, comma-separated.
4. Run npm install, then npm run dev.
5. Open http://localhost:5173.

## Render deployment
Create a Web Service from this repository. Build: npm install && npm run build. Start: npm start. Set NODE_ENV=production, MONGODB_URI, JWT_SECRET, COLLEGE_EMAIL_DOMAINS, and CLIENT_URL to the deployed URL. Render supplies PORT. Check /api/health after deployment.

## Important notes
- ABES domains in the example are placeholders; confirm actual student email domains before launch. Domain matching is not email ownership verification. Add email OTP verification before treating users as verified students.
- Listings currently accept image URLs. A file upload UI and persistent Cloudinary integration are not included in this MVP.
- Payments are intentionally excluded. Arrange exchange and payment directly.
- Ratings, reporting/moderation, and a dedicated chat interface are future milestones.
