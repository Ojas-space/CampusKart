# API reference

All request and response bodies use JSON. Private endpoints require Authorization: Bearer <token>.

## Authentication
- POST /api/auth/register
- POST /api/auth/login
- GET /api/auth/me
- PATCH /api/auth/me

## Listings
- GET /api/listings
- GET /api/listings/:id
- POST /api/listings
- GET /api/listings/mine
- PATCH /api/listings/:id
- DELETE /api/listings/:id

## Wishlist
- GET /api/wishlist
- POST /api/wishlist/:id
- DELETE /api/wishlist/:id

## Messaging
- GET /api/messages
- GET /api/messages/:listingId
- POST /api/messages/:listingId

## Health
- GET /api/health
