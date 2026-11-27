import dotenv from "dotenv"
import path from "path";
dotenv.config({
  path: path.join(process.cwd(), ".env"),
});

export const config = {
  PORT: Number(process.env.PORT) || 5000,
  DATABASE_URL: process.env.DATABASE_URL as string,
  JWT_SECRET: process.env.JWT_SECRET as string,
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || "1d",
};