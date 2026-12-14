# SkillBridge — Smart Technical Interview & Skill Gap Analysis Platform

SkillBridge is a full-stack MERN (MongoDB, Express.js, React, Node.js) web application designed to help college students and fresh graduates prepare for technical interviews, identify skill gaps, practice timed quizzes, estimate role readiness, and track their learning roadmap.

---

## Table of Contents

1. [Project Overview & Problem Statement](#project-overview--problem-statement)
2. [Key Features](#key-features)
3. [Technologies Used](#technologies-used)
4. [Architecture Overview](#architecture-overview)
5. [Database Schema Overview](#database-schema-overview)
6. [Installation & Setup Instructions](#installation--setup-instructions)
7. [Environment Variable Configuration](#environment-variable-configuration)
8. [Running the Application](#running-the-application)
9. [Demo Account Instructions](#demo-account-instructions)
10. [API Endpoint Documentation](#api-endpoint-documentation)
11. [Testing Details](#testing-details)
12. [Screenshots](#screenshots)
13. [Known Limitations](#known-limitations)
14. [AI Development Tool Usage Documentation](#ai-development-tool-usage-documentation)

---

## Project Overview & Problem Statement

Many college students and fresh graduates prepare for software engineering interviews without structured feedback. They often solve random questions without knowing:
- Which technical topics are strongest or weakest for their target career role.
- How their topic-wise proficiency translates into overall role preparation.
- Which concrete study tasks they should prioritize next.

**SkillBridge** solves this by combining role-specific timed MCQ assessments, automated topic-level skill gap categorization, weighted job readiness estimation, a personalized learning roadmap, a difficulty-filtered Practice Arena, and MongoDB-backed analytics charts into one cohesive SaaS dashboard.

---

## Key Features

- **Secure Authentication & Session Management**:
  - User registration, login, logout, and session verification (`GET /api/auth/me`).
  - Passwords hashed with `bcryptjs`; JWT stored inside an `HttpOnly` cookie (never stored in `localStorage`).
  - Protected frontend routes and isolated per-user MongoDB records.
- **Personalized Dashboard**:
  - Live summary KPIs (assessments completed, average score, estimated job readiness, learning tasks completed).
  - Weekly activity bar chart, skill proficiency bars, recommended improvements, upcoming tasks, and recent assessment history.
- **Role-Based Skill Assessment Module**:
  - 5 technical career tracks: *Full Stack Developer*, *Frontend Developer*, *Backend Developer*, *Python Developer*, and *Software Tester / QA Engineer*.
  - 12 technical topics with 72 original seeded MCQ questions stored in MongoDB.
  - Timed quiz interface with question navigator palette, Next/Previous navigation, submit confirmation modal, and detailed post-submission explanations.
  - Correct answers and explanations are strictly withheld on question-fetch APIs until after submission.
- **Skill Gap Analysis**:
  - Topic-wise categorization into **Strong (80–100%)**, **Good (60–79%)**, **Needs Improvement (40–59%)**, and **Weak (<40%)**.
  - Interactive Recharts Radar and Bar charts plus tailored topic recommendations.
- **Job Readiness Score**:
  - Configurable role-specific skill weightages (e.g., Full Stack Developer: React.js 25%, JavaScript 20%, Node.js 20%, MongoDB 15%, DSA 10%, SQL/DBMS 10%).
  - Transparent disclaimer clarifying that the score is an estimated preparation benchmark, not a real employer hiring prediction.
- **Personalized Learning Roadmap**:
  - Auto-generate high/medium priority tasks directly from weak assessment topics (`POST /api/tasks/generate`).
  - Create, filter (by status and priority), update status (`Pending`, `In Progress`, `Completed`), and delete tasks.
- **Practice Arena**:
  - Practice individual topics filtered by difficulty (`Easy`, `Medium`, `Hard`, `Mixed`) with countdown timer, explanations, and saved practice history.
- **Progress Analytics & Profile Management**:
  - Chronological assessment trends, topic proficiency comparisons, weekly activity, task status distribution, and score delta tracking.
  - Editable user profile with target role, college, graduation year, and bio.

---

## Technologies Used

### Frontend
- **React 18** with **Vite** (JavaScript `.js` / `.jsx`)
- **React Router DOM v7** for client-side routing and protected routes
- **Axios** with `withCredentials: true` for cookie-authenticated API calls
- **Recharts** for interactive Radar, Bar, Line, and Donut charts
- **Lucide React** for clean UI iconography
- **Plain CSS** (`variables.css` + `global.css`) with a responsive dark-navy sidebar and light SaaS main workspace

### Backend
- **Node.js** & **Express.js**
- **MongoDB** & **Mongoose** ODM
- **JWT (`jsonwebtoken`)** + **`cookie-parser`** for stateless `HttpOnly` cookie & Bearer auth
- **`bcryptjs`** for password hashing
- **`express-validator`** for request body & parameter validation
- **`dotenv`** & **`cors`**

---

## Architecture Overview

```text
skillbridge/
  client/
    src/
      components/     # Reusable UI: Sidebar, Navbar, QuestionCard, Charts, Modals, etc.
      context/        # AuthContext (in-memory session state via /api/auth/me)
      hooks/          # useAuth hook
      layouts/        # DashboardLayout shell
      pages/          # 15 pages covering auth, assessments, gap analysis, roadmap, practice, analytics, profile, 404
      services/       # Configured Axios client
      styles/         # CSS variables & responsive plain CSS design system
      utils/          # Formatters & score tier helpers
      App.jsx
      main.jsx
  server/
    config/           # MongoDB connection (db.js) & role/weight configurations (rolesConfig.js)
    controllers/      # Request handlers separated by domain
    middleware/       # JWT protect guard, validation handler, centralized error handler
    models/           # Mongoose schemas (User, Question, Assessment, LearningTask, PracticeSession)
    routes/           # Modular Express routers
    seed/             # 72 original MCQ questions & idempotent database seeder
    services/         # Shared skill aggregation & readiness calculation logic
    tests/            # Automated Node integration tests against MongoDB
    utils/            # ApiError class & topic recommendation helpers
    server.js
  .env.example
  .gitignore
  README.md
```

---

## Database Schema Overview

1. **Users (`users`)**:
   - `name`, `email` (unique indexed), `password` (bcrypt hash, `select: false`), `targetRole`, `college`, `graduationYear`, `bio`, `timestamps`.
2. **Questions (`questions`)**:
   - `questionText`, `options` (4 strings), `correctOptionIndex` (`select: false`), `explanation` (`select: false`), `topic`, `difficulty` (`Easy | Medium | Hard`), `roles`, compound index on `{ topic: 1, difficulty: 1 }`.
3. **Assessments (`assessments`)**:
   - `user` (ObjectId ref `User`), `role`, `topics`, `totalQuestions`, `correctAnswers`, `scorePercentage`, `timeLimitSeconds`, `timeTakenSeconds`, `answers[]`, `topicBreakdown[]`, index on `{ user: 1, createdAt: -1 }`.
4. **LearningTasks (`learningtasks`)**:
   - `user` (ObjectId ref `User`), `title`, `description`, `topic`, `priority` (`High | Medium | Low`), `dueDate`, `status` (`Pending | In Progress | Completed`), `source` (`manual | recommended`), index on `{ user: 1, status: 1, priority: 1 }`.
5. **PracticeSessions (`practicesessions`)**:
   - `user` (ObjectId ref `User`), `topic`, `difficulty`, `questionCount`, `correctAnswers`, `scorePercentage`, `timeLimitSeconds`, `timeTakenSeconds`, `answers[]`, index on `{ user: 1, createdAt: -1 }`.

---

## Installation & Setup Instructions

### Prerequisites
- **Node.js** v18+ (tested with Node v22.13.0)
- **npm** v9+
- **MongoDB** Community Server (local `mongod` on port `27017` or MongoDB Atlas URI)

### 1. Install Backend Dependencies
```bash
cd server
npm install
```

### 2. Install Frontend Dependencies
```bash
cd ../client
npm install
```

### 3. Configure Environment Variables
Copy `.env.example` to `server/.env` and update values as needed:
```bash
cp .env.example server/.env
```

### 4. Seed the Database (72 Questions + Demo Account)
Make sure MongoDB is running, then run:
```bash
cd server
npm run seed
```

---

## Environment Variable Configuration

See `.env.example` in the project root:

| Variable | Description | Default / Example |
| :--- | :--- | :--- |
| `PORT` | Express server port | `5000` |
| `NODE_ENV` | Environment mode (`development`, `production`, `test`) | `development` |
| `MONGO_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/skillbridge` |
| `JWT_SECRET` | Secret key for signing JWT tokens | Strong random string (32+ chars) |
| `JWT_EXPIRES_IN` | Token expiration lifetime | `7d` |
| `CLIENT_URL` | Allowed CORS origin for React client | `http://localhost:5173` |
| `VITE_API_URL` | Frontend API base path (Vite proxies `/api` in dev) | `/api` |

---

## Running the Application

Open two terminals from the project root:

**Terminal 1 — Start Backend API (`http://localhost:5000`)**
```bash
cd server
npm run dev
```

**Terminal 2 — Start Frontend (`http://localhost:5173`)**
```bash
cd client
npm run dev
```

To create a production build of the frontend:
```bash
cd client
npm run build
```

---

## Demo Account Instructions

After running `npm run seed` inside `server/`:
- **Email**: `demo@skillbridge.dev`
- **Password**: `Demo@1234`

You can also click **"Use Demo Account"** on the Login page to populate these credentials, or register a brand-new student account on `/register` to test empty states and fresh onboarding.

---

## API Endpoint Documentation

All protected routes require a valid JWT cookie (`token`) or `Authorization: Bearer <token>` header.

### Authentication
- `POST /api/auth/register` — Register a new user (`name`, `email`, `password`, optional `targetRole`)
- `POST /api/auth/login` — Authenticate user and set `HttpOnly` JWT cookie
- `POST /api/auth/logout` — Clear authentication cookie
- `GET /api/auth/me` — Return currently authenticated user profile

### Dashboard & Analytics
- `GET /api/dashboard` — Aggregated KPI summary, weekly progress, skill overview, recent assessments, and upcoming tasks
- `GET /api/analytics` — Assessment score trends, topic comparisons, weekly activity, task breakdown, and score delta metrics

### Questions & Assessments
- `GET /api/questions/topics` — Career role configurations, weightages, and question counts per topic/difficulty
- `GET /api/questions` — Query questions filtered by `topic`, `difficulty`, `role` (answers & explanations omitted)
- `GET /api/questions/assessment` — Fetch randomized assessment questions balanced across selected topics (answers & explanations omitted)
- `POST /api/assessments/submit` — Grade submitted answers server-side, persist `Assessment`, and return topic breakdown & explanations
- `GET /api/assessments/history` — List authenticated user's past assessments
- `GET /api/assessments/:id` — Detailed report for a specific assessment (ownership enforced)

### Skill Analysis & Job Readiness
- `GET /api/skills/analysis` — Latest & average topic scores, performance categories, and recommendations
- `GET /api/skills/readiness?role=...&weights=...` — Weighted readiness percentage, strong/improving/weak/unassessed skills, and disclaimer

### Learning Roadmap
- `GET /api/tasks?status=...&priority=...` — List user's tasks with status/priority filters and counts
- `POST /api/tasks` — Create a new learning task
- `POST /api/tasks/generate` — Auto-generate recommended tasks from weak/needs-improvement assessment topics
- `PUT /api/tasks/:id` — Update task fields or status (ownership enforced)
- `DELETE /api/tasks/:id` — Delete a task (ownership enforced)

### Practice Arena
- `POST /api/practice/start` — Fetch randomized practice questions by `topic`, `difficulty`, and `count` (answers omitted)
- `POST /api/practice/submit` — Grade practice quiz, persist `PracticeSession`, and return explanations
- `GET /api/practice/history` — List user's saved practice sessions

### Profile
- `GET /api/profile` — Fetch user profile and activity counts
- `PUT /api/profile` — Update `name`, `targetRole`, `college`, `graduationYear`, and `bio`

---

## Testing Details

### Automated Backend Integration Tests
The backend includes an end-to-end integration test suite (`server/tests/api.test.js`) using Node's native test runner (`node --test`). It tests against a live MongoDB database and verifies:
1. Unauthenticated access rejection (`401`).
2. Registration validation (`400`) and duplicate email protection (`409`).
3. Login and `/api/auth/me` session verification.
4. Question fetching ensuring `correctOptionIndex` and `explanation` are never leaked before submission.
5. Assessment submission, score calculation, topic categorization, and history retrieval.
6. Cross-user authorization isolation (`403` when User B attempts to read User A's assessment or modify User A's task).
7. Skill gap analysis and weighted job readiness calculation.
8. Learning roadmap CRUD, status/priority filtering, and deletion.
9. Practice Arena start, submit, and history persistence.
10. Dashboard, analytics, and profile update endpoints.

Run tests with MongoDB running:
```bash
cd server
npm test
```

### Frontend Build Verification
```bash
cd client
npm run build
```

---

## Screenshots

> Add screenshots of your running application in `docs/screenshots/` when preparing your submission:
> - **Login & Registration**: Split-screen SaaS authentication view
> - **Dashboard**: Summary KPI cards, Weekly Learning Progress chart, and Skill Proficiency bars
> - **Skill Assessment Quiz**: Timed MCQ interface with question number palette
> - **Skill Gap Analysis**: Recharts Radar & Bar charts with Strong/Good/Needs Improvement/Weak cards
> - **Job Readiness**: Configurable skill weightage sliders and readiness score breakdown
> - **Learning Roadmap**: Auto-generated & custom task management with status/priority filters
> - **Progress Analytics**: Multi-chart performance tracking backed by MongoDB

---

## Known Limitations

- **Question Bank Size**: The seed script provides 72 original curated MCQs (6 per topic across 12 topics: 2 Easy, 2 Medium, 2 Hard per topic). In Practice Arena, selecting a single difficulty tier (e.g., Hard) caps available questions per session to the number seeded for that tier (2 questions), whereas `Mixed` provides up to 6 questions per topic.
- **MCQ Format Only**: Assessments evaluate conceptual and code-reading ability via 4-option MCQs rather than live code execution sandboxes.
- **Job Readiness Estimate**: Readiness scores reflect performance on SkillBridge assessments weighted by configurable role priorities and should be treated strictly as a study benchmark.

---

## AI Development Tool Usage Documentation

- **Code0 / Antigravity AI Assistant** was used during development to scaffold the MERN project structure, draft original technical MCQ seed data, structure modular Express controllers/services, implement the responsive plain CSS design system and React pages, and build the automated Node integration test suite.
- All generated backend endpoints, Mongoose schemas, frontend build output, and MongoDB workflows were verified locally by running the database seed script, Vite production build, and Node API integration tests.
