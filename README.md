# MediSlot

MediSlot is a medical appointment booking application with a React/Vite frontend and an Express/Mongoose API. Patients can register, browse doctors, book in-person or video appointments, view and filter their bookings, and cancel eligible appointments. Doctor accounts can manage availability and advance appointment statuses.

## Project structure

```text
.
├── backend/
│   ├── config/              # MongoDB connection
│   ├── controllers/         # Auth, doctor, and appointment handlers
│   ├── events/              # Shared appointment event emitter
│   ├── listeners/           # Appointment reminder listener
│   ├── middleware/          # Auth, authorization, validation, logging, errors
│   ├── models/              # User, Doctor, and Appointment schemas
│   ├── routes/              # Versioned API routes
│   ├── seed/                # Doctor and doctor-account seed script
│   ├── utils/               # Shared API utilities
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── api/             # Shared Axios client
│   │   ├── assets/
│   │   ├── components/      # Navigation, protected routes, appointment cards
│   │   ├── context/         # Authentication state
│   │   ├── pages/           # Login, booking, appointments, doctor panel
│   │   ├── App.jsx
│   │   ├── App.css
│   │   └── index.css
│   ├── .env.example
│   └── package.json
└── .gitignore
```

## Requirements

- Node.js and npm (use a Node.js release supported by the installed Vite version).
- MongoDB running locally, or a MongoDB Atlas connection string.

## MongoDB and backend setup

1. Start MongoDB locally, or create an Atlas database and copy its connection URI.
2. In PowerShell, create the backend environment file:

   ```powershell
   cd backend
   Copy-Item .env.example .env
   ```

3. Edit `backend/.env` and set `MONGO_URI`, a private `JWT_SECRET`, and a strong `SEED_DOCTOR_PASSWORD`. The example defaults target the local `medislot` database on port `27017`.
4. Install dependencies and seed the sample doctors and doctor login:

   ```powershell
   npm install
   node seed/seedDoctors.js
   ```

   The seed script is safe to rerun: it updates the four sample doctor records and the doctor account rather than creating duplicates. The demo doctor's email is `doctor@medislot.com`; use the value you configured for `SEED_DOCTOR_PASSWORD`.
5. Start the API:

   ```powershell
   npm start
   ```

   The API listens on `http://localhost:5000` by default. `PORT` can be changed in `backend/.env`.

## Frontend setup

In a second terminal:

```powershell
cd frontend
Copy-Item .env.example .env
npm install
npm run dev
```

The Vite development server prints its local URL (typically `http://localhost:5173`). `VITE_API_URL` in `frontend/.env` should point to the API base URL, by default `http://localhost:5000/api/v1`.
For the local **Fill Demo Doctor Credentials** button, set `VITE_DEMO_DOCTOR_PASSWORD` in `frontend/.env` to the same value as `SEED_DOCTOR_PASSWORD` in `backend/.env`, then restart Vite. This Vite variable is included in client-side code; configure it only for local demos, never as a production secret.

Other useful frontend commands:

```powershell
npm run lint
npm run build
```

## API overview

All API routes are prefixed with `/api/v1`.

| Method | Route | Access |
| --- | --- | --- |
| `POST` | `/auth/register` | Public |
| `POST` | `/auth/login` | Public |
| `GET` | `/doctors` | Public |
| `PATCH` | `/doctors/:id` | Doctor |
| `POST` | `/appointments` | Patient |
| `GET` | `/appointments/my` | Patient |
| `GET` | `/appointments/doctor` | Doctor |
| `PATCH` | `/appointments/:id/cancel` | Authenticated appointment owner |
| `PATCH` | `/appointments/:id/status` | Doctor |

## Richardson Maturity Model

The API reaches **Level 2** of the Richardson Maturity Model.
- It exposes multiple resource URIs such as `/doctors` and `/appointments`, uses `GET`/`POST`/`PATCH`, and returns semantic HTTP statuses including `200`, `201`, `400`, `401`, `403`, and `409`.
- It does not provide HATEOAS hypermedia links, so it does not reach Level 3.

## Task 2: Bundle size before vs. after `React.lazy`

Reference Vite production build output; sizes may vary with dependency or build changes. After lazy loading, the doctor panel is emitted as a separate chunk and is fetched when that route is visited.

| Build | Main JavaScript bundle | Doctor panel chunk |
| --- | ---: | ---: |
| Before `React.lazy` | 335.49 kB (108.35 kB gzip) | Included in main bundle |
| After `React.lazy` | 334.60 kB (108.54 kB gzip) | 2.93 kB (1.17 kB gzip) |

## Task 5: Doctor cache response-time measurements

Fill in these placeholders with three measured `/doctors` cache misses and three hits. Record response times in milliseconds; the endpoint includes an `X-Cache` response header.

| Sample | `MISS` response time (ms) | `HIT` response time (ms) |
| --- | ---: | ---: |
| 1 | TBD | TBD |
| 2 | TBD | TBD |
| 3 | TBD | TBD |
| **Average** | **TBD** | **TBD** |

Interpretation: Compare the averages to quantify the response-time difference between fetching doctors from MongoDB and serving the cached response.

## Task 5 scaling analysis

- With three backend instances behind a load balancer, each in-memory `node-cache` is separate, so updates and expirations can leave other instances serving stale or inconsistent doctor lists.
- The in-process `EventEmitter` is not shared: a restart can lose pending reminders, and events emitted by one instance are invisible to the others; use a persistent queue such as BullMQ or RabbitMQ.
- The application-level `findOne` slot check can race across instances; enforce uniqueness with a MongoDB partial unique compound index on `{ doctorId: 1, date: 1, timeSlot: 1 }` that includes every status except `cancelled` (for example, an `$in` filter over the active statuses).
- Shared Redis caching, a durable message queue, and the database uniqueness constraint remove these in-process coordination dependencies and let API instances remain stateless.

The current application uses in-memory caching and an in-process event emitter; the shared services and partial unique index above are scaling recommendations, not configured components.
