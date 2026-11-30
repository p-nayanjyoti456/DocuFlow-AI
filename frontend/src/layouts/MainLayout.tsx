
import { Outlet, NavLink } from "react-router-dom";

const navigation = [
  { name: "Dashboard", path: "/" },
  { name: "Documents", path: "/documents" },
  { name: "AI Assistant", path: "/assistant" },
  { name: "Risk Analysis", path: "/risk-analysis" },
  { name: "Policy Comparison", path: "/policy-comparison" },
  { name: "Reviews", path: "/reviews" },
];

export default function MainLayout() {
  return (
    <div className="flex min-h-screen w-full bg-slate-50">

      {/* Sidebar */}
      <aside className="w-64 shrink-0 bg-slate-900 p-6 text-white">
        <h1 className="mb-10 text-2xl font-bold tracking-tight">
          DocuFlow AI
        </h1>

        <nav className="space-y-2">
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
