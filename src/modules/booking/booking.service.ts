import type { CreateBookingInput } from "../../types/booking.type.js";
import { bookingRepository } from "./booking.repository.js";

const createBooking = async (input: CreateBookingInput) => {
  return bookingRepository.withTransaction(async (client) => {
    const event = await bookingRepository.findEventForBooking(
      client,
      input.eventId,
    );

    if (!event) {
      throw new Error("EVENT_NOT_FOUND");
    }

    if (input.role === "organizer" && event.organizer_id === input.userId) {
      throw new Error("CANNOT_BOOK_OWN_EVENT");
    }

    if (new Date(event.date).getTime() < Date.now()) {
      throw new Error("EVENT_ALREADY_PASSED");
    }

    if (!Number.isInteger(input.ticketsBooked) || input.ticketsBooked <= 0) {
      throw new Error("INVALID_TICKET_QUANTITY");
    }

    if (event.available_seats < input.ticketsBooked) {
      throw new Error("INSUFFICIENT_SEATS");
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
