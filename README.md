# SmartCampus – Lost & Found Management Platform

SmartCampus is a web application for reporting and browsing lost and found
belongings in a campus community. It brings item details and reporter
information together so users can browse active reports, share a lost or found
item, and review their own submissions.

## The problem

Lost property is often reported through disconnected channels, making it hard
for the person who found an item to reach its owner. SmartCampus provides a
central board for active lost and found reports, with account-based reporting
and a private view of each user's submissions.

## Features

- **Registration and login:** Create an account with a name, email, and
  password, then sign in to access reporting features.
- **Authentication:** Protected actions use a signed bearer token. The frontend
  keeps the current session in browser `sessionStorage`.
- **Lost and found reporting:** Submit an item type, title, description,
  category, location, and date. An image is optional.
- **Item browsing:** Browse active lost and found reports without signing in.
- **Item details:** View an active report's details and reporter name. Owners
  can also view their own claimed or resolved report.
- **My Reports:** Signed-in users can review the reports they submitted.
- **Optional image integration:** The backend accepts one JPEG, PNG, or WebP
  image (up to 5 MB) and integrates with Cloudinary to store it.

## Technology stack

| Area | Technologies |
| --- | --- |
| Frontend | React 19, Vite, React Router |
| Backend | Node.js, Express 5 |
| Data | MongoDB (configured by connection URI), Mongoose |
| Authentication | JSON Web Tokens (`jsonwebtoken`), `bcryptjs` |
| Validation and uploads | `express-validator`, Multer |
| Image storage | Cloudinary |

## Architecture

The React single-page application calls the Express API under `/api`. The
backend validates requests, applies authentication where required, and stores
users and item reports through Mongoose. Item photos are processed in memory
by Multer and, when configured, uploaded to Cloudinary. MongoDB and Cloudinary
are external services configured through backend environment variables.

```text
SmartCampus/
├── backend/
│   ├── config/          # MongoDB and Cloudinary configuration
│   ├── controllers/     # Authentication and item request handlers
│   ├── middleware/      # JWT auth, upload, validation, and error handling
│   ├── models/          # Mongoose User and Item models
│   ├── routes/          # Health, auth, and item API routes
│   ├── test/            # Node.js built-in test suite
│   ├── utils/           # JWT and Cloudinary upload helpers
│   ├── .env.example     # Backend configuration template
│   ├── package.json
│   └── server.js
└── frontend/
    ├── src/
    │   ├── api/         # API client and item API functions
    │   ├── components/  # Shared forms, cards, and route protection
    │   ├── context/     # Authentication context and hook
    │   └── pages/       # Home, auth, browse, report, and detail pages
    ├── .env.example     # Frontend configuration template
    ├── package.json
    └── vite.config.js
```

## Prerequisites

- Node.js and npm
- A MongoDB database and a MongoDB connection URI
- Cloudinary account credentials only if you want to enable image uploads

The backend defaults to port `5001`. The frontend's example configuration
expects its API at `http://localhost:5001/api`.

## Installation and configuration

Install dependencies separately in each application:

```bash
cd backend
npm install
cp .env.example .env
```

Edit `backend/.env` and set `MONGODB_URI` to your database connection string
and `JWT_SECRET` to a strong, private random value. Do not commit `.env` or
share real credentials.

Cloudinary is optional for reports without an image. To use image uploads, set
`CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` in
`backend/.env`. These values are not included in the example file.

In another terminal:

```bash
cd frontend
npm install
cp .env.example .env
```

`frontend/.env.example` defines `VITE_API_BASE_URL`, which defaults to
`http://localhost:5001/api`. Change it if the backend is listening at a
different address. Vite exposes `VITE_` variables to frontend code; do not put
secrets in frontend environment variables.

The variable names above are taken from the checked-in `.env.example` files
and backend configuration. No real credentials are required in this
documentation.

## Run locally

Start the backend from the `backend` directory:

```bash
npm run dev
```

For a non-watch run, use `npm start`. The backend connects to MongoDB before it
starts listening; startup fails if the database connection cannot be
established. The default port is `5001` and can be overridden with `PORT`.

Start the frontend from the `frontend` directory in a separate terminal:

```bash
npm run dev
```

Open the local URL printed by Vite. The frontend requires the backend API to be
available at the configured `VITE_API_BASE_URL`.

## Frontend routes

