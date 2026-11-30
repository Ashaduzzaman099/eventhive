import type { CreateBookingInput } from "../../types/booking.type.js";
import { AppError } from "../../utils/app-error.js";
import { bookingRepository } from "./booking.repository.js";

const createBooking = async (input: CreateBookingInput) => {
  return bookingRepository.withTransaction(async (client) => {
    const event = await bookingRepository.findEventForBooking(
      client,
      input.eventId,
    );

    if (!event) {
      throw new AppError(404, "Event not found");
    }

    if (input.role === "organizer" && event.organizer_id === input.userId) {
      throw new AppError(403, "Organizers cannot book their own events");
    }

    if (new Date(event.date).getTime() < Date.now()) {
      throw new AppError(400, "Event date has already passed");
    }

    if (!Number.isInteger(input.ticketsBooked) || input.ticketsBooked <= 0) {
      throw new AppError(400, "Invalid ticket quantity");
    }

    if (event.available_seats < input.ticketsBooked) {
      throw new AppError(400, "Sold Out / Insufficient seats");
    }

    const totalPrice = Number(event.price) * input.ticketsBooked;

    await bookingRepository.updateAvailableSeats(
      client,
      input.eventId,
      input.ticketsBooked,
    );

    const booking = await bookingRepository.insertBooking(
      client,
      input.userId,
      input.eventId,
      input.ticketsBooked,
      totalPrice,
    );

    return booking;
  });
};

const getMyBookings = async (userId: number) => {
  return await bookingRepository.findBookingsByUserId(userId);
};

export const bookingService = {
  createBooking,
  getMyBookings,
};
