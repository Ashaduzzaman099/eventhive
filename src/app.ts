import express, {
  type Application,
  type Request,
  type Response,
} from "express";
import { globalErrorHandler } from "./middleware/globalErrorHandler.js";
import { authRouter } from "./modules/auth/auth.routes.js";

const app: Application = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
// API Routes
app.use("/api/v1/auth", authRouter);

app.get("/", (_req: Request, res:Response) => {
  res.status(200).json({
    success: true,
    message: "EventHive API is running",
  });
});


app.use(globalErrorHandler)

export default app;