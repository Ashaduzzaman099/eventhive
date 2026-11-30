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

const cancelBooking = async (bookingId: number, userId: number) => {
  return await bookingRepository.withTransaction(async (client) => {
    // 1. Find and lock booking
    const booking = await bookingRepository.findBookingForUpdate(
      client,
      bookingId,
    );

    if (!booking) {
      throw new AppError(404, "Booking not found");
    }

    // 2. Check ownership
    if (Number(booking.attendee_id) !== userId) {
      throw new AppError(403, "You are not authorized to cancel this booking");
    }

    // 3. Check booking status
    if (booking.status === "cancelled") {
      throw new AppError(409, "Booking is already cancelled");
    }

    // 4. Find and lock event
    const event = await bookingRepository.findEventForCancellation(
      client,
      Number(booking.event_id),
    );

    if (!event) {
      throw new AppError(404, "Event not found");
    }

    // 5. Check event date
    if (new Date(event.date).getTime() <= Date.now()) {
      throw new AppError(
        400,
        "Cannot cancel booking after the event has started",
      );
    }

    // 6. Cancel booking and restore seats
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
