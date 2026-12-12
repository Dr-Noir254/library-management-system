# Library Management System

## Project Overview

The Library Management System is a full-stack web application designed to simplify library operations and improve access to learning resources. It allows patrons to browse books, maintain reading lists, submit borrowing requests, and reserve study spaces.

Librarians can manage library resources, review borrowing requests, update borrowing statuses, monitor bookings, and oversee library activity through an administration dashboard.

The application was developed using React, NestJS, Prisma ORM, and PostgreSQL.

## Key Features

### Authentication and Authorization
- User registration and login.
- Password hashing using bcrypt.
- JWT-based authentication.
- Role-based access control for Patrons and Librarians.

### Book and Genre Management
- Browse available books and genres.
- Search and filter books.
- View individual book details.
- Librarian-only book and genre management operations.

### Patron Features
- Maintain a personal reading list.
- Submit book borrowing requests.
- View personal borrowing request history and statuses.
- View due dates, return dates, and applicable fines.
- Discover available study spaces.
- Book study spaces and view personal bookings.

### Librarian Administration
- View borrowing requests across the library.
- Approve or cancel borrowing requests.
- Issue approved books.
- Mark borrowed books as returned or overdue.
- View all study-space bookings.
- Monitor library activity through dashboard statistics.

### Advanced Feature: Weekly Study-Space Booking Calendar

The application includes a weekly booking calendar that allows authenticated users to view study-space reservations across a selected seven-day period.

The calendar supports:
- Viewing bookings within a weekly date range.
- Identifying reserved study spaces and time slots.
- Checking existing reservations before booking.
- Preventing overlapping bookings for the same study space.

This feature supports **United Nations Sustainable Development Goal 4 (Quality Education)** by improving access to organized learning and study spaces.

## Technologies Used

### Frontend
- React
- JavaScript
- Vite
- Axios
- React Router DOM
- CSS

### Backend
- NestJS
- TypeScript
- Prisma ORM
- PostgreSQL
- Passport.js
- JWT
- bcrypt
- class-validator

### Database and Hosting
- Neon PostgreSQL

## System Architecture

The application follows a client-server architecture.

1. The React frontend provides the user interface.
2. Axios sends HTTP requests to the NestJS REST API.
3. NestJS handles business logic, authentication, authorization, and validation.
4. Prisma ORM communicates with the PostgreSQL database.
5. JWT tokens protect authenticated endpoints and role-restricted operations.

## Database Schema

The main database models include:

- **User:** Stores user information, including name, email, password, and role.
- **Genre:** Stores book genre information.
- **Book:** Stores book details and references its genre.
- **BorrowRequest:** Records borrowing requests, statuses, due dates, return dates, and fines.
- **Space:** Stores study-space information, including name, description, location, capacity, and availability.
- **Booking:** Records study-space reservations, including user, space, date, start time, end time, and booking status.

The `Role` enum defines:
- `PATRON`
- `LIBRARIAN`

The borrowing workflow uses the following statuses:

`REQUESTED`, `APPROVED`, `BORROWED`, `RETURNED`, `OVERDUE`, and `CANCELLED`.

Booking statuses include:

`PENDING`, `CONFIRMED`, and `CANCELLED`.

## Schema Decisions

The Book model references the Genre model through a `genreId` foreign key instead of embedding genre information directly inside each book record.

This approach was chosen because:

1. **Reduces data duplication:** A genre is stored once, even when multiple books belong to it.
2. **Maintains data consistency:** All books belonging to the same genre reference the same genre record.
3. **Enforces referential integrity:** The foreign key ensures that every book is associated with an existing genre.
4. **Simplifies updates:** Changes to a genre's information can be made in one place without updating every associated book.

The relational design makes the database easier to maintain, query, and expand.

## Project Structure

```text
library-management-system/
â”œâ”€â”€ api/
â”‚   â”œâ”€â”€ prisma/
â”‚   â”œâ”€â”€ src/
â”‚   â”‚   â”œâ”€â”€ admin/
â”‚   â”‚   â”œâ”€â”€ auth/
â”‚   â”‚   â”œâ”€â”€ bookings/
â”‚   â”‚   â”œâ”€â”€ borrow-requests/
â”‚   â”‚   â”œâ”€â”€ books/
â”‚   â”‚   â”œâ”€â”€ genres/
â”‚   â”‚   â”œâ”€â”€ spaces/
â”‚   â”‚   â””â”€â”€ users/
â”‚   â”œâ”€â”€ test/
â”‚   â””â”€â”€ package.json
â”œâ”€â”€ client/
â”‚   â”œâ”€â”€ src/
â”‚   â”‚   â”œâ”€â”€ components/
â”‚   â”‚   â”œâ”€â”€ context/
â”‚   â”‚   â””â”€â”€ pages/
â”‚   â””â”€â”€ package.json
â”œâ”€â”€ docs/
â”‚   â””â”€â”€ postman_collection.json
â”œâ”€â”€ README.md
â””â”€â”€ DEPLOYMENT.md
```

## Prerequisites

Install the following before setting up the application:

- Node.js
- npm
- PostgreSQL database or Neon PostgreSQL account
- Git

## Installation and Setup

Clone the repository:

```bash
git clone https://github.com/Dr-Noir254/library-management-system.git
cd library-management-system
```

### 1. Backend Setup

