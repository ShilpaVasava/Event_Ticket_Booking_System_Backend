Event Ticket Booking System (Backend)

# Overview
Backend API for creating events, checking seat availability by section/row, and purchasing tickets with basic group discount logic. Built with Express and Sequelize (MySQL).

# Tech Stack
- Node.js, Express
- Sequelize ORM, mysql2
- Validation: yup
- Env/config: dotenv
- Crypto: AES-256-CBC for ID encryption
- Dev: nodemon, sequelize-cli

# Project Structure
- `index.js` Express app and bootstrapping, mounts routes under `/api` and syncs DB.
- `routes/` Express routers, `events` endpoints.
- `controllers/` Business logic for events, availability, purchase.
- `models/` Sequelize models: `Event`, `Section`, `Row` with associations.
- `migrations/` Sequelize migrations for all tables.
- `utils/helperFunction.js` Encryption helpers (`encrypt`, `decrypt`).
- `validations/eventValidation.js` Yup schemas.
- `config/config.js` Sequelize config (env-driven).

# Environment Variables
Create a `.env` in the project root with:

```
PORT=5000

# Database
DB_USERNAME=your_mysql_user
DB_PASSWORD=your_mysql_password
DB_DATABASE=your_db_name
DB_HOST=127.0.0.1
DB_DIALECT=mysql

# Encryption (AES-256-CBC)
# ENCRYPTION_KEY must be 32 bytes (64 hex chars)
# ENCRYPTION_IV must be 16 bytes (32 hex chars)
ENCRYPTION_KEY=0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef
ENCRYPTION_IV=0123456789abcdef0123456789abcdef
```

# Setup
- Install dependencies:
  - `npm install`
- Ensure MySQL running and the database exists (`DB_DATABASE`).
- Run migrations (recommended):
  - `npx sequelize-cli db:migrate`
- Start dev server:
  - `npm run start`
- Server runs on `http://localhost:${PORT}` (default 5000). API base path: `/api`.

# Data Model
- **Event**: `id`, `name`, `date`.
- **Section**: `id`, `name`, `eventId`.
- **Row**: `id`, `name`, `totalSeats`, `availableSeats`, `sectionId`.
- Associations: `Event hasMany Section`, `Section hasMany Row`, `Row belongsTo Section`.

# API Endpoints
Base URL: `/api`

- **Create Event**
  - POST `/api/events`
  - Body:
    ```json
    {
      "name": "Concert X",
      "date": "2025-12-31T20:00:00.000Z",
      "sections": [
        { "name": "A", "rows": [ { "name": "A1", "totalSeats": 10 } ] },
        { "name": "B", "rows": [ { "name": "B1", "totalSeats": 8 } ] }
      ]
    }
    ```
  - Response: `201 { message, eventId }` where `eventId` is encrypted hex.

- **List Events**
  - GET `/api/events`
  - Response: `200` array of `{ id (encrypted), name, date }`.

- **Check Availability**
  - GET `/api/events/:id/availability`
  - Path `:id` is the encrypted event id.
  - Response: `200 { eventId (encrypted), eventName, date, sections: [ { id (encrypted), name, rows: [ { name, totalSeats, availableSeats } ] } ] }`

- **Purchase Tickets**
  - POST `/api/events/:id/purchase`
  - Body:
    ```json
    { "section": "A", "row": "A1", "quantity": 3 }
    ```
  - Behavior: decrements `availableSeats` in a transaction with row-level lock. Returns `groupDiscount: true` when `quantity >= 4`.
  - Response: `200 { message, groupDiscount, eventId (encrypted), section, row, quantity }`

# Validation
- Implemented with yup:
  - `createEventSchema` validates structure of event create payload.
  - `idSchema` validates encrypted id presence.
  - `purchaseSchema` validates section, row, and quantity (min 1).

# Encryption
- `utils/helperFunction.js` uses AES-256-CBC with `ENCRYPTION_KEY` and `ENCRYPTION_IV` from env.
- Client receives encrypted ids and must pass them back on availability/purchase endpoints.

# Scripts
- `npm run start` — starts with nodemon.