| Path | Access | Purpose |
| --- | --- | --- |
| `/` | Signed in | Home page and links to reporting, browsing, and My Reports |
| `/register` | Public | Create an account |
| `/login` | Public | Sign in |
| `/items` | Public | Browse active item reports |
| `/items/:id` | Public; see access rules | View item details |
| `/report/lost` | Signed in | Report a lost item |
| `/report/found` | Signed in | Report a found item |
| `/my-items` | Signed in | View the current user's reports |

Unknown frontend paths redirect to `/`.

## API

All endpoints are under `/api`. JSON request bodies use
`Content-Type: application/json`. Authenticated requests use
`Authorization: Bearer <token>`. Successful API responses use JSON; errors
include a message, and validation errors may include field-level details.

| Method | Endpoint | Authentication | Request and behavior |
| --- | --- | --- | --- |
| `GET` | `/health` | None | Health response with application name and running status. |
| `POST` | `/auth/register` | None | JSON body: `name`, `email`, `password`. Name is required and at most 100 characters; email must be valid; password must be 8–128 characters and no more than 72 UTF-8 bytes. |
| `POST` | `/auth/login` | None | JSON body: `email`, `password`. Password input is validated to 8–128 characters. |
| `GET` | `/items` | None | Returns active reports, sorted by item date and creation date. |
| `GET` | `/items/:id` | Optional | Returns an active report publicly. A valid bearer token is optional; the owner may also view their own claimed or resolved report. |
| `GET` | `/items/mine` | Bearer token | Returns reports belonging to the authenticated user. |
| `POST` | `/items` | Bearer token | `multipart/form-data` with fields described below; creates a report. |

The item creation form fields are:

| Field | Type | Constraints |
| --- | --- | --- |
| `title` | Text | Required; up to 120 characters |
| `description` | Text | Required; up to 2,000 characters |
| `category` | Text | Required; up to 80 characters |
| `itemType` | Text | Required; `lost` or `found` |
| `location` | Text | Required; up to 200 characters |
| `dateLostOrFound` | Text | Required; strict ISO 8601 date |
| `image` | File | Optional; one JPEG, PNG, or WebP image up to 5 MB |

For multipart requests, let the HTTP client set the multipart `Content-Type`
and boundary. The upload field name is `image`.

`GET /items/:id` returns `400` for an invalid ID and `404` when a report is
missing or not visible to the caller. Non-owners cannot view claimed or
resolved reports; the API does not expose a route to change report status.

## Security and validation

- Passwords are hashed with `bcryptjs` using a work factor of 12. The password
  field is excluded from normal user queries and removed from JSON output.
- JWTs are signed with `JWT_SECRET`, contain the user ID as `sub`, and expire
  after one day. Protected API routes require a valid bearer token.
- Registration and login are rate limited separately to 5 and 10 attempts per
  IP address per 15-minute window.
- Request fields are validated and normalized with `express-validator`;
  Mongoose schemas also enforce required fields, lengths, and item/status
  enumerations.
- Item creation assigns the reporter from the authenticated user rather than
  accepting a client-supplied owner. My Reports queries only that user's
  reports.
- Multer accepts one file, checks its declared MIME type, and enforces a 5 MB
  limit. The Cloudinary upload helper also checks supported image signatures
  before forwarding the file.
- Public item details expose active reports. Claimed and resolved reports are
  hidden from non-owners.

## Tests

Run the backend tests from the project root:

```bash
node --test
```

The suite uses Node.js's built-in test runner and covers JWT authentication,
registration/login validation and rate limits, item model constraints, item
route authentication and visibility rules, upload signature validation, and
safe handling of unknown API routes. The current checked-in suite contains 21
tests across `backend/test/`; it does not report a code-coverage percentage.

Frontend scripts are defined in `frontend/package.json`:

```bash
npm --prefix frontend run lint
npm --prefix frontend run build
```

## Known limitations and configuration notes

- Cloudinary integration is implemented, but real image uploads have **not
  been manually verified** against a live Cloudinary account. Configure the
  three Cloudinary environment variables before trying an image upload.
- MongoDB must be reachable through `MONGODB_URI` for the backend to start.
  The application uses the configured URI; the example shows a MongoDB Atlas
  connection string format.
- Item reports can be created and viewed, but the API currently has no edit,
  delete, claim, or resolve operation. The model contains status values, but
  those statuses cannot be changed through the documented API.
- There is no admin interface or admin API in the implemented routes.
- The project documentation describes local development commands; it does not
  claim a deployment target or deployed environment.

ScreenShorts:-
  https://drive.google.com/drive/folders/1TLZ1KcyaoJ8UQAMkhGyjJiFyUF9QjM0w
