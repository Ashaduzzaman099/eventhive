import { pool } from "../../config/db.js";
import type { CreateEventInput } from "../../types/event.type.js";
import { AppError } from "../../utils/app-error.js";

const createEvent = async (eventData: CreateEventInput) => {
  const {
    title,
    description,
    category,
    date,
    location,
    total_seats,
    price,
    organizer_id,
  } = eventData;

  const result = await pool.query(
    `INSERT INTO events (
      title,
      description,
      category,
      date,
      location,
      total_seats,
      available_seats,
      price,
      organizer_id
    )
    VALUES ($1, $2, $3, $4, $5, $6, $6, $7, $8)
    RETURNING *`,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      price,
      organizer_id,
    ],
  );

  return result.rows[0];
};

const getAllEvents = async (search?: string) => {
  const result = await pool.query(
    `SELECT *
     FROM events
     WHERE (
       $1::text IS NULL
       OR title ILIKE '%' || $1 || '%'
       OR description ILIKE '%' || $1 || '%'
     )
     ORDER BY created_at DESC`,
    [search ?? null],
  );

  return result.rows;
};
const getEventById = async (id: number) => {
  const result = await pool.query(
    `SELECT
       e.id,
       e.title,
       e.description,
       e.category,
       e.date,
       e.location,
       e.total_seats,
       e.available_seats,
       e.price,
       e.organizer_id,
       json_build_object(
         'id', u.id,
         'name', u.name,
         'email', u.email
       ) AS organizer,
       e.created_at,
       e.updated_at
     FROM events e
     INNER JOIN users u ON e.organizer_id = u.id
     WHERE e.id = $1`,
    [id],
  );

  return result.rows[0] ?? null;
};

const updateEvent = async (id: number, updateData: Record<string, unknown>) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 1. Lock event row
    const eventResult = await client.query(
      `SELECT * FROM events WHERE id = $1 FOR UPDATE`,
      [id],
    );

    if (eventResult.rows.length === 0) {
      await client.query("ROLLBACK");
      return null;
    }

    const event = eventResult.rows[0];

    // 2. Calculate confirmed tickets sold
    let availableSeats = event.available_seats;

    if (updateData.total_seats !== undefined) {
      const bookingResult = await client.query(
        `SELECT COALESCE(SUM(tickets_booked), 0) AS sold
         FROM bookings
         WHERE event_id = $1 AND status = 'confirmed'`,
        [id],
      );

      const sold = Number(bookingResult.rows[0].sold);

      availableSeats = Number(updateData.total_seats) - sold;

      if (availableSeats < 0) {
        throw new AppError(
          400,
          "Total seats cannot be less than confirmed tickets sold",
        );
      }
    }

    // 3. Allowlist
    const allowedFields = [
      "title",
      "description",
      "category",
      "date",
      "location",
      "total_seats",
      "price",
    ];

    const fields = Object.keys(updateData).filter((field) =>
      allowedFields.includes(field),
    );

    const values: unknown[] = [];
    const setClauses: string[] = [];

    fields.forEach((field) => {
      values.push(updateData[field]);
      setClauses.push(`${field} = $${values.length}`);
    });

    if (updateData.total_seats !== undefined) {
      values.push(availableSeats);
      setClauses.push(`available_seats = $${values.length}`);
    }

    setClauses.push("updated_at = CURRENT_TIMESTAMP");

    // 4. Execute update
    values.push(id);

    const result = await client.query(
      `UPDATE events
       SET ${setClauses.join(", ")}
       WHERE id = $${values.length}
       RETURNING *`,
      values,
    );

    await client.query("COMMIT");

    return result.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

const deleteEvent = async (id: number, organizerId: number) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // 1. Lock event and verify ownership
    const eventResult = await client.query(
      `SELECT id, organizer_id
       FROM events
       WHERE id = $1
       FOR UPDATE`,
      [id],
    );

    if (eventResult.rows.length === 0) {
      await client.query("ROLLBACK");
      return false;
    }

    if (Number(eventResult.rows[0].organizer_id) !== organizerId) {
      throw new AppError(403, "You are not authorized to delete this event");
    }

    // 2. Check confirmed bookings
    const bookingResult = await client.query(
      `SELECT id
       FROM bookings
       WHERE event_id = $1
       AND status = 'confirmed'
       LIMIT 1`,
      [id],
    );

    if (bookingResult.rows.length > 0) {
      throw new AppError(
        400,
        "Cannot delete event with confirmed bookings",
      );
    }

    // 3. Delete event
    await client.query(
      `DELETE FROM events WHERE id = $1`,
      [id],
    );

    await client.query("COMMIT");

    return true;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

export const eventRepository = {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  deleteEvent,
};
