import { useEffect, useRef, useState } from "react";
import { Outlet, useNavigate } from "react-router";
import { CheckSquare, ChevronDown, LogOut, Moon } from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import { useTheme } from "../hooks/useTheme";

export default function AppLayout() {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [loggingOut, setLoggingOut] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const profileRef = useRef(null);

  async function handleLogout() {
    try {
      setLoggingOut(true);
      await logout();
      navigate("/login", { replace: true });
    } finally {
      setLoggingOut(false);
    }
  }

  // Close the profile menu when clicking outside
  useEffect(() => {
    function handleClickOutside(event) {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const avatarLetter = user?.name?.charAt(0)?.toUpperCase() || "U";

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 transition-colors duration-200 dark:bg-gray-950 dark:text-white">
      <header className="sticky top-0 z-40 border-b border-gray-200 bg-white/90 backdrop-blur-md dark:border-gray-800 dark:bg-gray-900/90">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Logo */}
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm shadow-blue-600/20">
              <CheckSquare size={19} strokeWidth={2.5} />
            </div>

            <div>
              <h1 className="text-base font-bold tracking-tight sm:text-lg">
                Task Tracker
              </h1>

              <p className="hidden text-xs text-gray-500 dark:text-gray-400 sm:block">
                Stay organized
              </p>
            </div>
          </div>

          {/* Profile */}
          {user && (
            <div ref={profileRef} className="relative">
              <button
                type="button"
                onClick={() => setProfileOpen((current) => !current)}
                aria-expanded={profileOpen}
                aria-haspopup="menu"
                className="group flex items-center gap-2 rounded-xl border border-transparent px-2 py-1.5 transition-all hover:cursor-pointer hover:border-gray-200 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:hover:border-gray-700 dark:hover:bg-gray-800"
              >
                {/* Avatar */}
                <div className="relative">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-sm font-semibold text-white shadow-sm">
                    {avatarLetter}
                  </div>

                  {/* Online indicator */}
                  <span className="absolute right-0 bottom-0 h-2.5 w-2.5 rounded-full border-2 border-white bg-green-500 dark:border-gray-900" />
                </div>

                {/* User info */}
                <div className="hidden text-left sm:block">
                  <p className="max-w-32 truncate text-sm font-semibold text-gray-900 dark:text-white">
                    {user.name}
                  </p>

                  <p className="max-w-32 truncate text-xs text-gray-500 dark:text-gray-400">
                    {user.email}
                  </p>
                </div>

                <ChevronDown
                  size={16}
                  className={`hidden text-gray-400 transition-transform duration-200 sm:block ${
                    profileOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {/* Dropdown */}
              {profileOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-72 origin-top-right overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xl shadow-gray-900/10 dark:border-gray-700 dark:bg-gray-900 dark:shadow-black/30"
                >
                  {/* Profile header */}
                  <div className="border-b border-gray-100 px-4 py-4 dark:border-gray-800">
                    <div className="flex items-center gap-3">
                      <div className="relative shrink-0">
                        <div className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-base font-semibold text-white shadow-sm">
                          {avatarLetter}
                        </div>

                        <span className="absolute right-0 bottom-0 h-3 w-3 rounded-full border-2 border-white bg-green-500 dark:border-gray-900" />
                      </div>

                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-gray-900 dark:text-white">
                          {user.name}
                        </p>

                        <p className="truncate text-xs text-gray-500 dark:text-gray-400">
                          {user.email}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Menu */}
                  <div className="p-2">
                    {/* Theme */}
                    <button
                      type="button"
                      role="menuitem"
                      onClick={toggleTheme}
                      className="flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left transition-colors hover:cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300">
                          <Moon size={17} />
                        </div>

                        <div>
                          <p className="text-sm font-medium text-gray-800 dark:text-gray-200">
                            Appearance
                          </p>

                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            Dark mode
                          </p>
                        </div>
                      </div>

                      {/* Toggle visual */}
                      <div
                        className={`relative h-5 w-9 rounded-full transition-colors ${
                          theme === "dark"
                            ? "bg-blue-600"
                            : "bg-gray-300 dark:bg-gray-700"
                        }`}
                      >
                        <span
                          className={`absolute top-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${
                            theme === "dark"
                              ? "translate-x-4"
                              : "translate-x-0.5"
                          }`}
                        />
                      </div>
                    </button>

                    {/* Divider */}
                    <div className="my-2 border-t border-gray-100 dark:border-gray-800" />

                    {/* Logout */}
                    <button
                      type="button"
                      role="menuitem"
                      onClick={handleLogout}
                      disabled={loggingOut}
                      className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition-colors hover:cursor-pointer hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 dark:hover:bg-red-950/40"
                    >
                      <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-red-50 text-red-500 dark:bg-red-950/50 dark:text-red-400">
                        <LogOut size={17} />
                      </div>

                      <div>
                        <p className="text-sm font-medium text-red-600 dark:text-red-400">
                          {loggingOut ? "Logging out..." : "Logout"}
                        </p>

                        <p className="text-xs text-gray-500 dark:text-gray-400">
                          Sign out of your account
                        </p>
                      </div>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <Outlet />
      </main>
    </div>
  );
}
