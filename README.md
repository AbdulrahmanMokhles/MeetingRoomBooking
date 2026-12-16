# Meeting Room Booking System

A small full-stack application that lets employees view meeting rooms, inspect a
room's bookings for a chosen day, create bookings without clashes, and cancel
bookings after confirmation.

- **Backend:** ASP.NET Core Web API (.NET 9), EF Core 9, SQLite, Swagger/OpenAPI
- **Frontend:** Angular 18 (standalone components), TypeScript, plain CSS
- **Repository layout:** `API/` (backend solution) and `Client/` (Angular app)

---

## Implemented features

### Backend

- SQLite database created and migrated automatically on startup, seeded with 5 rooms.
- Entities: `Room` and `Booking` with the required fields.
- Request/response DTOs; EF entities are never returned from endpoints.
- Endpoints:
  - `GET /api/rooms`
  - `GET /api/rooms/{id}/bookings?date=YYYY-MM-DD`
  - `POST /api/bookings`
  - `DELETE /api/bookings/{id}`
- Booking rules enforced in `BookingRepo` (`IBooking`):
  - No overlap with an existing booking in the same room.
  - Back-to-back bookings are allowed (e.g. `10:00–11:00` then `11:00–12:00`).
  - `EndTime` must be after `StartTime`.
  - Start and end must be on the same day.
  - Working hours are `08:00–20:00` (inclusive).
  - Maximum duration is 4 hours (inclusive).
  - Bookings cannot start in the past.
- Consistent error payload shape `{ "message": "..." }` for validation, missing
  resources, conflicts, model-binding errors, and unhandled exceptions.
- Global exception handling via `GlobalExceptionHandler`: unexpected exceptions are
  returned in the same `{ message }` shape with a suitable status code
  (`400`, `404`, `408`, `409`, or `500`). The ASP.NET Core exception-handler
  middleware logs the unhandled exception.
- `400` for invalid input, `404` for missing rooms/bookings, `409` for booking
  conflicts, `201` with the created booking for `POST`, `204` for `DELETE`.
- Swagger UI enabled in Development and CORS configured for the Angular dev server.
- Internal results use `ResultStatusDto`; controllers translate it into the HTTP
  responses above so the API returns raw DTOs/arrays on success.

### Frontend

- **Rooms page** (`/rooms`): lists rooms with name, capacity and floor, with
  loading, empty and error/retry states.
- **Room schedule** (`/rooms/:id?date=YYYY-MM-DD`): date selector, room details,
  bookings ordered by start time, loading/empty/error states, and a link back to
  the rooms list.
- **Booking form**: reactive form with title, booked-by, start time and end time;
  client-side validation mirrors the backend rules. API errors (including `409`
  conflicts) are shown in the form.
- **Cancellation**: each booking can be cancelled after a `window.confirm`
  confirmation; the schedule refreshes afterward.
- All HTTP calls go through Angular services (`RoomService`, `BookingService`),
  with typed models and a shared API error parser.

---

## Prerequisites

