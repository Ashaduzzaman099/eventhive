import type { CreateEventInput, EventInput } from "../../types/event.type.js";
import { AppError } from "../../utils/app-error.js";
import { eventRepository } from "./event.repository.js";

const createEvent = async (input: EventInput, organizerId: number) => {
  // Validate required fields
  const { title, description, category, date, location, total_seats, price } =
    input;

  if (!title || !description || !category || !date || !location) {
    throw new AppError(400, "All required fields must be provided");
  }

  if (!Number.isInteger(total_seats) || total_seats <= 0) {
    throw new AppError(400, "Total seats must be greater than 0");
  }

  if (!Number.isFinite(price) || price < 0) {
    throw new AppError(400, "Price must be greater than or equal to 0");
  }

  const eventData: CreateEventInput = {
    title,
    description,
    category,
    date,
    location,
    total_seats,
    price,
    organizer_id: organizerId,
  };

  return await eventRepository.createEvent(eventData);
};

const getAllEvents = async (search?: string) => {
  return await eventRepository.getAllEvents(search);
};

const getEventById = async (id: number) => {
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(400, "invalid id");
  }

  const event = await eventRepository.getEventById(id);

  if (!event) {
    throw new AppError(404, "event not found");
  }

  return event;
};

const updateEvent = async (
  id: number,
  organizerId: number,
  updateData: Record<string, unknown>,
) => {
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(400, "Invalid event ID");
  }

  const event = await eventRepository.getEventById(id);

  if (!event) {
    throw new AppError(404, "Event not found");
  }

  if (event.organizer_id !== organizerId) {
    throw new AppError(403, "not the owner");
  }

  const allowedFields = [
    "title",
    "description",
    "category",
    "date",
    "location",
    "total_seats",
    "price",
  ];

  const fields = Object.keys(updateData);

  if (fields.length === 0) {
    throw new AppError(400, "At least one field is required");
  }

  const invalidFields = fields.filter(
    (field) => !allowedFields.includes(field),
  );

  if (invalidFields.length > 0) {
    throw new AppError(400, "Invalid update fields");
  }

  const updatedEvent = await eventRepository.updateEvent(id, updateData);

  if (!updatedEvent) {
    throw new AppError(404, "event not found");
  }

  return updatedEvent;
};

const deleteEvent = async (id: number, organizerId: number) => {
  // 1. Validate event ID
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(400, "Invalid event ID");
  }

  // 2. Check event existence
  const event = await eventRepository.getEventById(id);

  if (!event) {
    throw new AppError(404, "Event not found");
  }

  // 3. Check ownership
  if (event.organizer_id !== organizerId) {
    throw new AppError(403, "You are not authorized to delete this event");
  }

  // 4. Delete event through repository
  const deleted = await eventRepository.deleteEvent(id, organizerId);

  if (!deleted) {
    throw new AppError(404, "Event not found");
  }

  return null;
};

export const eventService = {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
  deleteEvent,
};
