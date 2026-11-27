import express, { type Application } from "express";
import { globalErrorHandler } from "./middleware/globalErrorHandler.js";


const app: Application = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(globalErrorHandler)

export default app;