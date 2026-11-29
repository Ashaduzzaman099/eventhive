import { Router } from "express";
import { authMiddleware } from "../../middleware/auth.middleware.js";
import { eventController } from "./event.controller.js";

const router = Router();
router.post(
  "/",
  authMiddleware.authenticate,
  authMiddleware.authorizeRole("organizer"),
  eventController.createEvent,
);
router.get("/", eventController.getAllEvents);
router.get("/:id", eventController.getEventById);
router.patch(
  "/:id",
  authMiddleware.authenticate,
  authMiddleware.authorizeRole("organizer"),
  eventController.updateEvent,
);
router.delete(
  "/:id",
  authMiddleware.authenticate,
  authMiddleware.authorizeRole("organizer"),
  eventController.deleteEvent,
);

export const eventRouter = router;
