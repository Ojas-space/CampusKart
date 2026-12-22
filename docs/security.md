# Security notes

- Store only bcrypt password hashes; never log passwords or JWTs.
- Set a long, unique JWT_SECRET in the hosting provider's secret environment.
- Keep MongoDB credentials out of Git.
- Configure exact institution email domains; domain matching alone does not prove mailbox ownership.
- Add email verification before describing accounts as verified students.
- Validate and limit user-generated text, image URLs and message length.
- Keep marketplace exchanges in public campus locations and avoid collecting unnecessary personal information.
- Add report handling, moderation and abuse-rate limits before opening the service broadly.
- Restrict CORS to the deployed frontend origin.
- Back up the database and test restoration.
