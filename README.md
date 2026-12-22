# CampusKart

A campus-only marketplace for students to buy, sell, donate and request pre-loved items. Built with React, Vite, Express, MongoDB, JWT and Socket.IO.

## Included in this MVP

- College-domain email registration and password login
- Password hashing with bcrypt and JWT sessions
- Sale, free/donation and wanted listings
- Search, category filters, price sorting and listing status management
- Seller dashboard and wishlist
- Cloudinary-backed listing photo uploads (up to five images per listing)
- Threaded buyer/seller inbox with read receipts and Socket.IO live updates
- Seller ratings and written reviews after a sold listing and a buyer/seller conversation
- Responsive marketplace UI, API rate limiting and protected write routes

## Run locally

1. Install Node.js 20+.
2. Create a MongoDB database (local MongoDB or MongoDB Atlas).
3. Copy `.env.example` to `.env`.
4. Set `MONGODB_URI`, a long random `JWT_SECRET`, and your real `COLLEGE_EMAIL_DOMAINS`.
5. Run:

   ```bash
   npm install
   npm run check
   npm run build
   npm run dev
   ```

6. Open http://localhost:5173.

## Deploy on Render

This repository includes a Render Blueprint at `render.yaml`.

1. Create a MongoDB database and copy its connection string.
2. Open the repository in Render and deploy it as a Blueprint.
3. Set the prompted `MONGODB_URI` and `COLLEGE_EMAIL_DOMAINS` values.
4. Render generates `JWT_SECRET` automatically. Keep it private.
5. Wait for the build and deployment to finish, then open the generated `onrender.com` URL.
6. Confirm `/api/health` returns HTTP 200 with `database: connected`.

The Blueprint runs `npm install --include=dev && npm run check && npm run build`, starts with `npm start`, and uses `/api/health` as its health check. The app serves the built React frontend and API from the same service, so a separate frontend deployment is not needed. Render's free web services can spin down after inactivity.

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `MONGODB_URI` | Yes | MongoDB connection string |
| `JWT_SECRET` | Yes | Secret used to sign login tokens |
| `COLLEGE_EMAIL_DOMAINS` | Yes | Comma-separated exact college email domains |
| `NODE_ENV` | Production | Set to `production` on Render |
| `PORT` | No | Supplied by Render; defaults to 5000 locally |
| `CLIENT_URL` | No | Optional allowed frontend origins if frontend is hosted separately |

## MVP limitations before a public campus launch

- There is deliberately no OTP flow. College-domain matching is not proof of email ownership; keep the marketplace limited to trusted campus members.
- Confirm the actual institutional email domains before deployment; do not assume the example domains are correct.
- Configure all three Cloudinary environment variables before using photo uploads.
- Seller reviews require a listing to be marked sold and a buyer/seller message history. One review is allowed per buyer per listing.
- Reporting and moderation workflows are still not implemented.
- Payments are intentionally excluded. Arrange exchanges directly and meet in a public campus location.

## Scripts

- `npm run dev` — run the API and Vite development server
- `npm run check` — check server JavaScript syntax
- `npm run build` — build the React frontend
- `npm start` — start the production Express server
