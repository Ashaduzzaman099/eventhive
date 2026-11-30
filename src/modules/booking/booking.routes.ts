import { Router } from "express";
import { authMiddleware } from "../../middleware/auth.middleware.js";
import { bookingController } from "./booking.controller.js";

const router = Router();
router.post(
  "/",
  authMiddleware.authenticate,
  bookingController.createBookingController,
);
router.get(
  "/",
  authMiddleware.authenticate,
  bookingController.getMyBookingsController,
);
router.patch(
  "/:id/cancel",
  authMiddleware.authenticate,
  bookingController.cancelBooking,
);

export const bookingRouter = router;
