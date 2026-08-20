import {
  CheckCircle2,
  CircleDashed,
  ListChecks,
  TrendingUp,
} from "lucide-react";

export default function AnalyticsCard({ analytics, loading, error }) {
  if (loading) {
    return (
      <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900">
        <div className="border-b border-gray-100 px-5 py-4 dark:border-gray-800">
          <div className="h-5 w-28 animate-pulse rounded-md bg-gray-200 dark:bg-gray-800" />

          <div className="mt-2 h-4 w-48 animate-pulse rounded-md bg-gray-100 dark:bg-gray-800/70" />
        </div>

        <div className="grid grid-cols-2 divide-x divide-y divide-gray-100 dark:divide-gray-800 sm:grid-cols-4 sm:divide-y-0">
          {[1, 2, 3, 4].map((item) => (
            <div key={item} className="p-5">
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 animate-pulse rounded-xl bg-gray-200 dark:bg-gray-800" />

                <div className="space-y-2">
                  <div className="h-7 w-14 animate-pulse rounded-md bg-gray-200 dark:bg-gray-800" />

                  <div className="h-3.5 w-16 animate-pulse rounded-md bg-gray-100 dark:bg-gray-800/70" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-4 text-sm text-red-700 shadow-sm dark:border-red-900/70 dark:bg-red-950/40 dark:text-red-400">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-red-100 dark:bg-red-900/40">
          <CircleDashed className="h-4 w-4" />
        </div>

        <div>
          <p className="font-medium">Unable to load analytics</p>

          <p className="mt-0.5 text-red-600/80 dark:text-red-400/80">{error}</p>
        </div>
      </div>
    );
  }

  const stats = [
    {
      label: "Total",
      value: analytics.total,
      icon: ListChecks,
      iconWrapper:
        "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300",
      color: "text-gray-900 dark:text-white",
    },
    {
      label: "Completed",
      value: analytics.completed,
      icon: CheckCircle2,
      iconWrapper:
        "bg-green-100 text-green-600 dark:bg-green-950/60 dark:text-green-400",
      color: "text-green-600 dark:text-green-400",
    },
    {
      label: "Pending",
      value: analytics.pending,
      icon: CircleDashed,
      iconWrapper:
        "bg-yellow-100 text-yellow-600 dark:bg-yellow-950/60 dark:text-yellow-400",
      color: "text-yellow-600 dark:text-yellow-400",
    },
    {
      label: "Completion",
      value: `${Math.round(analytics.completionPercentage)}%`,
      icon: TrendingUp,
      iconWrapper:
        "bg-blue-100 text-blue-600 dark:bg-blue-950/60 dark:text-blue-400",
      color: "text-blue-600 dark:text-blue-400",
    },
  ];

  return (
    <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm transition-shadow duration-200 hover:shadow-md dark:border-gray-800 dark:bg-gray-900">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4 dark:border-gray-800">
        <div>
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400">
              <TrendingUp className="h-4 w-4" />
            </div>

            <h3 className="text-sm font-semibold text-gray-900 dark:text-white">
              Overview
            </h3>
          </div>

          <p className="mt-1 pl-10 text-xs text-gray-500 dark:text-gray-400">
            A quick look at your task progress
          </p>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.label}
              className={`group p-5 transition-colors hover:bg-gray-50 dark:hover:bg-gray-800/50 ${
                index !== 0
                  ? "border-l border-gray-100 dark:border-gray-800"
                  : ""
              } ${
                index >= 2
                  ? "border-t border-gray-100 dark:border-gray-800 sm:border-t-0"
                  : ""
              }`}
            >
              <div className="flex items-center gap-3">
                {/* Icon */}
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl transition-transform duration-200 group-hover:scale-105 ${stat.iconWrapper}`}
                >
                  <Icon className="h-5 w-5" />
                </div>

                {/* Value + label */}
                <div className="min-w-0">
                  <p
                    className={`text-2xl font-bold tracking-tight ${stat.color}`}
                  >
                    {stat.value}
                  </p>

                  <p className="mt-0.5 text-xs font-medium text-gray-500 dark:text-gray-400">
                    {stat.label}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
