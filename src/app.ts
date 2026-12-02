import express, {
  type Application,
  type Request,
  type Response,
} from "express";

import { initDB } from "./config/db.js";
import { globalErrorHandler } from "./middleware/globalErrorHandler.js";
import { authRouter } from "./modules/auth/auth.routes.js";
import { bookingRouter } from "./modules/booking/booking.routes.js";
import { eventRouter } from "./modules/event/event.routes.js";

const app: Application = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health Check
app.get("/", (_req: Request, res: Response) => {
  res.status(200).json({
    success: true,
    message: "EventHive API is running",
  });
});

// Database Initialization
let dbInitPromise: Promise<void> | null = null;

app.use(async (_req, _res, next) => {
  try {
    if (!dbInitPromise) {
      dbInitPromise = initDB().catch((error: unknown) => {
        dbInitPromise = null;
        throw error;
      });
    }

    await dbInitPromise;
    next();
  } catch (error) {
    next(error);
  }
});

// API Routes
app.use("/api/v1/auth", authRouter);
app.use("/api/v1/events", eventRouter);
app.use("/api/v1/bookings", bookingRouter);

// Global Error Handler
app.use(globalErrorHandler);

export default app;
