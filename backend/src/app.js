import express from "express";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import { apiReference } from "@scalar/express-api-reference";
import cors from "cors";
import config from "./config/config.js";
import authRouter from "./routes/auth.routes.js";
import taskRouter from "./routes/task.routes.js";
import { errorHandler } from "./middleware/error.middleware.js";
import openapi from "./docs/openapi.json" with { type: "json" };

const app = express();

const allowedOrigins = config.CORS_ORIGINS.split(";");

app.use(
  cors({
    origin: allowedOrigins,
    credentials: true,
  }),
);

app.use(express.json());
app.use(morgan("dev"));
app.use(cookieParser());

// ROUTES
app.use("/api/auth", authRouter);
app.use("/api/task", taskRouter);

// GLOBAL ERROR HANDLING
app.use(errorHandler);

// SCALAR REFERENCE (ONLY AVAILABLE IN DEVELOPMENT)
if (process.env.NODE_ENV === "development") {
  app.use(
    "/docs",
    apiReference({
      content: openapi,
    }),
  );
}

// 404
app.use((req, res) => {
  return res.status(404).json({
    message: "Route not found",
  });
});

export default app;
