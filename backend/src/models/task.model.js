import mongoose from "mongoose";

const taskSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    title: {
      type: String,
      required: [true, "Task title is required"],
      trim: true,
      minlength: [1, "Task title cannot be empty"],
      maxlength: [100, "Task title cannot exceed 100 characters"],
    },

    description: {
      type: String,
      trim: true,
      maxlength: [1000, "Task description cannot exceed 1000 characters"],
      default: "",
    },

    status: {
      type: String,
      enum: {
        values: ["pending", "in-progress", "completed"],
        message: "Invalid task status",
      },
      default: "pending",
      required: true,
    },

    priority: {
      type: String,
      enum: {
        values: ["low", "medium", "high"],
        message: "Invalid task priority",
      },
      default: "medium",
      required: true,
    },

    dueDate: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

// Main query:
// find tasks for a user, optionally filter by status/priority,
// then sort by creation date.
taskSchema.index({
  user: 1,
  createdAt: -1,
});

// Helps queries such as:
// { user, status } sorted by createdAt
taskSchema.index({
  user: 1,
  status: 1,
  createdAt: -1,
});

// Helps queries such as:
// { user, priority } sorted by createdAt
taskSchema.index({
  user: 1,
  priority: 1,
  createdAt: -1,
});

// Useful for sorting a user's tasks by due date.
taskSchema.index({
  user: 1,
  dueDate: 1,
});

// Useful when filtering by status + priority together.
taskSchema.index({
  user: 1,
  status: 1,
  priority: 1,
  createdAt: -1,
});

export default mongoose.model("Task", taskSchema);
