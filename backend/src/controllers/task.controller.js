import mongoose from "mongoose";
import config from "../config/config.js";
import taskModel from "../models/task.model.js";

export async function get(req, res) {
  const { page, status, priority, search, sortBy, sortOrder } =
    req.validated.query;

  const pageSize = Number(config.TASK_PAGE_SIZE) || 20;

  // req.userId comes from the JWT as a string.
  // Aggregation pipelines don't automatically cast strings to ObjectIds.
  if (!mongoose.isValidObjectId(req.userId)) {
    return res.status(401).json({
      message: "Invalid user ID",
    });
  }

  const userId = new mongoose.Types.ObjectId(req.userId);

  const filter = {
    user: userId,
  };

  // Filter by status
  if (status) {
    filter.status = status;
  }

  // Filter by priority
  if (priority) {
    filter.priority = priority;
  }

  // Search by title
  if (search) {
    filter.title = {
      $regex: search,
      $options: "i",
    };
  }

  const finalSortOrder = sortOrder === "asc" ? 1 : -1;

  let tasks;

  /*
   * Priority needs special handling because MongoDB sorts
   * strings alphabetically:
   *
   * high
   * low
   * medium
   *
   * We want semantic ordering:
   *
   * low    = 1
   * medium = 2
   * high   = 3
   */
  if (sortBy === "priority") {
    tasks = await taskModel.aggregate([
      {
        $match: filter,
      },

      {
        $addFields: {
          priorityOrder: {
            $switch: {
              branches: [
                {
                  case: {
                    $eq: ["$priority", "low"],
                  },
                  then: 1,
                },
                {
                  case: {
                    $eq: ["$priority", "medium"],
                  },
                  then: 2,
                },
                {
                  case: {
                    $eq: ["$priority", "high"],
                  },
                  then: 3,
                },
              ],
              default: 0,
            },
          },
        },
      },

      {
        $sort: {
          priorityOrder: finalSortOrder,

          // Newest first when priorities are equal
          createdAt: -1,

          // Final deterministic tie-breaker
          _id: -1,
        },
      },

      // Pagination
      {
        $skip: page * pageSize,
      },

      // Fetch one extra item to determine hasMore
      {
        $limit: pageSize + 1,
      },

      // Remove temporary field
      {
        $project: {
          priorityOrder: 0,
        },
      },
    ]);
  } else {
    /*
     * Normal MongoDB/Mongoose sorting.
     *
     * Used for:
     * - createdAt
     * - dueDate
     */
    tasks = await taskModel
      .find(filter)
      .sort({
        [sortBy]: finalSortOrder,
        _id: -1,
      })
      .skip(page * pageSize)
      .limit(pageSize + 1);
  }

  // Determine whether another page exists
  const hasMore = tasks.length > pageSize;

  if (hasMore) {
    tasks.pop();
  }

  return res.status(200).json({
    tasks,
    page,
    pageSize,
    hasMore,
  });
}

export async function create(req, res) {
  const task = await taskModel.create({
    user: req.userId,
    ...req.validated.body,
  });

  return res.status(201).json({
    message: "Task created successfully",
    task,
  });
}

export async function update(req, res) {
  const { taskId } = req.validated.params;

  const task = await taskModel.findOneAndUpdate(
    {
      _id: taskId,
      user: req.userId,
    },
    req.validated.body,
    {
      returnDocument: "after",
      runValidators: true,
    },
  );

  if (!task) {
    return res.status(404).json({
      message: "Task not found",
    });
  }

  return res.status(200).json({
    message: "Task updated successfully",
    task,
  });
}

export async function remove(req, res) {
  const { taskId } = req.validated.params;

  const task = await taskModel.findOneAndDelete({
    _id: taskId,
    user: req.userId,
  });

  if (!task) {
    return res.status(404).json({
      message: "Task not found",
    });
  }

  return res.status(200).json({
    message: "Task deleted successfully",
  });
}

export async function complete(req, res) {
  const { taskId } = req.validated.params;

  const task = await taskModel.findOneAndUpdate(
    {
      _id: taskId,
      user: req.userId,
    },
    {
      status: "completed",
    },
    {
      returnDocument: "after",
      runValidators: true,
    },
  );

  if (!task) {
    return res.status(404).json({
      message: "Task not found",
    });
  }

  return res.status(200).json({
    message: "Task marked as completed",
    task,
  });
}

export async function analytics(req, res) {
  if (!mongoose.isValidObjectId(req.userId)) {
    return res.status(401).json({
      message: "Invalid user ID",
    });
  }

  const userId = new mongoose.Types.ObjectId(req.userId);

  const [result] = await taskModel.aggregate([
    {
      $match: {
        user: userId,
      },
    },
    {
      $group: {
        _id: null,

        total: {
          $sum: 1,
        },

        completed: {
          $sum: {
            $cond: [{ $eq: ["$status", "completed"] }, 1, 0],
          },
        },

        pending: {
          $sum: {
            $cond: [{ $ne: ["$status", "completed"] }, 1, 0],
          },
        },
      },
    },
    {
      $project: {
        _id: 0,
        total: 1,
        completed: 1,
        pending: 1,

        completionPercentage: {
          $cond: [
            { $eq: ["$total", 0] },
            0,
            {
              $multiply: [
                {
                  $divide: ["$completed", "$total"],
                },
                100,
              ],
            },
          ],
        },
      },
    },
  ]);

  return res.status(200).json(
    result ?? {
      total: 0,
      completed: 0,
      pending: 0,
      completionPercentage: 0,
    },
  );
}
