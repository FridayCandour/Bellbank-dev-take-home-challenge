# Booking API

## Provides ability to
- List properties with pagination
- Check when properties are available
- Create bookings with date validation
- Update and cancel bookings
- Prevents double bookings

## Tech Stack used

- **Runtime**: Node.js with TypeScript
- **Framework**: Express.js
- **Database**: PostgreSQL with Prisma ORM
- **Testing**: Jest with Supertest
- **Documentation**: OpenAPI/Swagger via tspec

## Endpoints

### Properties

#### `GET /properties`
Returns a list of all properties with optional pagination and filtering.

**Query Parameters:**
- `page` (optional): Page number for pagination (default: 1)
- `limit` (optional): Number of items per page (default: 10)
- `available_from` (optional): Filter properties available from this date (YYYY-MM-DD)
- `available_to` (optional): Filter properties available until this date (YYYY-MM-DD)


#### `GET /properties/:id/availability`
Returns available date ranges for a specific property.

### Bookings

#### `POST /bookings`
Creates a new booking for a property.

**Request Body:**
```json
{
  "property_id": "i23",
  "user_name": "Paul Graham",
  "start_date": "...",
  "end_date": "..."
}
```

**Validations:**
- Dates are be within property's availability range
- Dates cannot overlap with existing confirmed bookings
- `start_date` must be before `end_date`

#### `PUT /bookings/:id`
Updates an existing booking.

**Request Body:**
```json
{
  "user_name": "John Smith",
  "start_date": "2024-07-01",
  "end_date": "2024-07-05"
}
```

#### `DELETE /bookings/:id`
Cancels (soft deletes) a booking by ID.

## Setup

to run this you need Node.js 18+ and PostgreSQL on your system.

Then clone this repo.

Then create a .env file with your db connection string. 

like 
### DATABASE_URL="postgresql://postgres:password@localhost:5432/booking"
```bash
npm install

# Copy env file and update DATABASE_URL

# Setup database
npm run db:generate
npm run db:migrate
npm run db:seed

# Start server
npm run dev
```

Check out the API docs at http://localhost:8080/api-docs

## My Final Schema

### Properties
- `id`: Unique identifier
- `title`: Property title
- `description`: Property description
- `price_per_night`: Nightly rate in decimal
- `available_from`: Start of availability period
- `available_to`: End of availability period
- `created_at`, `updated_at`: Timestamps

### Bookings
- `id`: Unique identifier
- `property_id`: Reference to property
- `user_name`: Name of the person making the booking
- `start_date`: Check-in date
- `end_date`: Check-out date
- `status`: CONFIRMED or CANCELLED
- `created_at`, `updated_at`: Timestamps

? if you have docker installed you can run it with docker.