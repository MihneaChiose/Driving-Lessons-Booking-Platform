# DriveLink — Driving Lessons Booking Platform

**DriveLink** is a full-stack web application designed to simplify driving lesson management and booking. It connects students, driving instructors, and driving schools through a single platform.

Students can explore driving schools, compare available instructors, check lesson availability, and book driving sessions. Instructors can provide their working schedule and vehicle information, while driving-school administrators can review instructor applications, manage their instructor teams, and monitor bookings.

The current implementation focuses on the core booking workflow, account management, and role-based access control.

![DriveLink login screen](./screenshots/login-screen.png)

## ✨ Features

### 🔐 Account Registration and Authentication

DriveLink supports three account roles:

- **Student** — creates an account to find driving schools and book lessons.
- **Instructor** — registers with a driving school and provides professional and vehicle information.
- **School Administrator** — creates and manages a driving-school account.

The application uses JSON Web Tokens (JWT) for authenticated requests and `bcrypt` for password hashing. Access to application pages and backend operations is restricted according to the authenticated account's role.

### 🎓 Student Workspace

Students can discover driving schools and manage their upcoming lessons.

- Browse driving schools and search by **name** or **city**.
- View instructors associated with a selected driving school.
- Check instructor working days, working hours, and vehicle information.
- Filter instructors by **transmission type** (manual or automatic) and minimum vehicle year.
- Select a date and view available time slots.
- Book a driving session lasting **90 minutes**.
- View upcoming bookings and cancel eligible reservations.

![Student school directory and upcoming bookings](./screenshots/student-school-directory.png)

### 📅 Instructor Discovery and Lesson Booking

After selecting a driving school, students can explore its approved instructors and check their availability for a selected date.

Available booking slots are calculated using the instructor's working schedule and existing reservations. Students can select an available slot and confirm the booking through the application.

![Instructor availability and student booking screen](./screenshots/student-instructor-availability.png)

### 🚗 Instructor Workspace

Instructors provide the information needed by students and the driving school during registration:

- Personal and account information.
- Associated driving school.
- Weekly working days and working hours.
- Vehicle model, year, and transmission type.

The instructor dashboard displays the instructor's approval status, school information, working schedule, and bookings made by students. An instructor must be approved by the associated driving school before becoming available for student bookings.

![Instructor dashboard](./screenshots/instructor-dashboard.png)

### 🏫 Driving School Administration

School administrators have a dedicated dashboard for managing their driving school.

The administration area provides three main sections:

- **Requests** — review instructor applications and approve or reject them.
- **Instructors** — view and manage approved instructors associated with the school.
- **Bookings** — view lesson bookings belonging to the driving school.

The dashboard also displays the driving school's information and location.

![Driving school administration dashboard](./screenshots/school-admin-dashboard.png)

### 🔄 Booking Workflow

The main booking lifecycle is:

1. A school administrator creates a driving-school account.
2. An instructor registers and submits a request to join that school.
3. The school administrator reviews the request and approves or rejects the instructor.
4. A student selects a driving school and explores its approved instructors.
5. The student chooses a date and an available time slot, then confirms the booking.
6. The booking becomes visible in the student's upcoming bookings and in the relevant instructor and school administration views.

## 🛠️ Tech Stack

| Component          | Technology                        |
| ------------------ | --------------------------------- |
| Frontend framework | Vue 3                             |
| Frontend language  | TypeScript                        |
| Routing            | Vue Router                        |
| Frontend tooling   | Vite 7                            |
| Backend runtime    | Node.js                           |
| Backend framework  | Express 5                         |
| Database           | SQLite                            |
| Database driver    | `sqlite3`                         |
| Authentication     | JSON Web Tokens (JWT)             |
| Password hashing   | `bcrypt`                          |
| Styling            | CSS                               |
| Development tools  | npm, ESLint, Prettier, Playwright |

## 🧱 Application Architecture

DriveLink follows a client-server architecture with a Vue frontend and an Express REST API.

### Frontend

The frontend is a Vue 3 single-page application written in TypeScript. Vue Router manages navigation between authentication pages and the role-specific workspaces.

The frontend communicates with the backend through HTTP requests. The API base URL is configurable through the `VITE_API_BASE_URL` environment variable.

### Backend

The backend is a Node.js application built with Express. It exposes REST endpoints for authentication, student operations, instructor operations, school administration, and bookings.

The main API route groups are:

| API prefix        | Responsibility                                      |
| ----------------- | --------------------------------------------------- |
| `/api/auth`       | Account registration and login                      |
| `/api/student`    | Student-related operations and instructor discovery |
| `/api/instructor` | Instructor information and bookings                 |
| `/api/school`     | Driving-school administration                       |
| `/api/bookings`   | Creating and cancelling bookings                    |
| `/api/health`     | Backend health check                                |

Protected endpoints use JWT authentication and role-based authorization.

### Database

DriveLink uses SQLite for local data persistence. The database is stored in `backend/drivelink.db` and is created locally when the backend initializes the database connection.

The database file is local development data and is not included in the repository.

## ⚙️ How It Works

The frontend sends API requests to the Express backend. For authenticated operations, it includes the JWT access token in the `Authorization` header.

The backend validates the token, checks the account type and role where required, and performs the requested operation against the SQLite database.

The frontend and backend run as separate Node.js applications, each with its own dependencies and environment configuration.

### Local Development Configuration

The default local configuration is:

