# Deployment checklist

## Before deploy
- [ ] Create a MongoDB Atlas database and a least-privilege database user.
- [ ] Allow network access from the selected host.
- [ ] Set a unique JWT_SECRET.
- [ ] Confirm the exact college email domains.
- [ ] Set CLIENT_URL to the production origin.
- [ ] Review CORS and environment variables.

## After deploy
- [ ] Open /api/health.
- [ ] Register a test account.
- [ ] Create and edit a test listing.
- [ ] Test search, wishlist and sold status.
- [ ] Test buyer/seller messaging.
- [ ] Check browser console and hosting logs.
- [ ] Remove test data and confirm database backups.
