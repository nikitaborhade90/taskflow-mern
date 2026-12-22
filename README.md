# TaskFlow

TaskFlow is a personal task workspace for planning work and tracking progress. It provides a board and list view backed by a MongoDB database.

## Features

- Create, edit and delete tasks with confirmation before deletion.
- Move tasks between To do, In progress and Completed.
- Set a priority, description and optional due date.
- Search titles and descriptions and filter by priority.
- View task counts and use the responsive board or list layout.
- Receive validation and API error messages.

## Technology

| Layer | Technology |
| --- | --- |
| Interface | React, Vite, CSS |
| API | Node.js, Express |
| Storage | MongoDB, Mongoose |
| Tests | Node test runner, Supertest, Vitest |

## Architecture

```text
React client → /api/tasks → Express routes → task repository → Mongoose → MongoDB
```

The API validates input before calling the repository. The repository isolates database operations so HTTP behavior can also be tested with an in-memory test double.

```text
client/src/
  components/       Board cards, task dialog and icons
  api.js            HTTP client
  taskUtils.js      Filtering and form helpers
  App.jsx           Workspace state and views
server/src/
  models/           Mongoose schema
  validation/       Request validation
  repositories/     Database operations
  routes/           HTTP endpoints
  app.js            Express application factory
  server.js         Database connection and listener
  seed.js           Optional sample tasks
server/tests/        API and MongoDB integration tests
```

## Prerequisites

- Node.js 22.12 or newer and npm
- A local MongoDB server or a MongoDB Atlas connection string

## Setup

From the repository root, install dependencies.

```sh
npm ci
```

Copy the example environment file. In PowerShell use

```powershell
Copy-Item server/.env.example server/.env
```

On macOS or Linux use `cp server/.env.example server/.env`.

Edit `server/.env` and set `MONGODB_URI` to your connection string. The example uses a local MongoDB instance on port 27017. For Atlas, create a database user and allow your current IP in the network access settings. Keep credentials out of Git.

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/taskflow
CLIENT_ORIGIN=http://127.0.0.1:5173
```

## Run locally

Start MongoDB first, then run the following from the repository root.

```sh
npm run dev
```

Open `http://127.0.0.1:5173`. Vite proxies API requests to `http://127.0.0.1:5000`. The API health endpoint is `/api/health`.

For sample tasks, run `npm run seed -w server` from the root after configuring the database. Seeding inserts six tasks only when the collection is empty.

Use `npm run build` to build the client into `client/dist`. The API can be started separately with `npm start`. To preview the built client while the API is running, use `npm run preview -w client`. The development proxy targets port 5000. If you change the API port, update the proxy in `client/vite.config.js` as well.

## API

| Method | Path | Result |
| --- | --- | --- |
| GET | /api/health | Health status |
| GET | /api/tasks | All tasks, newest first |
| POST | /api/tasks | Create a task, 201 |
| GET | /api/tasks/:id | One task |
| PATCH | /api/tasks/:id | Update supplied fields |
| DELETE | /api/tasks/:id | Delete a task, 204 |

Example request body

```json
{
  "title": "Review onboarding notes",
  "description": "Collect feedback from the team.",
  "status": "todo",
  "priority": "high",
  "dueDate": "2026-12-25"
}
```

Only `title` is required when creating a task. Titles have a 120-character limit and descriptions a 1000-character limit. Status values are `todo`, `in-progress` and `done`. Priority values are `low`, `medium` and `high`. Due dates use a valid YYYY-MM-DD string or null. Invalid input and IDs return 400, missing tasks return 404, and unexpected errors return 500.

## Testing

```sh
npm test
npm run build
```

The default suite exercises HTTP routes using an in-memory repository and tests client utilities. The MongoDB integration test is skipped unless `MONGODB_TEST_URI` is set. To run it against a local server in PowerShell

```powershell
$env:MONGODB_TEST_URI = "mongodb://127.0.0.1:27017"
npm test
Remove-Item Env:\MONGODB_TEST_URI
```

The integration test creates a uniquely named test database and drops that database afterward. Use a MongoDB instance where the test account has permission to create and drop databases.

## Screenshots

The dashboard below uses the optional sample tasks.

![TaskFlow board with six sample tasks](task-board.png)

## AI development experience

The application was developed with Codex assistance. Code0 (CodeZero) was then used in VS Code for four read-only reviews covering API errors, React form accessibility, MongoDB updates and test coverage. The reviews helped identify a whitespace-only form limitation and prompted checks of suggestions that were already covered in the code. Codex assisted with operating CodeZero and verifying its feedback. See [the activity record](docs/code0-activities.md) for the prompts, verification and outcomes.

## Known limitations

- This is a single shared workspace without accounts or access control. Run it locally or add authentication and authorization before exposing it publicly.
- The API returns all tasks and does not paginate.
- The built client is a static artifact. Hosting it in production requires a static host or web server configured to route `/api` to the API.

