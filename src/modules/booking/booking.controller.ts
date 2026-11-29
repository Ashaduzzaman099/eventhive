import type { NextFunction, Request, Response } from "express";
import { bookingService } from "./booking.service.js";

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

export const bookingController = {
  getMyBookingsController,
};
