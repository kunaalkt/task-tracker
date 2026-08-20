import { CalendarDays, Check, Clock3, Edit3, Flag, Trash2 } from "lucide-react";

const priorityStyles = {
  low: {
    badge:
      "bg-emerald-50 text-emerald-700 ring-emerald-600/20 dark:bg-emerald-950/40 dark:text-emerald-400",
    accent: "bg-emerald-500",
    glow: "hover:shadow-emerald-100/60 dark:hover:shadow-emerald-950/20",
  },
  medium: {
    badge:
      "bg-amber-50 text-amber-700 ring-amber-600/20 dark:bg-amber-950/40 dark:text-amber-400",
    accent: "bg-amber-500",
    glow: "hover:shadow-amber-100/60 dark:hover:shadow-amber-950/20",
  },
  high: {
    badge:
      "bg-red-50 text-red-700 ring-red-600/20 dark:bg-red-950/40 dark:text-red-400",
    accent: "bg-red-500",
    glow: "hover:shadow-red-100/60 dark:hover:shadow-red-950/20",
  },
};

const statusStyles = {
  pending:
    "bg-gray-100/80 text-gray-700 ring-gray-600/10 dark:bg-gray-800/80 dark:text-gray-300",
  "in-progress":
    "bg-blue-50 text-blue-700 ring-blue-600/10 dark:bg-blue-950/40 dark:text-blue-400",
  completed:
    "bg-emerald-50 text-emerald-700 ring-emerald-600/10 dark:bg-emerald-950/40 dark:text-emerald-400",
};

const statusIcons = {
  pending: Clock3,
  "in-progress": Clock3,
  completed: Check,
};

export default function TaskCard({ task, onComplete, onEdit, onDelete }) {
  const StatusIcon = statusIcons[task.status] || Clock3;
  const priority = priorityStyles[task.priority] || priorityStyles.low;

  return (
    <article
      className={`group relative flex h-full flex-col overflow-hidden rounded-2xl border border-gray-200/80 bg-white shadow-[0_2px_8px_-2px_rgba(0,0,0,0.06),0_4px_16px_-4px_rgba(0,0,0,0.04)] transition-all duration-300 hover:-translate-y-1 hover:border-gray-300 hover:shadow-[0_12px_30px_-8px_rgba(0,0,0,0.14)] dark:border-gray-800 dark:bg-gray-900 dark:shadow-black/20 dark:hover:border-gray-700 ${priority.glow}`}
    >
      {/* Priority accent */}
      <div className={`absolute inset-x-0 top-0 h-1 ${priority.accent}`} />

      {/* Subtle hover glow */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/40 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100 dark:from-white/[0.03]" />

      <div className="relative flex h-full flex-col p-5">
        {/* Header */}
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <h3
              className={`break-words text-[15px] font-semibold leading-6 tracking-[-0.01em] ${
                task.status === "completed"
                  ? "text-gray-400 line-through decoration-gray-300 dark:text-gray-500"
                  : "text-gray-900 dark:text-white"
              }`}
            >
              {task.title}
            </h3>

            {task.description && (
              <p className="mt-2.5 line-clamp-3 text-[13px] leading-5.5 text-gray-500 dark:text-gray-400">
                {task.description}
              </p>
            )}
          </div>

          {/* Priority */}
          <span
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold capitalize tracking-wide ring-1 ring-inset ${priority.badge}`}
          >
            <Flag className="h-3 w-3" />
            {task.priority}
          </span>
        </div>

        {/* Metadata */}
        <div className="mt-5 flex flex-wrap items-center gap-2.5">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold capitalize ring-1 ring-inset ${statusStyles[task.status]}`}
          >
            <StatusIcon className="h-3 w-3" />
            {task.status}
          </span>

          {task.dueDate && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-gray-50 px-2.5 py-1 text-[11px] font-medium text-gray-500 ring-1 ring-inset ring-gray-200/70 dark:bg-gray-800/60 dark:text-gray-400 dark:ring-gray-700">
              <CalendarDays className="h-3.5 w-3.5" />
              {new Date(task.dueDate).toLocaleDateString()}
            </span>
          )}
        </div>

        {/* Spacer */}
        <div className="min-h-6 flex-1" />

        {/* Actions */}
        <div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-4 dark:border-gray-800">
          {/* Primary action */}
          <div>
            {task.status !== "completed" && (
              <button
                type="button"
                onClick={() => onComplete(task)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-white shadow-sm shadow-emerald-600/10 transition-all duration-200 hover:cursor-pointer hover:bg-emerald-700 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-emerald-500/30 active:scale-[0.98]"
              >
                <Check className="h-3 w-3" />
                <span className="text-sm">Mark as Complete</span>
              </button>
            )}
          </div>

          {/* Secondary actions */}
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onEdit(task)}
              aria-label="Edit task"
              title="Edit task"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 transition-colors hover:cursor-pointer hover:bg-gray-100 hover:text-gray-700 focus:outline-none focus:ring-2 focus:ring-gray-400/20 dark:text-gray-500 dark:hover:bg-gray-800 dark:hover:text-gray-200"
            >
              <Edit3 className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => onDelete(task)}
              aria-label="Delete task"
              title="Delete task"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-gray-400 transition-colors hover:cursor-pointer hover:bg-red-50 hover:text-red-500 focus:outline-none focus:ring-2 focus:ring-red-500/20 dark:text-gray-500 dark:hover:bg-red-950/30 dark:hover:text-red-400"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
