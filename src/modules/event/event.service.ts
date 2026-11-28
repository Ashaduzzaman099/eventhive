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
    throw new AppError(400, "Invalid event ID");
  }

  const event = await eventRepository.getEventById(id);

  if (!event) {
    throw new AppError(404, "Event not found");
  }

  return event;
};

const updateEvent = async () => {};

export const eventService = {
  createEvent,
  getAllEvents,
  getEventById,
  updateEvent,
};