Navigate to the API directory:

```bash
cd api
npm install
```

Create a `.env` file using `.env.example` as a reference.

Configure the following environment variables:

```env
DATABASE_URL="your-postgresql-connection-string"
DIRECT_URL="your-direct-postgresql-connection-string"
JWT_SECRET="your-secure-jwt-secret"
PORT=3000
```

Do not commit your `.env` file or expose database credentials and JWT secrets.

Apply existing database migrations:

```bash
npx prisma migrate deploy --config ./prisma7.config.ts
```

Generate the Prisma client:

```bash
npx prisma generate --config ./prisma7.config.ts
```

Seed the database:

```bash
npx prisma db seed --config ./prisma7.config.ts
```

The seed script creates sample genres, books, and study spaces.

Start the backend:

```bash
npm run start:dev
```

The API runs at:

`http://localhost:3000`

### 2. Frontend Setup

Open a second terminal and navigate to the client directory:

```bash
cd client
npm install
```

Create a `.env` file in the client directory:

```env
VITE_API_URL=http://localhost:3000
```

Start the frontend:

```bash
npm run dev
```

Open the local URL provided by Vite in your browser.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Register a user |
| POST | `/auth/login` | Authenticate a user |
| GET | `/users/profile` | Get authenticated user profile |
| GET | `/genres` | List genres |
| GET | `/books` | List and search books |
| GET | `/books/:id` | Get book details |
| POST | `/borrow-requests` | Submit borrowing request |
| GET | `/borrow-requests/my-requests` | View personal borrowing requests |
| GET | `/spaces` | List active study spaces |
| POST | `/bookings` | Create study-space booking |
| GET | `/bookings/my-bookings` | View personal bookings |
| GET | `/bookings/calendar` | View weekly booking calendar |
| GET | `/admin/borrow-requests` | View all borrowing requests |
| PATCH | `/admin/borrow-requests/:id` | Update borrowing request status |
| GET | `/admin/bookings` | View all bookings |

Administrative endpoints require librarian authorization. Authenticated endpoints require a valid JWT.

## Borrowing Rules

The borrowing workflow follows controlled status transitions:

- `REQUESTED` â†’ `APPROVED` or `CANCELLED`
- `APPROVED` â†’ `BORROWED` or `CANCELLED`
- `BORROWED` â†’ `RETURNED` or `OVERDUE`
- `OVERDUE` â†’ `RETURNED`

The default borrowing period is 14 days. Late returns incur a fine of KES 10 per overdue day.

## Testing

### Backend Unit Tests

From the `api` directory:

```bash
npm test -- --runInBand
```

### Backend Production Build

```bash
npm run build
```

### Frontend Production Build

From the `client` directory:

```bash
npm run build
```

The backend and frontend should build successfully before deployment.

## API Testing with Postman

The project includes a Postman collection at:

`docs/postman_collection.json`

Import this file into Postman to explore the API endpoints.

The collection covers:
- Authentication
- User profiles
- Genres
- Books
- Study spaces
- Borrow requests
- Bookings
- Librarian administration

Configure the collection variables and provide valid authentication tokens before testing protected endpoints.

## Deployment

Deployment instructions, environment configuration, database migration procedures, and production startup instructions are provided in:

`DEPLOYMENT.md`

## Future Improvements

- Email notifications for borrowing requests and booking confirmations.
- Payment integration for applicable library fees.
- More advanced reporting and analytics.
- Improved accessibility and mobile responsiveness.

## Author

Developed as a PLP Academy Library Management System capstone project.


## Live Deployment

The Library Management System is deployed and accessible online.

| Component | Platform | Live URL |
|---|---|---|
| Frontend | Vercel | https://library-management-system-kohl-one.vercel.app/ |
| Backend API | Render | https://library-management-api-esq1.onrender.com |
| Database | Neon | PostgreSQL |

### Production Verification

The following application workflows have been tested against the deployed system:

- [x] Book catalogue loads successfully.
- [x] User login works.
- [x] Librarian login and dashboard access work.
- [x] Patrons can submit borrowing requests.
- [x] Librarians can approve borrowing requests.
- [x] Librarians can issue books and mark them as returned.
- [x] Study-space bookings work.
- [x] Weekly study-space booking calendar works.
- [x] Backend API connects successfully to the production database.

### Application Screenshots

Screenshots of the deployed application are available in `docs/screenshots/`.

| Screenshot | Description |
|---|---|
| [Homepage](docs/screenshots/01-homepage.png) | Homepage and book catalogue |
| [Book Details](docs/screenshots/02-book-details.png) | Individual book information |
| [Patron Requests](docs/screenshots/03-patron-requests.png) | Patron borrowing requests |
| [Admin Dashboard](docs/screenshots/04-admin-dashboard.png) | Librarian administration dashboard |
| [Borrow Management](docs/screenshots/05-borrow-management.png) | Borrowing request management |
| [Space Booking](docs/screenshots/06-space-booking.png) | Study-space booking interface |
| [Weekly Calendar](docs/screenshots/07-weekly-calendar.png) | Weekly booking calendar |
| [Login](docs/screenshots/08-login.png) | User authentication interface |

### Deployment Documentation

For deployment configuration, environment variables, database migrations and troubleshooting, see [DEPLOYMENT.md](DEPLOYMENT.md).
