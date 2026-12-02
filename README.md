# Library Management System

## Project Overview

The Library Management System is a backend application developed using NestJS, Prisma ORM, and PostgreSQL. It provides a structured database for managing library users, books, and book genres.

## Technologies Used

- **NestJS** – Backend application framework.
- **TypeScript** – Programming language.
- **Prisma ORM** – Database modeling and management.
- **PostgreSQL** – Relational database.
- **Neon** – Hosted PostgreSQL database.

## Database Schema

The database contains the following main models:

- **User:** Stores user information, including name, email, password, and role.
- **Genre:** Stores book genre information.
- **Book:** Stores book details and references its genre through a foreign key.

The `Role` enum defines two user roles:

- `PATRON`
- `LIBRARIAN`

## Schema Decisions

The Book model references the Genre model through a `genreId` foreign key instead of embedding genre information directly inside each book record.

This approach was chosen because:

1. **Reduces data duplication:** A genre is stored once, even when multiple books belong to it.
2. **Maintains data consistency:** All books belonging to the same genre reference the same genre record.
3. **Enforces referential integrity:** The foreign key ensures that every book is associated with an existing genre.
4. **Simplifies updates:** Changes to a genre's information can be made in one place without updating every associated book.

This relational approach makes the database easier to maintain, query, and expand.

## Database Setup

The project uses a PostgreSQL database hosted on Neon.

To configure the database:

1. Navigate to the `api` directory.
2. Create a `.env` file using `.env.example` as a reference.
3. Set the `DATABASE_URL` to your PostgreSQL connection string.

## Database Migrations and Seeding

Run the following commands from the `api` directory:

```bash
npx prisma migrate dev --name init --config ./prisma7.config.ts
npx prisma generate --config ./prisma7.config.ts
npx prisma db seed --config ./prisma7.config.ts
```

The seed script creates:

- 4 book genres.
- 16 books, with 4 books in each genre.

## Running the Backend

From the `api` directory:

```bash
npm install
npm run start:dev
```

The NestJS application runs in development mode.