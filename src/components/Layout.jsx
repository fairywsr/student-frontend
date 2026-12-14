import { NavLink, Outlet } from "react-router-dom";

const navItems = [
  { to: "/", label: "Admission Portal", end: true },
  { to: "/admission/apply", label: "Apply Online" },
  { to: "/admission/status", label: "Check Status" },
];

export default function Layout() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <NavLink to="/" className="flex items-center gap-3 group">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white font-bold shadow-sm transition group-hover:bg-indigo-700">
              LMS
            </div>
            <div className="text-left">
              <p className="text-sm font-bold tracking-tight text-slate-900">
                Student Portal
              </p>
              <p className="text-xs text-slate-500">
                Admissions &amp; Enrollment
              </p>
            </div>
          </NavLink>

          <nav className="flex items-center gap-1 sm:gap-2">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `rounded-lg px-3 py-2 text-sm font-medium transition ${
                    isActive
                      ? "bg-indigo-50 text-indigo-700"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 bg-white py-5 text-center text-xs text-slate-500">
        LMS Student Portal &mdash; Admission Module
      </footer>
    </div>
  );
}
