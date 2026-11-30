import type { PoolClient } from "pg";
import { pool } from "../../config/db.js";

const withTransaction = async <T>(
  callback: (client: PoolClient) => Promise<T>,
): Promise<T> => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const result = await callback(client);

    await client.query("COMMIT");

    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

const findEventForBooking = async (client: PoolClient, eventId: number) => {
  const result = await client.query(
    `SELECT id, organizer_id, date, price, available_seats
     FROM events
     WHERE id = $1
     FOR UPDATE`,
    [eventId],
  );

  return result.rows[0] ?? null;
};

const updateAvailableSeats = async (
  client: PoolClient,
  eventId: number,
  ticketsBooked: number,
) => {
  await client.query(
    `UPDATE events
     SET available_seats = available_seats - $1
     WHERE id = $2`,
    [ticketsBooked, eventId],
  );
};

const insertBooking = async (
  client: PoolClient,
  attendeeId: number,
  eventId: number,
  ticketsBooked: number,
  totalPrice: number,
) => {
  const result = await client.query(
    `INSERT INTO bookings (
      event_id,
      attendee_id,
      tickets_booked,
      total_price,
      status
    )
    VALUES ($1, $2, $3, $4, 'confirmed')
    RETURNING *`,
    [eventId, attendeeId, ticketsBooked, totalPrice],
  );

  return result.rows[0];
};

const findBookingsByUserId = async (userId: number) => {
  const result = await pool.query(
    `SELECT
      b.id,
      b.event_id,
      b.attendee_id,
      b.tickets_booked,
      b.total_price,
      b.status,
      b.created_at,
      b.updated_at,
      json_build_object(
        'id', e.id,
        'title', e.title,
        'date', e.date,
        'location', e.location
      ) AS event
    FROM bookings b
    INNER JOIN events e ON e.id = b.event_id
    WHERE b.attendee_id = $1
    ORDER BY b.created_at DESC`,
    [userId],
  );

  return result.rows;
};

const findBookingForUpdate = async (client: PoolClient, bookingId: number) => {
  const result = await client.query(
    `SELECT
      id,
      event_id,
      attendee_id,
      tickets_booked,
      total_price,
      status,
      created_at,
      updated_at
     FROM bookings
     WHERE id = $1
     FOR UPDATE`,
    [bookingId],
  );

  return result.rows[0] ?? null;
};

const findEventForCancellation = async (
  client: PoolClient,
  eventId: number,
) => {
  const result = await client.query(
    `SELECT
      id,
      date,
      available_seats
     FROM events
     WHERE id = $1
     FOR UPDATE`,
    [eventId],
  );

  return result.rows[0] ?? null;
};

const cancelBookingAndRestoreSeats = async (
  client: PoolClient,
  bookingId: number,
  eventId: number,
  ticketsBooked: number,
) => {
  const bookingResult = await client.query(
    `UPDATE bookings
     SET
       status = 'cancelled',
       updated_at = CURRENT_TIMESTAMP
     WHERE id = $1
     RETURNING *`,
    [bookingId],
  );

  await client.query(
    `UPDATE events
     SET
       available_seats = available_seats + $1,
       updated_at = CURRENT_TIMESTAMP
     WHERE id = $2`,
    [ticketsBooked, eventId],
  );

  return bookingResult.rows[0];
};

export const bookingRepository = {
  withTransaction,
  findEventForBooking,
  updateAvailableSeats,
  insertBooking,
  findBookingsByUserId,
  findBookingForUpdate,
  findEventForCancellation,
  cancelBookingAndRestoreSeats,
};
