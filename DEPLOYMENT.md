# Deployment Guide

## 1. Deployment Overview

The Library Management System uses the following production services:

| Component | Technology | Hosting |
|---|---|---|
| Frontend | React + Vite | Vercel |
| Backend API | NestJS | Render |
| Database | PostgreSQL | Neon |

## 2. Production Database Setup

The application uses Neon PostgreSQL.

1. Create or select a production database in Neon.
2. Obtain the pooled connection string for `DATABASE_URL`.
3. Obtain the direct connection string for `DIRECT_URL`.
4. Keep both connection strings secure.

Do not commit database credentials to GitHub.

## 3. Backend Deployment (Render)

### Create the Web Service

1. Sign in to Render.
2. Select **New → Web Service**.
3. Connect the GitHub repository.
4. Select the `library-management-system` repository.
5. Set the Root Directory to:

   `api`

6. Configure the following commands:

**Build Command**

```bash
npm install && npx prisma generate --config ./prisma7.config.ts && npm run build
```

**Start Command**

```bash
npx prisma migrate deploy --config ./prisma7.config.ts && node dist/src/main.js
```

The startup command applies existing production migrations before starting the compiled NestJS application.

### Configure Environment Variables

Add the following variables in the Render service settings:

| Variable | Value |
|---|---|
| `DATABASE_URL` | Neon pooled PostgreSQL connection string |
| `DIRECT_URL` | Neon direct PostgreSQL connection string |
| `JWT_SECRET` | Strong, private production secret |
| `PORT` | Configured automatically by Render |
| `CLIENT_URL` | Your deployed Vercel frontend URL |
Never use development database credentials in production.

### Verify the API

After deployment:

1. Wait for the Render build and deployment to finish.
2. Open the deployed API URL.
3. Test public endpoints such as `/spaces`, `/genres`, and `/books`.
4. Test authentication and protected endpoints using Postman.

Example:

`https://your-api-service.onrender.com/spaces`

Replace the example hostname with the actual Render service URL.

## 4. Frontend Deployment (Vercel)

### Create the Vercel Project

1. Sign in to Vercel.
2. Select **Add New → Project**.
3. Import the GitHub repository.
4. Configure the project:

| Setting | Value |
|---|---|
| Root Directory | `client` |
| Framework Preset | Vite |
| Build Command | `npm run build` |
| Output Directory | `dist` |

### Configure Environment Variables

Add:

| Variable | Value |
|---|---|
| `VITE_API_URL` | Deployed Render API URL |

Example:

`VITE_API_URL=https://your-api-service.onrender.com`

Do not include a trailing slash unless the application is configured to expect one.

Deploy the frontend and open the generated Vercel URL.

## 5. CORS Configuration

The backend must allow requests from the deployed frontend origin.

Configure the NestJS CORS policy to allow the Vercel production URL and the local development URL where appropriate.

For example, configure the application in `main.ts`:

```typescript
app.enableCors({
  origin: [
    "http://localhost:5173",
    process.env.CLIENT_URL,
  ].filter((origin): origin is string => Boolean(origin)),
  credentials: true,
});
```

Set `CLIENT_URL` in Render to the actual deployed Vercel frontend URL.

Do not use unrestricted CORS in production.

## 6. Database Migrations

Production migrations must use:

```bash
npx prisma migrate deploy --config ./prisma7.config.ts
```

Do not use `prisma migrate dev` against the production database.

The production deployment command applies committed migrations before starting the API.

## 7. Production Verification Checklist

After deploying both services, verify the following:

### Backend
- [ ] API starts successfully.
- [ ] Database connection succeeds.
- [ ] Existing migrations are applied.
- [ ] Public endpoints return valid responses.
- [ ] User registration and login work.
- [ ] JWT-protected endpoints reject unauthenticated requests.
- [ ] Librarian-only endpoints enforce role restrictions.

### Frontend
- [ ] Vercel application loads successfully.
- [ ] Frontend communicates with the deployed API.
- [ ] User registration and login work.
- [ ] Book catalogue and search work.
- [ ] Reading list works.
- [ ] Borrowing requests can be submitted.
- [ ] Study-space bookings work.
- [ ] Weekly booking calendar displays reservations.
- [ ] Librarian dashboard loads and supports borrowing-status updates.

### Security
- [ ] Production environment variables are configured securely.
- [ ] `.env` files are excluded from Git.
- [ ] JWT secret is not exposed in frontend code.
- [ ] CORS allows only intended frontend origins.
- [ ] Production database credentials are not publicly accessible.

## 8. Troubleshooting

**Database connection errors**

- Verify `DATABASE_URL` and `DIRECT_URL`.
- Check that the Neon database is available.
- Confirm the production database allows connections from the hosting environment.

**Frontend cannot communicate with the API**

- Verify `VITE_API_URL`.
- Check the backend CORS configuration.
- Confirm the Render API is running.

**Prisma migration errors**

- Check that migration files are committed.
- Verify the direct database connection.
- Review the Render deployment logs.

**Authentication failures**

- Verify that `JWT_SECRET` is configured.
- Confirm that the frontend sends the Bearer token.
- Check that the token has not expired.

## 9. Deployment Completion

Deployment is complete when the frontend and backend are accessible, the production database is connected, and the core application workflows have been tested successfully.

Record the final production URLs and deployment status in the project documentation.