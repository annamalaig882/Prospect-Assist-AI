import { Bot, Contact, Home, Landmark, LayoutDashboard, MessageSquareText, ShieldCheck, Sparkles, WalletCards } from "lucide-react";
import { Link, NavLink, Outlet } from "react-router-dom";

const nav = [
  ["/", "Home", Home],
  ["/chat", "AI Assistant", MessageSquareText],
  ["/loans", "Loans", Landmark],
  ["/products", "Products", WalletCards],
  ["/contact", "Contact", Contact]
] as const;

export function Layout() {
  return <div className="min-h-screen text-idbi-ink dark:bg-slate-950 dark:text-slate-100">
    <header className="sticky top-0 z-40 border-b border-white/60 bg-white/82 backdrop-blur-2xl dark:border-slate-800 dark:bg-slate-950/82">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
        <Link to="/" className="group flex items-center gap-3 font-bold">
          <span className="relative grid h-11 w-11 place-items-center rounded-lg bg-[linear-gradient(135deg,#073b75,#0a6fd8)] text-white shadow-lg shadow-idbi-blue/25">
            <Bot size={22} />
            <span className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full bg-emerald-400 text-[10px] text-idbi-navy"><Sparkles size={12} /></span>
          </span>
          <span className="leading-tight">
            <span className="block text-base tracking-tight">Prospect Assist AI</span>
            <span className="hidden text-xs font-semibold text-slate-500 sm:block">IDBI Innovate 2026</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 rounded-lg border border-slate-200/80 bg-white/70 p-1 shadow-sm backdrop-blur-xl md:flex dark:border-slate-800 dark:bg-slate-900/70">
          {nav.map(([to, label, Icon]) => <NavLink key={to} to={to} className={({ isActive }) => `inline-flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold ${isActive ? "bg-idbi-navy text-white shadow-sm" : "text-slate-600 hover:bg-slate-100 hover:text-idbi-navy dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"}`}>
            <Icon size={16} />{label}
          </NavLink>)}
        </nav>

        <Link to="/admin" className="inline-flex items-center gap-2 rounded-lg bg-slate-950 px-3 py-2 text-sm font-bold text-white shadow-lg shadow-slate-900/20 hover:-translate-y-0.5 hover:bg-idbi-navy dark:bg-white dark:text-slate-950">
          <LayoutDashboard size={16} />Admin
        </Link>
      </div>

      <div className="flex gap-2 overflow-auto px-4 pb-3 md:hidden">
        {nav.map(([to, label, Icon]) => <NavLink key={to} to={to} className={({ isActive }) => `inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold shadow-sm ${isActive ? "bg-idbi-navy text-white" : "bg-white text-slate-700 dark:bg-slate-900 dark:text-slate-200"}`}>
          <Icon size={15} />{label}
        </NavLink>)}
      </div>
    </header>

    <Outlet />

    <footer className="border-t border-slate-200/80 bg-white/80 py-8 backdrop-blur-xl dark:border-slate-800 dark:bg-slate-950/80">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 text-sm text-slate-600 md:flex-row md:items-center md:justify-between dark:text-slate-400">
        <span className="inline-flex items-center gap-2 font-semibold text-slate-800 dark:text-slate-100"><ShieldCheck size={16} />Prospect Assist AI for IDBI Innovate 2026</span>
        <span>Indicative product guidance only. Final approval is subject to bank policy.</span>
      </div>
    </footer>
  </div>;
}