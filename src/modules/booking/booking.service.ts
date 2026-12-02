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
      throw new AppError(404, "event not found");
    }

    if (input.role === "organizer" && event.organizer_id === input.userId) {
      throw new AppError(403, "organizer booking own event");
    }

    if (new Date(event.date).getTime() < Date.now()) {
      throw new AppError(400, "validation failure / insufficient seats / event already passed");
    }

    if (!Number.isInteger(input.ticketsBooked) || input.ticketsBooked <= 0) {
      throw new AppError(400, "validation failure / insufficient seats / event already passed");
    }

    if (event.available_seats < input.ticketsBooked) {
      throw new AppError(400, "validation failure / insufficient seats / event already passed");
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

const cancelBooking = async (bookingId: number, userId: number) => {
  return await bookingRepository.withTransaction(async (client) => {
    const booking = await bookingRepository.findBookingForUpdate(
      client,
      bookingId,
    );

    if (!booking) {
      throw new AppError(404, "booking not found");
    }

    if (Number(booking.attendee_id) !== userId) {
      throw new AppError(403, "booking belongs to another user");
    }

    if (booking.status === "cancelled") {
      throw new AppError(409, "already cancelled");
    }

  
    const event = await bookingRepository.findEventForCancellation(
      client,
      Number(booking.event_id),
    );

    if (!event) {
      throw new AppError(404, "event not found");
    }

    if (new Date(event.date).getTime() <= Date.now()) {
      throw new AppError(
        400,
        "invalid id / event already passed",
      );
    }

    const cancelledBooking =
      await bookingRepository.cancelBookingAndRestoreSeats(
        client,
        Number(booking.id),
        Number(booking.event_id),
        Number(booking.tickets_booked),
      );

    return cancelledBooking;
  });
};

export const bookingService = {
  createBooking,
  getMyBookings,
  cancelBooking,
};
