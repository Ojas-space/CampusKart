# Architecture

CampusKart is a single-repository full-stack application.

- **Browser:** React 18 and React Router render the marketplace.
- **API:** Express exposes JSON endpoints under /api.
- **Database:** MongoDB stores users, listings and messages through Mongoose.
- **Authentication:** bcrypt hashes passwords; signed JWTs protect private routes.
- **Realtime transport:** Socket.IO is initialized on the same HTTP server.
- **Production hosting:** Express serves the Vite build from client/dist.

## Request flow

The browser sends JSON requests to /api. The authentication middleware verifies the bearer token and loads the account. Route handlers validate ownership before modifying listings. Mongoose persists the resulting documents.

## Deployment boundary

The frontend and API share one origin in production. MongoDB Atlas is external. Do not commit secrets or rely on local filesystem uploads in an ephemeral hosting environment.
