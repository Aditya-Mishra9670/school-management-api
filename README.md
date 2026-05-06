# School Management REST API

A simple, production-ready REST API for adding schools and listing schools sorted by proximity to a user's location.

## Tech Stack

- Node.js
- Express.js
- MySQL
- mysql2 promise API
- dotenv

## Project Structure

```text
src/
  config/db.js
  controllers/schoolController.js
  routes/schoolRoutes.js
  utils/distance.js
  app.js
  server.js
```

## Setup

Install dependencies:

```bash
npm install
```

Create or update `.env` in the project root:

```env
PORT=3000
DATABASE_URL=mysql://user:password@host:3306/database
```

Create the database table:

```sql
CREATE TABLE IF NOT EXISTS schools (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  address VARCHAR(255) NOT NULL,
  latitude FLOAT NOT NULL,
  longitude FLOAT NOT NULL,
  INDEX idx_location (latitude, longitude)
);
```

Start the server:

```bash
npm start
```

For development with automatic restarts:

```bash
npm run dev
```

## API Endpoints

### Health Check

```http
GET /
```

Response:

```json
{
  "success": true,
  "message": "School Management API is running."
}
```

### Add School

```http
POST /addSchool
Content-Type: application/json
```

Request body:

```json
{
  "name": "ABC School",
  "address": "Lucknow, India",
  "latitude": 26.8467,
  "longitude": 80.9462
}
```

Success response:

```json
{
  "success": true,
  "message": "School added successfully.",
  "data": {
    "id": 1
  }
}
```

Validation errors return HTTP `400`:

```json
{
  "success": false,
  "message": "Latitude is required and must be between -90 and 90."
}
```

### List Schools By Proximity

```http
GET /listSchools?latitude=26.85&longitude=80.95
```

Success response:

```json
{
  "success": true,
  "message": "Schools fetched successfully.",
  "data": [
    {
      "id": 1,
      "name": "ABC School",
      "address": "Lucknow, India",
      "latitude": 26.8467,
      "longitude": 80.9462,
      "distance": 0.53
    }
  ]
}
```

## Deployment

This API can be deployed on Railway, Render, or any Node.js-friendly backend platform.

1. Push the project to a Git repository.
2. Create a new Node.js service on your hosting platform.
3. Set the environment variables:
   - `PORT`
   - `DATABASE_URL`
4. Use `npm install` as the install command.
5. Use `npm start` as the start command.
6. Run the SQL table setup against your cloud MySQL database before using the API.

Do not commit real database credentials. Configure production credentials only in your deployment platform.
