# AquaTrace Backend

A beginner-friendly Express and MongoDB backend for AquaTrace, a community-integrated groundwater monitoring platform.

## Architecture

- `server.js`: application entry point; loads environment variables, connects MongoDB, starts the server.
- `index.js`: configures Express middleware and mounts API route files.
- `models/`: four MongoDB collections: User, Station, Post and Report.
- `controllers/`: request handling and application logic.
- `routes/`: API endpoint definitions.
- `middleware/`: JWT authentication, admin authorization, image upload and error handling.
- `config/db.js`: MongoDB connection.

## 1. Install dependencies

Open a terminal in this folder and run:

```bash
npm install
```

## 2. Configure environment variables

Copy `.env.example` to a new file named `.env`, then set your MongoDB connection string and a private JWT secret.

Example for local MongoDB:

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/aquatrace
JWT_SECRET=use_a_long_random_secret_here
CLIENT_URL=http://localhost:5173
```

For MongoDB Atlas, replace `MONGO_URI` with your Atlas connection string. Do not share or commit `.env`.

## 3. Run

```bash
npm start
```

The package script uses `nodemon server.js`, matching the requested setup. If nodemon is not installed, install it with `npm install nodemon`, or run `npm run serve` to use Node directly.

Check `http://localhost:5000/`. Expected response:

```json
{ "message": "AquaTrace API is running" }
```

## Authentication

Register a normal user:

`POST /api/auth/register`

```json
{
  "name": "Demo User",
  "email": "demo@example.com",
  "password": "password123"
}
```

Login:

`POST /api/auth/login`

```json
{
  "email": "demo@example.com",
  "password": "password123"
}
```

Use the returned token in protected requests:

`Authorization: Bearer YOUR_TOKEN`

Public registration always creates a `user` role. Do not add a public role selector. Create the first admin securely by registering a user and changing that user's role to `admin` directly in your own MongoDB database, or by implementing a protected admin-creation process later.

## API endpoints

### Authentication — `/api/auth`

| Method | Endpoint | Access |
|---|---|---|
| POST | `/register` | Public |
| POST | `/login` | Public |
| GET | `/profile` | Logged-in user |

### Stations — `/api/stations`

| Method | Endpoint | Access |
|---|---|---|
| GET | `/` | User/Admin |
| GET | `/:id` | User/Admin |
| GET | `/:id/readings` | User/Admin |
| GET | `/:id/trends` | User/Admin |
| POST | `/` | Admin |
| PUT | `/:id` | Admin |
| DELETE | `/:id` | Admin |
| POST | `/:id/readings` | Admin |

Station example:

```json
{
  "stationName": "Coimbatore Central Station",
  "location": "Gandhipuram",
  "district": "Coimbatore",
  "latitude": 11.0168,
  "longitude": 76.9558,
  "stationType": "Observation Well",
  "status": "Active"
}
```

Reading example:

```json
{
  "waterLevel": 15.5,
  "rainfall": 24,
  "recordedAt": "2026-12-20T00:00:00.000Z"
}
```

Water level is represented in metres below ground level (m bgl). A higher number means the water level is deeper below the surface. The trend endpoint uses a simple first-versus-latest comparison and is not a scientifically validated assessment.

### Community posts — `/api/posts`

All endpoints require login.

| Method | Endpoint | Access |
|---|---|---|
| GET | `/` | User/Admin |
| GET | `/:id` | User/Admin |
| POST | `/` | User/Admin |
| PUT | `/:id` | Owner/Admin |
| DELETE | `/:id` | Owner/Admin |
| PUT | `/:id/like` | User/Admin |
| POST | `/:id/comments` | User/Admin |
| DELETE | `/:id/comments/:commentId` | Comment owner/Admin |
| PUT | `/:id/moderation` | Admin |

For post creation with an image, use `multipart/form-data` with fields `title`, `content`, `category` and optional file field `image`. Without an image, JSON is also accepted.

### Reports — `/api/reports`

| Method | Endpoint | Access |
|---|---|---|
| POST | `/` | User |
| GET | `/my` | User |
| GET | `/:id` | Owner/Admin |
| DELETE | `/:id` | Owner; pending only |
| GET | `/` | Admin |
| PUT | `/:id/status` | Admin |
| PUT | `/:id/response` | Admin |

Create report example:

```json
{
  "reportType": "Water Issue",
  "title": "Borewell water availability reduced",
  "description": "Water availability has reduced in our street.",
  "location": "Peelamedu, Coimbatore"
}
```

`reportType` must be `Water Issue` or `Location Suggestion`. For reports with an image, use `multipart/form-data` and file field `image`.

## Notes and project-scope choices

- The project uses four collections only.
- Groundwater readings are embedded inside each Station document.
- Comments and likes are embedded inside each Post document.
- Water issues and location suggestions share the Report collection and are distinguished by `reportType`.
- Admin announcements can be created as posts with category `Official Announcement`.
- Uploaded images are stored locally in `uploads/`. This is suitable for local development. For production hosting, use persistent storage or a cloud image service because local deployment files may not persist.
- This is a college-level prototype. Use sample groundwater readings unless you have verified real data. Do not describe sample trend calculations as official groundwater measurements or validated recharge predictions.
- The first admin role must be assigned securely by the project owner; never let public registration choose the admin role.
