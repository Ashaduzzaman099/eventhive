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

export const bookingRouter = router;
