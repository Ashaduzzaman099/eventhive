import type { NextFunction, Request, Response } from "express";
import { bookingService } from "./booking.service.js";

const createBookingController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const { event_id, tickets_booked } = req.body;

    const booking = await bookingService.createBooking({
      eventId: Number(event_id),
      ticketsBooked: Number(tickets_booked),
      userId: req.user!.id,
      role: req.user!.role,
    });

    res.status(201).json({
      success: true,
      message: "Booking created successfully.",
      data: booking,
    });
  } catch (error) {
    next(error);
  }
};

const getMyBookingsController = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const userId = req.user!.id;

    const bookings = await bookingService.getMyBookings(userId);

    res.status(200).json({
      success: true,
      message: "Bookings retrieved successfully.",
      data: bookings,
    });
  } catch (error) {
    next(error);
  }
};

const cancelBooking = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const bookingId = Number(req.params.id);
    const userId = Number(req.user!.id);

    const result = await bookingService.cancelBooking(bookingId, userId);

    res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

export const bookingController = {
  createBookingController,
  getMyBookingsController,
  cancelBooking,
};
