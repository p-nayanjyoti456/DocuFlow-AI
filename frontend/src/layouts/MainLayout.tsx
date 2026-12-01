
import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const navigation = [
  { name: "Dashboard", path: "/" },
  { name: "Documents", path: "/documents" },
  { name: "AI Assistant", path: "/assistant" },
  { name: "Risk Analysis", path: "/risk-analysis" },
  { name: "Policy Comparison", path: "/policy-comparison" },
  { name: "Reviews", path: "/reviews" },
];

export default function MainLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  return (
    <div className="flex min-h-screen w-full bg-slate-50">

      {/* Sidebar */}
      <aside className="flex w-64 shrink-0 flex-col bg-slate-900 p-6 text-white">
        <h1 className="mb-10 text-2xl font-bold tracking-tight">
          DocuFlow AI
        </h1>

        <nav className="flex-1 space-y-2">
          {navigation.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              end={item.path === "/"}
              className={({ isActive }) =>
                `block rounded-lg px-4 py-3 text-sm font-medium transition ${
                  isActive
                    ? "bg-blue-600 text-white shadow-sm"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white"
                }`
              }
            >
              {item.name}
            </NavLink>
          ))}
        </nav>

        {/* User Profile */}
        <div className="mt-8 border-t border-slate-700 pt-5">
          <p className="truncate text-sm font-semibold text-white">
            {user?.email}
          </p>

          <span className="mt-2 inline-block rounded-full bg-slate-700 px-3 py-1 text-xs font-medium capitalize text-slate-200">
            {user?.role}
          </span>

          <button
            onClick={handleLogout}
            className="mt-5 w-full rounded-lg border border-slate-600 px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:border-red-500 hover:bg-red-500/10 hover:text-red-400"
          >
            Log out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="min-w-0 flex-1 overflow-x-hidden p-4 sm:p-6 lg:p-8">
        <div className="mx-auto w-full max-w-screen-2xl min-w-0">
          <Outlet />
        </div>
      </main>

    </div>
  );
}