- [.NET SDK 9.0](https://dotnet.microsoft.com/download) (the projects target `net9.0`)
- [Node.js](https://nodejs.org/) 20–22 and npm (`Client/package.json` requires `>=20 <23`)
- A modern browser; Chrome is required for the Angular unit tests
- No separate SQLite server is needed — the app uses the `Microsoft.EntityFrameworkCore.Sqlite` provider.

---

## Run the backend

From the repository root:

```bash
dotnet run --project API/Server --launch-profile http
```

The API listens on **http://localhost:5112**.

- Swagger UI: **http://localhost:5112/swagger**
- Rooms endpoint: **http://localhost:5112/api/rooms**

On startup the app applies EF Core migrations automatically. On a clean checkout
this creates `API/Server/meeting-rooms.db` and seeds the rooms. The database file
is ignored by Git and does not need to be created manually.

### Seeded rooms

| Id | Name    | Capacity | Floor |
|----|---------|----------|-------|
| 1  | Atlas   | 8        | 1     |
| 2  | Nile    | 12       | 2     |
| 3  | Oasis   | 6        | 1     |
| 4  | Pyramid | 20       | 3     |
| 5  | Delta   | 10       | 2     |

### Optional: EF Core migrations

The repository includes generated migrations, so `dotnet-ef` is **not** required
just to run the app. To add a new migration:

```bash
dotnet tool restore
dotnet ef migrations add <MigrationName> --project API/Infrastructure --startup-project API/Server
```

---

## Run the frontend

In a second terminal:

```bash
cd Client
npm install
npm start
```

Open **http://localhost:4200**. The Angular app calls the API at
`http://localhost:5112/api`, configured in
`Client/src/environments/environment.ts`.

CORS allows `http://localhost:4200` and `https://localhost:4200`. Start the API
before using the UI.

> The scaffold includes Angular SSR files, but SSR is not used for this
> assessment; `npm start` (the Angular dev server) is the supported way to run it.

---

## Build and tests

```bash
# Backend build
dotnet build API/MeetingRoomBooking.sln

# Frontend production build
cd Client
npm run build

# Angular unit tests (headless)
npm test -- --watch=false --browsers=ChromeHeadless
```

If Karma cannot find Chrome, set `CHROME_BIN` to the Chrome executable path before
running the tests.

There is no backend automated test project yet — see
[Not included / next improvements](#not-included--next-improvements).

---

## API reference

All timestamps use local wall-clock date-time strings without an offset, e.g.
`2026-12-20T10:00:00`. All error responses have the shape:

```json
{ "message": "A clear, user-displayable error message." }
```

Unhandled exceptions are caught by
`API/Server/Middlewares/GlobalExceptionHandler.cs` and returned in the same shape:

| Exception | HTTP status | Message |
|-----------|-------------|---------|
| `SmtpException` | `400` | Failed to send email. |
| `ArgumentNullException`, `ArgumentException` | `400` | The request is invalid. |
| `KeyNotFoundException` | `404` | The requested resource was not found. |
| `InvalidOperationException` | `409` | The request could not be completed because of a conflict. |
| `TimeoutException` | `408` | The request timed out. Please try again. |
| Any other exception | `500` | An unexpected error occurred. Please try again. |

Unhandled exceptions are logged by ASP.NET Core's exception-handler middleware.
Response bodies never include exception details; `500` responses only return the
generic message shown in the table above.

The handler is registered at startup in `API/Server/Program.cs`:

```csharp
builder.Services.AddExceptionHandler<GlobalExceptionHandler>();
builder.Services.AddProblemDetails();
// ...
app.UseExceptionHandler();
```

`AddProblemDetails()` is required by the .NET 9 exception-handler middleware as
its fallback response writer. Since `GlobalExceptionHandler` handles every
exception and returns `true`, the built-in ProblemDetails fallback is never
reached and all unhandled exceptions use the `{ "message": "..." }` shape above.

### `GET /api/rooms`

Returns all rooms, ordered by creation time.

**`200 OK`**

```json
[
  {
    "name": "Atlas",
    "capacity": 8,
    "floor": 1,
    "id": 1,
    "createdAt": "2026-12-15T08:00:00",
    "updatedAt": null,
    "slug": "atlas"
  }
]
```

### `GET /api/rooms/{id}/bookings?date=YYYY-MM-DD`

Returns the selected room's bookings for the given day, ordered by `StartTime`.

- `200 OK` — array of bookings (possibly `[]`)
- `400 Bad Request` — missing or invalid `date` (also for an invalid route `id`)
- `404 Not Found` — room does not exist

Example: `GET /api/rooms/1/bookings?date=2026-12-20`

```json
[
  {
    "id": 1,
    "roomId": 1,
    "title": "Sprint planning",
    "bookedBy": "ada@example.com",
    "startTime": "2026-12-20T10:00:00",
    "endTime": "2026-12-20T11:00:00",
    "createdAt": "2026-12-15T09:30:00",
    "updatedAt": null,
    "slug": null,
    "room": {
      "name": "Atlas",
      "capacity": 8,
      "floor": 1,
      "id": 1,
      "createdAt": "2026-12-15T08:00:00",
      "updatedAt": null,
      "slug": "atlas"
    }
  }
]
```

### `POST /api/bookings`

Request:

```json
{
  "roomId": 1,
  "title": "Sprint planning",
  "bookedBy": "ada@example.com",
  "startTime": "2026-12-20T10:00:00",
  "endTime": "2026-12-20T11:00:00"
}
```

**`201 Created`** — the created `BookingDto` in the response body, including its
generated `id`.

Errors:

- `400 Bad Request` — invalid input or a rule violation (see booking rules below),
  e.g. `{ "message": "A booking cannot exceed four hours." }`
- `404 Not Found` — `{ "message": "Room not found." }`
- `409 Conflict` — `{ "message": "The room is already booked for the selected time." }`

### `DELETE /api/bookings/{id}`

- `204 No Content` — booking cancelled
- `404 Not Found` — `{ "message": "Booking not found." }`

---

## Booking rules and assumptions

- **Time zone:** booking times are office-local `DateTime` values with no UTC
  offset. The API and the office are assumed to share the same time zone. The
  "cannot be in the past" check compares `StartTime` against the API machine's
  local clock (`TimeProvider.System.GetLocalNow()`). `CreatedAt` is stored in UTC.
- **Overlap:** a new booking overlaps when an existing booking in the same room
  satisfies `existing.StartTime < new.EndTime && existing.EndTime > new.StartTime`.
  The strict inequalities allow back-to-back bookings.
- **Working hours:** bookings must start at or after `08:00` and end at or before
  `20:00` on the same calendar day.
- **Duration:** bookings longer than 4 hours are rejected; exactly 4 hours is valid.
- **Past bookings:** a booking whose start time is earlier than the current time
  is rejected. Equal-to-now is not rejected by the `StartTime < now` check.
- **Required fields:** `Title`, `BookedBy`, valid `RoomId`, `StartTime` and
  `EndTime` are required; title and booked-by are trimmed and cannot be blank.
- **Authentication:** not required by the assessment. `BookedBy` is free text
  (name or email), and any user can cancel a booking.
- **Rooms:** rooms are seeded only; there is no room management screen or endpoint.
- **Persistence:** SQLite database `API/Server/meeting-rooms.db`, with runtime DB
  files ignored by Git.
- **Architecture note:** booking rules live in `BookingRepo` (`API/Infrastructure/Repos/BookingRepo.cs`)
  behind `IBooking`, rather than in a separate service class. Controllers stay
  thin and map `ResultStatusDto` results to HTTP responses. If a distinct
  application/service layer is preferred, the validation and orchestration in
  `BookingRepo` can be extracted into an `IBookingService`/`BookingService` without
  changing the API contract.
- **Frameworks:** .NET 9 and Angular 18 satisfy the assessment's ".NET 8 or later"
  and "Angular 16 or later" requirements.

---

## Project structure

```text
MeetingRoomBooking/
  API/
    MeetingRoomBooking.sln
    Core/
      DTOs/            ResultStatusDto, RoomDto, BookingDto, AddBookingDto, ApiError
      Interfaces/      IRepository<T>, IRoom, IBooking
    Domain/
      Models/          Room, Booking, BaseClass
    Infrastructure/
      Data/            AppDbContext (room seed data)
      Migrations/      Initial schema + room seed
      Repos/           BaseRepo<T>, RoomRepo, BookingRepo (booking rules)
    Server/
      Controllers/     RoomsController, BookingsController
      Middlewares/     GlobalExceptionHandler.cs
      Program.cs       DI, CORS, Swagger, migrations, exception handling
      appsettings.json SQLite connection string
  Client/
    src/app/
      core/            models, services (RoomService, BookingService), utils
      pages/           rooms page, room-schedule page
      components/      booking-form component
    src/environments/environment.ts
  README.md
```

---

## Not included / next improvements

- **Concurrency protection:** `CreateAsync` performs an overlap query followed by
  an insert without a per-room lock or database constraint. Two simultaneous
  requests for the same room/slot can both pass the overlap check and create
  conflicting bookings. For a single-user demo this is acceptable, but production
  use would need a database-level exclusion constraint/trigger, a serializable
  transaction, or a distributed/per-room lock.
- **Backend automated tests:** not included yet. With more time I would add an
  xUnit test project covering overlap, back-to-back bookings, past bookings,
  working hours, maximum duration, same-day validation, ordering, and `404`
  cases, using SQLite in-memory and a fake `TimeProvider`.
- **Free-room search (optional extra):** an endpoint and UI to find free rooms
  for a time slot and minimum capacity is not implemented.
- **Docker Compose (optional extra):** not implemented; the projects are run
  directly with the commands above.
- **Observability:** unhandled exceptions are logged by the framework's
  exception-handler middleware and returned as user-safe messages by
  `GlobalExceptionHandler`; structured logging, tracing, and health checks would
  be added for production monitoring.
- **Frontend tests:** only the default `AppComponent` spec is present; booking
  form validation and service mapping tests would be added next.
- **Booking editing/auth:** booking updates, user accounts, and authorization
  are outside the assessment scope.
