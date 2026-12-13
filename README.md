# EventEase – Event Ticket Booking System

A full-stack Event Ticket Booking System built using the MERN stack. Users can explore events, book tickets, manage bookings, and cancel reservations. Admins can create and manage events and available seats.

## Features

### User Features
- User registration and login.
- JWT-based authentication.
- Browse upcoming events.
- Search and filter events.
- View event details.
- Book event tickets.
- View personal bookings.
- Cancel bookings.
- Automatic seat restoration after cancellation.

### Admin Features
- Create new events.
- Update existing events.
- Delete events.
- Add available seats.
- Manage event information.

### Booking Rules
- Users cannot book more seats than available.
- Past events cannot be booked.
- Ticket quantity must be at least 1.
- Users can cancel only their own bookings.
- Cancelled bookings restore available seats.
- A booking cannot be cancelled twice.

## Tech Stack

**Frontend**
- React
- Vite
- React Router
- Axios
- CSS

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Token (JWT)

**Testing**
- Jest
- Supertest

## Project Structure

```text
event-ticket-booking-system/
│
├── backend/
│   ├── src/
│   │   ├── models/
│   │   ├── controllers/
│   │   ├── routes/
│   │   ├── middleware/
│   │   ├── app.js
│   │   └── server.js
│   ├── tests/
│   └── package.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── services/
│   │   ├── styles/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
│
└── README.md
```

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Rkhatun123/event-ticket-booking-system.git
cd event-ticket-booking-system
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
MONGODB_TEST_URI=your_test_database_connection_string
JWT_SECRET=your_jwt_secret
```

Start the backend:

```bash
npm run dev
```

Backend runs at:

`http://localhost:5000`

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at:

`http://localhost:5173`

## API Endpoints

Base URL: `http://localhost:5000/api`

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Register a user |
| POST | `/auth/login` | Login |
| GET | `/auth/me` | Get current user |

### Events

| Method | Endpoint | Description |
|---|---|---|
| GET | `/events` | Get upcoming events |
| GET | `/events/search` | Search and filter events |
| GET | `/events/:id` | Get event details |
| POST | `/events` | Create an event (Admin) |
| PUT | `/events/:id` | Update an event (Admin) |
| DELETE | `/events/:id` | Delete an event (Admin) |
| POST | `/events/:id/add-seats` | Add event seats (Admin) |
| POST | `/events/:id/book` | Book tickets |

### Bookings

| Method | Endpoint | Description |
|---|---|---|
| GET | `/bookings/me` | Get logged-in user's bookings |
| POST | `/bookings/:id/cancel` | Cancel a booking |

Protected endpoints require a valid JWT token. Admin endpoints additionally require admin authorization.

## Testing

Backend tests are implemented using Jest and Supertest.

Run backend tests:

```bash
cd backend
npm test
```

### Test Results

- Test Suites: 4 passed
- Tests: 23 passed
- Snapshots: 0
- Frontend production build: Successful

## Frontend Production Build

```bash
cd frontend
npm run build
```

## Security

- Passwords are stored securely using password hashing.
- JWT authentication protects private routes.
- Admin authorization protects event management operations.
- Environment variables are used for sensitive configuration.
- Never commit `.env` files or database credentials.

## My AI Usage

AI tools were used as development assistance during this project.

AI assistance included:
- Understanding project requirements.
- Debugging errors.
- Assistance with backend and frontend implementation.
- Understanding and writing test cases.
- Improving UI styling.
- Preparing project documentation.

All generated code was reviewed, implemented, and tested as part of the development process.

## Author

**Rani Khatoon**

- GitHub: https://github.com/Rkhatun123
- Portfolio: https://frontend-seven-phi-32.vercel.app

---

**EventEase – Event Ticket Booking System**