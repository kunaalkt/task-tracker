import { Router } from "express";
import * as taskController from "../controllers/task.controller.js";
import { authenticate } from "../middleware/authenticate.middleware.js";
import { validate } from "../middleware/validate.middleware.js";
import {
  createTaskSchema,
  updateTaskSchema,
  taskIdSchema,
  getTasksSchema,
} from "../validators/task.validators.js";

const taskRouter = Router();

taskRouter.get("/analytics", authenticate, taskController.analytics);

taskRouter.get(
  "/",
  authenticate,
  validate({
    query: getTasksSchema,
  }),
  taskController.get,
);

taskRouter.post(
  "/",
  authenticate,
  validate({
    body: createTaskSchema,
  }),
  taskController.create,
);

taskRouter.patch(
  "/:taskId",
  authenticate,
  validate({
    params: taskIdSchema,
    body: updateTaskSchema,
  }),
  taskController.update,
);

taskRouter.delete(
  "/:taskId",
  authenticate,
  validate({
    params: taskIdSchema,
  }),
  taskController.remove,
);

taskRouter.post(
  "/:taskId/complete",
  authenticate,
  validate({
    params: taskIdSchema,
  }),
  taskController.complete,
);

export default taskRouter;