| Setting                     | Value                              |
| --------------------------- | ---------------------------------- |
| Backend API                 | `http://localhost:5000`            |
| Backend health check        | `http://localhost:5000/api/health` |
| Frontend development server | `http://localhost:5173`            |
| Database                    | SQLite                             |
| Database file               | `backend/drivelink.db`             |

The backend port can be configured through `PORT` in `backend/.env`. The frontend API address can be configured through `VITE_API_BASE_URL` in `frontend/.env`.

## 🚀 Getting Started

### Prerequisites

Install the following tools:

- **Node.js** `20.19+` or `22.12+`.
- **npm**.
- **Git**.

The project contains two separate Node.js applications: one in `backend/` and another in `frontend/`. Dependencies must be installed independently in both directories.

### 1. Clone the Repository

```bash
git clone https://github.com/MihneaChiose/Driving-Lessons-Booking-Platform.git
cd Driving-Lessons-Booking-Platform
```

### 2. Configure and Start the Backend

Open a terminal in the project directory and navigate to `backend/`:

```powershell
cd backend
Copy-Item .env.example .env
```

On macOS or Linux, use `cp .env.example .env` instead of `Copy-Item`.

Open `backend/.env` and configure the JWT secret:

```env
PORT=5000
JWT_SECRET=replace-with-a-long-random-secret
```

Replace the example secret with a long, random value. Keep the `.env` file local and do not commit it.

Install the backend dependencies:

```bash
npm ci
```

Start the backend server:

```bash
npm run dev
```

The API should now be available at:

```text
http://localhost:5000
```

To verify that the backend is running, open:

```text
http://localhost:5000/api/health
```

Keep this terminal open while using the application.

### 3. Configure and Start the Frontend

Open a **second terminal** in the project directory and navigate to `frontend/`:

```powershell
cd frontend
Copy-Item .env.example .env
```

On macOS or Linux, use `cp .env.example .env` instead.

The frontend environment file should contain:

```env
VITE_API_BASE_URL=http://localhost:5000
```

Install the frontend dependencies:

```bash
npm ci
```

Start the Vite development server:

```bash
npm run dev
```

Vite normally serves the application at:

```text
http://localhost:5173
```

Open the displayed address in your browser. Make sure the backend terminal is still running.

## 🧪 Example Usage

To try the main booking workflow locally:

1. Start the backend and frontend applications.
2. Open DriveLink and create a **School Administrator** account with a driving-school name and location.
3. Register an **Instructor** account and associate it with the newly created driving school. Provide the working schedule and vehicle information.
4. Log in using the school administrator account and approve the instructor's application from the **Requests** section.
5. Create a **Student** account and log in.
6. Browse the available driving schools and select the school created earlier.
7. Explore its approved instructors, choose a date, and select an available time slot.
8. Confirm the booking.
9. Check the booking in the student's upcoming bookings and in the instructor and school administration dashboards.

## 🧰 Useful Scripts

### Frontend

Run these commands from the `frontend/` directory:

| Command            | Description                                                  |
| ------------------ | ------------------------------------------------------------ |
| `npm run dev`      | Starts the Vite development server.                          |
| `npm run build`    | Runs the TypeScript checks and creates the production build. |
| `npm run preview`  | Locally previews the production build.                       |
| `npm run lint`     | Runs ESLint with the configured automatic fixes.             |
| `npm run test:e2e` | Runs the configured Playwright end-to-end test command.      |

### Backend

Run these commands from the `backend/` directory:

| Command       | Description                           |
| ------------- | ------------------------------------- |
| `npm run dev` | Starts the Express API using Nodemon. |

The backend's `npm test` script is currently a placeholder; an automated backend test suite has not yet been configured.

## 📂 Project Structure

```text
Driving-Lessons-Booking-Platform/
│
├── backend/
│   ├── database/          # SQLite database setup
│   ├── routes/            # Authentication, student, instructor,
│   │                      # school, and booking API routes
│   ├── server.js          # Express application entry point
│   └── .env.example       # Backend environment template
│
├── frontend/
│   ├── src/
│   │   ├── router/        # Vue Router configuration and route guards
│   │   ├── services/      # API and authentication services
│   │   └── views/         # Login, registration, and role dashboards
│   └── .env.example       # Frontend environment template
│
├── docs/
│   ├── BACKLOG.md
│   ├── features.md
│   ├── PRODUCT_VISION.md
│   └── USER_STORIES.md
│
├── screenshots/           # Application screenshots used in this README
└── README.md
```

## 📚 Project Documentation

Additional product and planning documentation is available in [`docs/`](docs/):

- [Product Vision](docs/PRODUCT_VISION.md)
- [User Stories](docs/USER_STORIES.md)
- [Product Features](docs/features.md)
- [Product Backlog](docs/BACKLOG.md)

## 🚧 Current Scope and Future Improvements

The current MVP focuses on registration, role-based access, instructor approval, instructor discovery, availability checking, and lesson booking.

The following capabilities are not part of the current implementation and remain potential future enhancements:

- Integrated student-instructor chat.
- Online payments and billing.
- Automated email or in-app notifications and reminders.
- Instructor reviews and ratings.
- Analytics and reporting dashboards.
- Theoretical driving-exam quizzes.
- External calendar integrations.

## 🔒 Development Notes

- Do not commit `node_modules/`, `.env` files, or local SQLite database files.
- Use a strong, private `JWT_SECRET` for local development.
- Use test accounts and sample data when demonstrating the application.
- Keep the backend and frontend environment configuration separate.
