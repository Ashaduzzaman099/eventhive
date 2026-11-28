import { pool } from "../../config/db.js";
import type { CreateEventInput } from "../../types/event.type.js";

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
       e.created_at,
       e.updated_at,
       json_build_object(
         'id', u.id,
         'name', u.name,
         'email', u.email
       ) AS organizer
     FROM events e
     INNER JOIN users u ON e.organizer_id = u.id
     WHERE e.id = $1`,
    [id],
  );

  return result.rows[0] ?? null;
};

export const eventRepository = {
  createEvent,
  getAllEvents,
  getEventById,
};
