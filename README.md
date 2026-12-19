# Digital Yatayat: backend

Express 5, MongoDB (Mongoose) and Cloudinary. Sells seats on reputed coach services in Nepal.

## Run
1. `yarn install` (or `npm install`)
2. Copy `.env.example` to `.env` and fill it in
3. `yarn seed` creates your admin account and some sample operators and trips (optional)
4. `yarn dev`  ->  http://localhost:4000  (health check: `/health`)

The sample operators are made-up names. Replace them with real operators from the dashboard before you go live.

## How it works
- **Operator**: a coach company. Logo goes to Cloudinary.
- **Trip**: one departure of one operator on one route, with a price per seat, a seat count and the list of seats already taken. Coach photos go to Cloudinary.
- **Booking**: a passenger reserving seats on a trip. Seats are reserved in a single database step, so the same seat can never be sold twice.
- Payment is recorded as PENDING until an admin marks the ticket as paid in the dashboard (counter or bank transfer). Connect eSewa or Khalti here later.
- All times are stored in UTC. The site shows Nepal time (UTC+05:45).

## API (all under /api)
| Method | Route                    | Who    | Notes |
|--------|--------------------------|--------|-------|
| POST   | /auth/register           | public | sends a verification email |
| POST   | /auth/verify-email       | public | |
| POST   | /auth/login              | public | |
| POST   | /auth/refresh            | token  | |
| GET    | /auth/me                 | login  | |
| GET    | /user                    | admin  | |
| GET    | /operator                | public | active operators |
| GET    | /operator/manage         | admin  | all operators |
| POST   | /operator                | admin  | multipart: name, headOffice, description, image |
| PUT    | /operator/:id            | admin  | multipart |
| DELETE | /operator/:id            | admin  | blocked while it has trips |
| GET    | /trip                    | public | upcoming trips. Query: from, to, date (YYYY-MM-DD), vehicleType, operatorId, featured, limit |
| GET    | /trip/manage             | admin  | all trips |
| GET    | /trip/:id                | public | |
| POST   | /trip                    | admin  | multipart: operatorId, from, to, departure, durationMinutes, price, totalSeats, vehicleType, amenities[], boardingPoint, droppingPoint, description, is_featured, images[] |
| PUT    | /trip/:id                | admin  | same fields, all optional |
| DELETE | /trip/:id                | admin  | blocked once it has bookings |
| POST   | /booking                 | login  | { tripId, seats[], passengerName, phone } |
| GET    | /booking/mine            | login  | |
| GET    | /booking                 | admin  | latest 300 |
| GET    | /booking/stats           | admin  | dashboard numbers |
| GET    | /booking/:id             | owner or admin | |
| PATCH  | /booking/:id/cancel      | owner or admin | owner cannot cancel a paid ticket |
| PATCH  | /booking/:id/paid        | admin  | |

## Deploy
`vercel.json` allows the frontend origin `https://fullstack-batch-5-fe.vercel.app`.
Change it there and in the `corsOptions` list in `src/index.js` to your real frontend address.
# Digital-YataYat-BE
# Digital-YataYat-BE
