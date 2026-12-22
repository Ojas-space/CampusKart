# Data model

## User
Name, unique normalized email, bcrypt password hash, optional avatar and bio, rating summary and verification flag.

## Listing
Title, description, price, category, condition, up to five image URLs, seller reference, status, listing kind, location and view count.

## Message
Listing reference, sender reference, recipient reference, body, read state and timestamps.

## Wishlist
One document per user, with a unique user reference and an array of listing references.

MongoDB ObjectId references connect marketplace records. Listing deletion and account deletion should be extended with cleanup policies before production scale.
