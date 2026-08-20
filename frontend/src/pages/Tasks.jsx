import { useCallback, useEffect, useState } from "react";

import * as taskApi from "../api/task.api";

import TaskCard from "../components/tasks/TaskCard";
import TaskFilters from "../components/tasks/TaskFilters";
import TaskModal from "../components/tasks/TaskModal";
import AnalyticsCard from "../components/tasks/AnalyticsCard";

const defaultFilters = {
  page: 0,
  status: "",
  priority: "",
  search: "",
  sortBy: "createdAt",
  sortOrder: "desc",
};

const emptyAnalytics = {
  total: 0,
  completed: 0,
  pending: 0,
  completionPercentage: 0,
};

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [filters, setFilters] = useState(defaultFilters);
  const [hasMore, setHasMore] = useState(false);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [analytics, setAnalytics] = useState(emptyAnalytics);
  const [analyticsLoading, setAnalyticsLoading] = useState(true);
  const [analyticsError, setAnalyticsError] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);

  const loadTasks = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = {
        page: filters.page,
        sortBy: filters.sortBy,
        sortOrder: filters.sortOrder,
      };

      if (filters.status) {
        params.status = filters.status;
      }

      if (filters.priority) {
        params.priority = filters.priority;
      }

      if (filters.search.trim()) {
        params.search = filters.search.trim();
      }

      const data = await taskApi.getTasks(params);

      setTasks(data.tasks);
      setHasMore(data.hasMore);
    } catch (error) {
      setError(error.response?.data?.message || "Unable to load tasks.");
    } finally {
      setLoading(false);
    }
  }, [filters]);

  const loadAnalytics = useCallback(async () => {
    try {
      setAnalyticsLoading(true);
      setAnalyticsError("");

      const data = await taskApi.getAnalytics();

      setAnalytics(data);
    } catch (error) {
      setAnalyticsError(
        error.response?.data?.message || "Unable to load analytics.",
      );
    } finally {
      setAnalyticsLoading(false);
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadTasks();
  }, [loadTasks]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadAnalytics();
  }, [loadAnalytics]);

  function handleFilterChange(newFilters) {
    setFilters(newFilters);
  }

  function handlePreviousPage() {
    if (filters.page === 0) {
      return;
    }

    setFilters((current) => ({
      ...current,
      page: current.page - 1,
    }));
  }

  function handleNextPage() {
    if (!hasMore) {
      return;
    }

    setFilters((current) => ({
      ...current,
      page: current.page + 1,
    }));
  }

  async function handleComplete(task) {
    try {
      setError("");

      await taskApi.completeTask(task._id);

      await Promise.all([loadTasks(), loadAnalytics()]);
    } catch (error) {
      setError(error.response?.data?.message || "Unable to complete task.");
    }
  }

  async function handleDelete(task) {
    const confirmed = window.confirm(`Delete "${task.title}"?`);

    if (!confirmed) {
      return;
    }

    try {
      setError("");

      await taskApi.deleteTask(task._id);

      await Promise.all([loadTasks(), loadAnalytics()]);
    } catch (error) {
      setError(error.response?.data?.message || "Unable to delete task.");
    }
  }

  function handleCreate() {
    setEditingTask(null);
    setModalOpen(true);
  }

  function handleEdit(task) {
    setEditingTask(task);
    setModalOpen(true);
  }

  async function handleModalSuccess() {
    setModalOpen(false);
    setEditingTask(null);

    await Promise.all([loadTasks(), loadAnalytics()]);
  }

  function handleModalClose() {
    setModalOpen(false);
    setEditingTask(null);
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            My Tasks
          </h2>

          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Manage and organize your tasks.
          </p>
        </div>

        <button
          type="button"
          onClick={handleCreate}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-1.5 text-sm font-medium text-white transition hover:cursor-pointer hover:bg-blue-700"
        >
          <span className="text-lg leading-none">+</span>

          <span className="hidden sm:inline">New Task</span>
        </button>
      </div>

      {/* Analytics */}
      <AnalyticsCard
        analytics={analytics}
        loading={analyticsLoading}
        error={analyticsError}
      />

      {/* Filters */}
      <TaskFilters filters={filters} onChange={handleFilterChange} />

      {/* Tasks */}
      {loading ? (
        <div className="flex min-h-48 items-center justify-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-gray-200 border-t-blue-600" />
        </div>
      ) : error ? (
        <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-400">
          {error}
        </div>
      ) : tasks.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 bg-white p-12 text-center dark:border-gray-700 dark:bg-gray-900">
          <h3 className="font-medium text-gray-900 dark:text-white">
            No tasks found
          </h3>

          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Create a new task to get started.
          </p>
        </div>
      ) : (
        <>
          {/* Task cards */}
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {tasks.map((task) => (
              <TaskCard
                key={task._id}
                task={task}
                onComplete={handleComplete}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            ))}
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between">
            <button
              onClick={handlePreviousPage}
              disabled={filters.page === 0 || loading}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-gray-700 dark:hover:bg-gray-800"
            >
              Previous
            </button>

            <span className="text-sm text-gray-500 dark:text-gray-400">
              Page {filters.page + 1}
            </span>

            <button
              onClick={handleNextPage}
              disabled={!hasMore || loading}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-gray-700 dark:hover:bg-gray-800"
            >
              Next
            </button>
          </div>
        </>
      )}

      {/* Create / Edit modal */}
      {modalOpen && (
        <TaskModal
          task={editingTask}
          loading={false}
          onClose={handleModalClose}
          onSubmit={async (taskData) => {
            if (editingTask) {
              await taskApi.updateTask(editingTask._id, taskData);
            } else {
              await taskApi.createTask(taskData);
            }

            await handleModalSuccess();
          }}
        />
      )}
    </div>
  );
}
