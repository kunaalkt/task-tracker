import dotenv from "dotenv";

dotenv.config();

if (!process.env.SERVER_PORT) {
  throw new Error("SERVER_PORT is not defined in environment variables.");
}

if (!process.env.MONGO_URI) {
  throw new Error("MONGO_URI is not defined in environment variables.");
}

if (!process.env.ACCESS_TOKEN_SECRET) {
  throw new Error(
    "ACCESS_TOKEN_SECRET is not defined in environment variables.",
  );
}

if (!process.env.REFRESH_TOKEN_SECRET) {
  throw new Error(
    "REFRESH_TOKEN_SECRET is not defined in environment variables.",
  );
}

if (!process.env.TASK_PAGE_SIZE) {
  throw new Error("TASK_PAGE_SIZE is not defined in environment variables.");
}

if (!process.env.CORS_ORIGINS) {
  throw new Error("CORS_ORIGINS is not defined in environment variables.");
}

const config = {
  SERVER_PORT: process.env.SERVER_PORT,
  MONGO_URI: process.env.MONGO_URI,
  ACCESS_TOKEN_SECRET: process.env.ACCESS_TOKEN_SECRET,
  REFRESH_TOKEN_SECRET: process.env.REFRESH_TOKEN_SECRET,

  TASK_PAGE_SIZE: process.env.TASK_PAGE_SIZE,
  CORS_ORIGINS: process.env.CORS_ORIGINS,
};

export default config;
