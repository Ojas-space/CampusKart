# Environment variables

| Name | Required | Purpose |
| --- | --- | --- |
| PORT | No | HTTP port; host usually provides it |
| NODE_ENV | No | Set production when deployed |
| MONGODB_URI | Yes | MongoDB connection string |
| JWT_SECRET | Yes | Secret used to sign sessions |
| COLLEGE_EMAIL_DOMAINS | Recommended | Comma-separated allowed domains |
| CLIENT_URL | Recommended | Allowed frontend origin(s) |

Never add real values to this document or commit a populated .env file.
