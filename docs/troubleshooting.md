# Troubleshooting

## API reports database unavailable
Check MONGODB_URI, Atlas network access and database-user permissions.

## Registration rejects a college address
Check the exact domain in COLLEGE_EMAIL_DOMAINS. Include domains only, comma-separated.

## Frontend cannot reach the API locally
Run npm run dev so Vite's /api proxy can reach the Express server on port 5000.

## Render shows a blank page
Check the build logs and confirm npm run build succeeds. Confirm the service root is the repository root.

## Login fails after deployment
Confirm JWT_SECRET is stable between restarts and that the browser is using the deployed origin.
