# EventHive – Event & Ticket Booking Platform

A modular RESTful backend API for managing community events, ticket bookings, seat inventory, and role-based access control.

## Project Overview

**EventHive** is a backend application that allows users to discover events, book tickets, manage their own bookings, and organize events based on their assigned roles.

The platform supports two user roles:

- **Attendee:** Browse events, book tickets, view booking history, and cancel their own bookings.
- **Organizer:** Manage their own events and use attendee-level features, except booking their own events.

The application uses PostgreSQL for data persistence and JWT-based authentication for securing protected endpoints.

## Project Information

| Item             | Details                                        |
| ---------------- | ---------------------------------------------- |
| Project Name     | EventHive                                      |
| Assignment       | Assignment 2 – Event & Ticket Booking Platform |
| Backend          | Node.js, Express.js                            |
| Language         | TypeScript                                     |
| Database         | PostgreSQL                                     |
| Database Driver  | node-postgres (`pg`)                           |
| Authentication   | JSON Web Token (JWT)                           |
| Password Hashing | bcrypt                                         |
| Validation       | Zod (if implemented)                           |
| Architecture     | Feature-based Layered Architecture             |

## Technology Stack

- Node.js (LTS 22.x or 24.x)
- TypeScript
- Express.js 5
- PostgreSQL
- `pg` – PostgreSQL connection pool
- `bcrypt` – Password hashing
- `jsonwebtoken` – JWT authentication
- Zod – Request validation (if implemented)

## Architecture

The project follows a feature-based layered architecture:

**Route → Controller → Service → Repository**

| Layer        | Responsibility                                             |
| ------------ | ---------------------------------------------------------- |
| Routes       | Define API endpoints and attach middleware                 |
| Controllers  | Handle HTTP requests and responses                         |
| Services     | Implement business logic and coordinate operations         |
| Repositories | Execute database queries using parameterized SQL           |
| Middleware   | Authentication, validation, and centralized error handling |
| Config       | Database connection and environment configuration          |
| Utils        | Reusable application utilities and custom errors           |

All SQL queries are handled exclusively in the repository layer.

## Project Structure

```text
eventhive/
│
├── README.md
├── package.json
├── tsconfig.json
├── .env
├── .env.example
├── .gitignore
│
└── src/
    ├── app.ts
    ├── server.ts
    │
    │
    ├── config/
    │   ├── db.ts
    │   └── env.ts
    │
    ├── middleware/
    │   ├── auth.middleware.ts
    │   │
    │   └── globalErrorHandler.ts
    │
    ├── types/
    │   └── express.d.ts
    │
    ├── utils/
    │   └── app-error.ts
    │
    └── modules/
        ├── auth/
        │   ├── auth.routes.ts
        │   ├── auth.controller.ts
        │   ├── auth.service.ts
        │   └── auth.repository.ts
        │
        ├── event/
        │   ├── event.routes.ts
        │   ├── event.controller.ts
        │   ├── event.service.ts
        │   └── event.repository.ts
        │
        └── booking/
            ├── booking.routes.ts
            ├── booking.controller.ts
            ├── booking.service.ts
            └── booking.repository.ts
```

## Database Design

The application uses three main PostgreSQL tables.

### 1. Users

Stores registered user information.

Main fields:

- `id`
- `name`
- `email`
- `password`
- `role`
- `created_at`
- `updated_at`

### 2. Events

Stores event information and ticket inventory.

Main fields:

- `id`
- `title`
- `description`
- `category`
- `date`
- `location`
- `total_seats`
- `available_seats`
- `price`
- `organizer_id`
- `created_at`
- `updated_at`

### 3. Bookings

Stores ticket booking information.

Main fields:

- `id`
- `attendee_id`
- `event_id`
- `tickets_booked`
- `total_price`
- `status`
- `created_at`
- `updated_at`

Database initialization and table creation are handled through `src/db/index.ts`.

The database schema enforces appropriate primary keys, foreign keys, unique constraints, check constraints, and default values.

## Environment Variables

Create a `.env` file in the project root.

```env
PORT=5000
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=7d
```

An example environment file is provided as `.env.example`.

**Important:** Never commit your actual `.env` file or expose database credentials and JWT secrets publicly.

## Installation & Setup

### Prerequisites

- Node.js 22.x or 24.x
- PostgreSQL
- npm

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd eventhive
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create `.env` using `.env.example` as a reference and provide your PostgreSQL connection string and JWT secret.

### 4. Start the Application

Development:

```bash
npm run dev
```

Build:

```bash
npm run build
```

Production:

```bash
npm start
```

Check `package.json` for the actual available scripts.

## API Documentation

**Base URL:**

```text
/api/v1
```

