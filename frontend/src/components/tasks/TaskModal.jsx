import { useEffect, useRef, useState } from "react";
import {
  CalendarDays,
  ClipboardEdit,
  FileText,
  Flag,
  Loader2,
  Save,
  X,
} from "lucide-react";

const emptyForm = {
  title: "",
  description: "",
  status: "pending",
  priority: "medium",
  dueDate: "",
};

export default function TaskModal({
  task = null,
  onClose,
  onSubmit,
  loading = false,
}) {
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState("");
  const dateInputRef = useRef(null);

  const isEdit = Boolean(task);

  useEffect(() => {
    if (task) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setForm({
        title: task.title ?? "",
        description: task.description ?? "",
        status: task.status ?? "pending",
        priority: task.priority ?? "medium",
        dueDate: task.dueDate
          ? new Date(task.dueDate).toISOString().slice(0, 10)
          : "",
      });
    } else {
      setForm(emptyForm);
    }

    setError("");
  }, [task]);

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((current) => ({
      ...current,
      [name]: value,
    }));
  }

  function handleDateClick() {
    if (loading) {
      return;
    }

    const input = dateInputRef.current;

    if (!input) {
      return;
    }

    if (typeof input.showPicker === "function") {
      input.showPicker();
    } else {
      input.focus();
      input.click();
    }
  }

  function formatDueDate(value) {
    if (!value) {
      return "Select a due date";
    }

    const date = new Date(`${value}T00:00:00`);

    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(date);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");

    if (!form.title.trim()) {
      setError("Title is required.");
      return;
    }

    if (typeof onSubmit !== "function") {
      setError("Unable to save task. Submit handler is missing.");
      return;
    }

    try {
      await onSubmit({
        title: form.title.trim(),
        description: form.description.trim(),
        status: form.status,
        priority: form.priority,

        // Always save the selected date at 00:00.
        dueDate: form.dueDate
          ? new Date(`${form.dueDate}T00:00:00`).toISOString()
          : null,
      });
    } catch (error) {
      setError(
        error.response?.data?.message ||
          error.message ||
          "Unable to save task.",
      );
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-gray-950/60 px-4 py-6 backdrop-blur-sm sm:py-10"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="w-full max-w-xl overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-2xl dark:border-gray-800 dark:bg-gray-900">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-200 bg-gray-50/80 px-6 py-5 dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400">
              <ClipboardEdit className="h-5 w-5" />
            </div>

            <div>
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                {isEdit ? "Edit task" : "Create task"}
              </h2>

              <p className="mt-0.5 text-sm text-gray-500 dark:text-gray-400">
                {isEdit
                  ? "Update your task details."
                  : "Add a new task to your list."}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            aria-label="Close"
            className="rounded-xl p-2 text-gray-400 transition hover:cursor-pointer hover:bg-gray-200 hover:text-gray-700 disabled:cursor-not-allowed disabled:opacity-50 dark:hover:bg-gray-800 dark:hover:text-gray-200"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5 p-6">
          {/* Error */}
          {error && (
            <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/70 dark:bg-red-950/40 dark:text-red-400">
              {error}
            </div>
          )}

          {/* Title */}
          <div>
            <label
              htmlFor="title"
              className="mb-2 block text-sm font-semibold text-gray-700 after:content-['_*'] after:text-red-500 dark:text-gray-300"
            >
              Title
            </label>

            <div className="relative">
              <ClipboardEdit className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

              <input
                id="title"
                name="title"
                value={form.title}
                onChange={handleChange}
                maxLength={100}
                autoFocus
                disabled={loading}
                placeholder="e.g. Finish API documentation"
                className="w-full rounded-xl border border-gray-300 bg-white py-2.5 pl-10 pr-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 disabled:cursor-not-allowed disabled:opacity-60 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              />
            </div>
          </div>

          {/* Description */}
          <div>
            <label
              htmlFor="description"
              className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-300"
            >
              Description
            </label>

            <div className="relative">
              <FileText className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-gray-400" />

              <textarea
                id="description"
                name="description"
                value={form.description}
                onChange={handleChange}
                maxLength={1000}
                rows={4}
                disabled={loading}
                placeholder="Add some details..."
                className="w-full resize-none rounded-xl border border-gray-300 bg-white py-2.5 pl-10 pr-3 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 disabled:cursor-not-allowed disabled:opacity-60 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              />
            </div>
          </div>

          {/* Status & Priority */}
          <div className="grid gap-4 sm:grid-cols-2">
            {/* Status */}
            <div>
              <label
                htmlFor="status"
                className="mb-2 block text-sm font-semibold text-gray-700 after:content-['_*'] after:text-red-500 dark:text-gray-300"
              >
                Status
              </label>

              <select
                id="status"
                name="status"
                value={form.status}
                onChange={handleChange}
                disabled={loading}
                className="w-full rounded-xl border border-gray-300 bg-white px-3 py-2.5 text-sm text-gray-900 outline-none transition hover:cursor-pointer focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 disabled:cursor-not-allowed disabled:opacity-60 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
              >
                <option value="pending">Pending</option>
                <option value="in-progress">In progress</option>
                <option value="completed">Completed</option>
              </select>
            </div>

            {/* Priority */}
            <div>
              <label
                htmlFor="priority"
                className="mb-2 block text-sm font-semibold text-gray-700 after:content-['_*'] after:text-red-500 dark:text-gray-300"
              >
                Priority
              </label>

              <div className="relative">
                <Flag className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />

                <select
                  id="priority"
                  name="priority"
                  value={form.priority}
                  onChange={handleChange}
                  disabled={loading}
                  className="w-full appearance-none rounded-xl border border-gray-300 bg-white py-2.5 pl-10 pr-3 text-sm text-gray-900 outline-none transition hover:cursor-pointer focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 disabled:cursor-not-allowed disabled:opacity-60 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
            </div>
          </div>

          {/* Due Date */}
          <div>
            <label
              htmlFor="dueDate"
              className="mb-2 block text-sm font-semibold text-gray-700 dark:text-gray-300"
            >
              Due date
            </label>

            <div className="relative">
              {/* Native date input used only for the browser picker */}
              <input
                ref={dateInputRef}
                id="dueDate"
                name="dueDate"
                type="date"
                value={form.dueDate}
                onChange={handleChange}
                disabled={loading}
                tabIndex={-1}
                aria-hidden="true"
                className="pointer-events-none absolute h-0 w-0 opacity-0"
              />

              {/* Custom clickable date field */}
              <button
                type="button"
                onClick={handleDateClick}
                disabled={loading}
                className="group flex h-[42px] w-full items-center rounded-xl border border-gray-300 bg-white text-left outline-none transition hover:cursor-pointer hover:border-blue-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 disabled:cursor-not-allowed disabled:opacity-60 dark:border-gray-700 dark:bg-gray-800"
              >
                <span className="flex h-full w-10 shrink-0 items-center justify-center text-gray-400 transition-colors group-hover:text-blue-500">
                  <CalendarDays className="h-4 w-4" />
                </span>

                <span
                  className={`flex-1 text-sm ${
                    form.dueDate
                      ? "text-gray-900 dark:text-white"
                      : "text-gray-400 dark:text-gray-500"
                  }`}
                >
                  {formatDueDate(form.dueDate)}
                </span>

                {form.dueDate && (
                  <span className="mr-3 rounded-md bg-gray-100 px-2 py-1 text-xs font-medium text-gray-500 dark:bg-gray-700 dark:text-gray-300">
                    12:00 AM
                  </span>
                )}
              </button>
            </div>

            <p className="mt-1.5 text-xs text-gray-400 dark:text-gray-500">
              The due date will be set to 12:00 AM.
            </p>
          </div>

          {/* Footer */}
          <div className="flex flex-col-reverse gap-3 border-t border-gray-200 pt-5 sm:flex-row sm:justify-end dark:border-gray-800">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="rounded-xl border border-gray-300 px-4 py-1.5 text-sm font-semibold text-gray-700 transition hover:cursor-pointer hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-1.5 text-sm font-semibold text-white shadow-sm transition hover:cursor-pointer hover:bg-blue-700 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  {isEdit ? "Save changes" : "Create task"}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
