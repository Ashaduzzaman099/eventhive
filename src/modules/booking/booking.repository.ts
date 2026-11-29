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

export const bookingRepository = {
  withTransaction,
  findEventForBooking,
};
