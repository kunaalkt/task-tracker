import { z } from "zod";

const taskStatus = z.enum(["pending", "in-progress", "completed"]);

const taskPriority = z.enum(["low", "medium", "high"]);

const dueDateSchema = z
  .union([
    z.string().datetime({
      offset: true,
      message: "Invalid due date",
    }),

    z.string().datetime({
      local: true,
      message: "Invalid due date",
    }),
  ])
  .nullable();

export const createTaskSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, "Title is required")
      .max(100, "Title must not exceed 100 characters"),

    description: z
      .string()
      .trim()
      .max(1000, "Description must not exceed 1000 characters")
      .optional(),

    status: taskStatus.default("pending"),

    priority: taskPriority.default("medium"),

    dueDate: dueDateSchema.optional(),
  })
  .strict();

export const updateTaskSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, "Title cannot be empty")
      .max(100, "Title must not exceed 100 characters")
      .optional(),

    description: z
      .string()
      .trim()
      .max(1000, "Description must not exceed 1000 characters")
      .optional(),

    status: taskStatus.optional(),

    priority: taskPriority.optional(),

    dueDate: dueDateSchema.optional(),
  })
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: "At least one field must be provided",
  });

export const taskIdSchema = z
  .object({
    taskId: z.string().regex(/^[a-f\d]{24}$/i, "Invalid task ID"),
  })
  .strict();

export const getTasksSchema = z
  .object({
    page: z.coerce
      .number()
      .int()
      .min(0, "Page must be 0 or greater")
      .default(0),

    status: taskStatus.optional(),

    priority: taskPriority.optional(),

    search: z
      .string()
      .trim()
      .max(100, "Search cannot exceed 100 characters")
      .optional(),

    sortBy: z.enum(["createdAt", "dueDate", "priority"]).default("createdAt"),

    sortOrder: z.enum(["asc", "desc"]).default("desc"),
  })
  .strict();
