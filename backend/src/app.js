import express from "express";
import morgan from "morgan";
import cookieParser from "cookie-parser";
import { apiReference } from "@scalar/express-api-reference";
import cors from "cors";
import authRouter from "./routes/auth.routes.js";
import taskRouter from "./routes/task.routes.js";
import { errorHandler } from "./middleware/error.middleware.js";
import openapi from "./docs/openapi.json" with { type: "json" };

const app = express();

app.use(
  cors({
    origin: ["http://localhost:5173", "http://localhost:3000"],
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

// SCALAR REFERENCE
app.use(
  "/docs",
  apiReference({
    content: openapi,
  }),
);

// 404
app.use((req, res) => {
  return res.status(404).json({
    message: "Route not found",
  });
});

export default app;