### Authentication APIs

| Method | Endpoint       | Access | Description           |
| ------ | -------------- | ------ | --------------------- |
| POST   | `/auth/signup` | Public | Register a new user   |
| POST   | `/auth/login`  | Public | Login and receive JWT |

### Event APIs

| Method | Endpoint      | Access      | Description             |
| ------ | ------------- | ----------- | ----------------------- |
| POST   | `/events`     | Organizer   | Create an event         |
| GET    | `/events`     | Public      | Retrieve all events     |
| GET    | `/events/:id` | Public      | Retrieve a single event |
| PATCH  | `/events/:id` | Event Owner | Update an event         |
| DELETE | `/events/:id` | Event Owner | Delete an event         |

### Booking APIs

| Method | Endpoint               | Access              | Description                  |
| ------ | ---------------------- | ------------------- | ---------------------------- |
| POST   | `/bookings`            | Authenticated Users | Book event tickets           |
| GET    | `/bookings`            | Authenticated Users | Retrieve own booking history |
| PATCH  | `/bookings/:id/cancel` | Booking Owner       | Cancel a booking             |

## Authentication & Authorization

EventHive uses JWT-based authentication.

After successful login, the API returns a JWT containing:

```json
{
  "id": 1,
  "role": "attendee"
}
```

Protected endpoints require an authorization token in the request header.

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

The API also accepts a plain JWT token in the Authorization header, as required by the assignment.

Role-based authorization ensures that users can access only the operations permitted for their roles.

## Booking & Inventory Management

The booking system maintains event seat availability.

When a booking is successful:

1. The event is checked.
2. The requested ticket quantity is validated.
3. The total price is calculated using the event price.
4. Available seats are reduced.
5. A confirmed booking is created.

When a booking is cancelled:

1. Booking ownership and status are verified.
2. The booking status changes to `cancelled`.
3. The previously booked seats are restored.

### Database Transactions & Concurrency

Booking and cancellation operations use PostgreSQL transactions through a dedicated `pg` client.

Transaction operations include:

- `pool.connect()`
- `BEGIN`
- `SELECT ... FOR UPDATE`
- `UPDATE`
- `INSERT`
- `COMMIT`
- `ROLLBACK`
- `client.release()`

Row-level locking protects seat inventory from concurrent booking requests and prevents the same booking from restoring seats more than once during concurrent cancellation attempts.

## Error Handling

The application uses centralized error handling with a custom `AppError` class.

Standard HTTP status codes:

| Status | Description                       |
| ------ | --------------------------------- |
| 200    | Successful operation              |
| 201    | Resource created                  |
| 400    | Validation or business rule error |
| 401    | Unauthorized                      |
| 403    | Forbidden                         |
| 404    | Resource not found                |
| 409    | Conflict                          |
| 500    | Internal server error             |

Standard success response:

```json
{
  "success": true,
  "message": "Operation successful",
  "data": {}
}
```

Standard error response:

```json
{
  "success": false,
  "message": "Validation Error",
  "errors": [
    {
      "field": "tickets_booked",
      "message": "Must be at least 1"
    }
  ]
}
```

Sensitive information, stack traces, and raw database errors are not exposed in API responses.

## Deployment

- **Live API URL:** [EventHive Live API](https://eventhive-roan.vercel.app)
- **GitHub Repository:** [Ashaduzzaman099/eventhive](https://github.com/Ashaduzzaman099/eventhive)

**Interview Video:** [INTERVIEW_VIDEO_URL](https://drive.google.com/file/d/16wZCqLXf5rPPQfFNlwkWy2CZu5fwBRu5/view?usp=sharing)

Deployment platform and database provider:

- Backend: Vercel
- Database: NeonDB

## Testing Checklist

- [ ] User registration and login
- [ ] JWT authentication
- [ ] Role-based access control
- [ ] Event creation and retrieval
- [ ] Event ownership validation
- [ ] Event update and deletion
- [ ] Ticket booking and price calculation
- [ ] Seat availability validation
- [ ] Concurrent booking protection
- [ ] User booking history isolation
- [ ] Booking cancellation
- [ ] Concurrent cancellation protection
- [ ] Seat restoration accuracy
- [ ] Error response validation

## Assignment Compliance

The project is developed according to the EventHive Assignment 2 requirements.

Key implementation rules:

- TypeScript strict mode
- Express.js 5
- PostgreSQL using native `pg` Pool
- Parameterized SQL queries
- No ORM
- Feature-based layered architecture
- Repository-only database queries
- JWT authentication and role-based authorization
- Centralized error handling
- Database transactions for booking operations

---

**EventHive – Event & Ticket Booking Platform**

Developed as part of Assignment 2.
