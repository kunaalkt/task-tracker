import { Router } from "express";
import * as authController from "../controllers/auth.controller.js";
import { validate } from "../middleware/validate.middleware.js";
import { registerSchema, loginSchema } from "../validators/auth.validators.js";

const authRouter = Router();

authRouter.post(
  "/register",
  validate({
    body: registerSchema,
  }),
  authController.register,
);

authRouter.post(
  "/login",
  validate({
    body: loginSchema,
  }),
  authController.login,
);

authRouter.post("/refresh", authController.refresh);

authRouter.post("/logout", authController.logout);

export default authRouter;
