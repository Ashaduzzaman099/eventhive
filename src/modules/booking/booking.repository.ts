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

export const bookingRepository = {
  withTransaction,
  findEventForBooking,
  updateAvailableSeats,
  insertBooking,
};
