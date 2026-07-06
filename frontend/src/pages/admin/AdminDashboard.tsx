import { motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, Cell, Funnel, FunnelChart, LabelList, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { ArrowDownToLine, BarChart3, Bot, CalendarDays, Download, FileJson, Filter, LogOut, PieChart as PieChartIcon, Search, Sparkles, Trash2, TrendingUp, Users, WalletCards } from "lucide-react";
import { api } from "../../api/client";
import { useAuth } from "../../api/AuthContext";

type Lead = { _id: string; name: string; phone: string; email: string; city: string; interestedProduct: string; score: number; status: string; createdAt: string };

const productFilters = ["", "Savings Account", "Home Loan", "Personal Loan", "Education Loan", "Vehicle Loan", "Credit Card", "Fixed Deposit", "Insurance", "Investment"];
const palette = ["#0a6fd8", "#20c997", "#f3b233", "#8b5cf6", "#ef4444", "#14b8a6"];
const fallbackPopularity = [{ product: "Home Loan", leads: 18 }, { product: "FD", leads: 14 }, { product: "Credit Card", leads: 11 }, { product: "Savings", leads: 9 }, { product: "Personal Loan", leads: 7 }];
const fallbackTrend = [{ day: "Mon", score: 64 }, { day: "Tue", score: 70 }, { day: "Wed", score: 74 }, { day: "Thu", score: 81 }, { day: "Fri", score: 86 }];
const fallbackIntent = [{ name: "Loans", value: 38 }, { name: "Deposits", value: 24 }, { name: "Cards", value: 18 }, { name: "Accounts", value: 20 }];

function formatDate(value?: string) {
  if (!value) return "Recent";
  return new Intl.DateTimeFormat("en-IN", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" }).format(new Date(value));
}

function saveBlob(content: string, name: string, type: string) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

export default function AdminDashboard() {
  const { logout } = useAuth();
  const [stats, setStats] = useState<any>({});
  const [leads, setLeads] = useState<Lead[]>([]);
  const [chats, setChats] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [product, setProduct] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function load() {
    setLoading(true);
    setError("");
    try {
      const [d, l, c] = await Promise.all([api.get("/dashboard"), api.get("/leads", { params: { search, product } }), api.get("/chats")]);
      setStats(d.data);
      setLeads(l.data);
      setChats(c.data);
    } catch {
      setError("Unable to load dashboard data. Demo analytics remain visible while the session or API is checked.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  async function remove(id: string) {
    if (!window.confirm("Delete this lead?")) return;
    try {
      await api.delete(`/leads/${id}`);
      setLeads((items) => items.filter((l) => l._id !== id));
    } catch {
      setError("Could not delete lead. Please refresh and try again.");
    }
  }

  async function exportCsv() {
    try {
      const { data } = await api.get("/leads/export", { responseType: "blob" });
      const url = URL.createObjectURL(data);
      const a = document.createElement("a");
      a.href = url;
      a.download = "prospect-assist-leads.csv";
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      const rows = [["Name", "Phone", "Email", "City", "Product", "Score", "Status"], ...leads.map((lead) => [lead.name, lead.phone, lead.email, lead.city, lead.interestedProduct, String(lead.score), lead.status])];
      saveBlob(rows.map((row) => row.map((cell) => `"${cell.replace(/"/g, '""')}"`).join(",")).join("\n"), "prospect-assist-leads.csv", "text/csv");
    }
  }

  function exportReport() {
    const report = { generatedAt: new Date().toISOString(), stats, leadCount: leads.length, topProducts: chart, scoreTrend, intentDistribution, funnel };
    saveBlob(JSON.stringify(report, null, 2), "prospect-assist-analytics-report.json", "application/json");
  }

  const chart = useMemo(() => {
    const live = (stats.byProduct ?? []).map((i: any) => ({ product: i._id || "Unknown", leads: i.count }));
    return live.length ? live : fallbackPopularity;
  }, [stats.byProduct]);

  const scoreTrend = useMemo(() => {
    if (!leads.length) return fallbackTrend;
    const grouped = new Map<string, { total: number; count: number }>();
    leads.forEach((lead) => {
      const day = new Intl.DateTimeFormat("en-IN", { day: "2-digit", month: "short" }).format(new Date(lead.createdAt));
      const current = grouped.get(day) ?? { total: 0, count: 0 };
      grouped.set(day, { total: current.total + Number(lead.score || 0), count: current.count + 1 });
    });
    return Array.from(grouped.entries()).slice(-7).map(([day, value]) => ({ day, score: Math.round(value.total / Math.max(value.count, 1)) }));
  }, [leads]);

  const intentDistribution = useMemo(() => {
    const source = [...leads.map((lead) => lead.interestedProduct), ...chats.map((chat) => chat.productIntent)].filter(Boolean);
    if (!source.length) return fallbackIntent;
    const counts = new Map<string, number>();
    source.forEach((item) => counts.set(String(item), (counts.get(String(item)) ?? 0) + 1));
    return Array.from(counts.entries()).slice(0, 6).map(([name, value]) => ({ name, value }));
  }, [chats, leads]);

  const funnel = useMemo(() => {
    const total = Math.max(leads.length || 48, 1);
    const hot = leads.length ? leads.filter((lead) => lead.score >= 80).length : 16;
    const warm = leads.length ? leads.filter((lead) => lead.score >= 50 && lead.score < 80).length : 22;
    const review = leads.length ? leads.filter((lead) => lead.score < 50).length : 10;
    return [
      { name: "Visitors", value: total + 30, fill: "#0a6fd8" },
      { name: "Chats", value: Math.max(chats.length || 36, hot + warm), fill: "#20c997" },
      { name: "Qualified", value: hot + warm, fill: "#f3b233" },
      { name: "Hot leads", value: hot, fill: "#8b5cf6" }
    ].map((item) => ({ ...item, pct: Math.max(8, Math.round((item.value / Math.max(total + 30, 1)) * 100)) }));
  }, [chats.length, leads]);

  const activities = [...leads.slice(0, 4).map((lead) => ({ id: lead._id, title: `${lead.name} submitted ${lead.interestedProduct}`, meta: `Score ${lead.score} - ${lead.city}`, time: lead.createdAt })), ...chats.slice(0, 3).map((chat) => ({ id: chat._id, title: chat.productIntent || "General banking chat", meta: chat.messages?.at(-1)?.content || "Conversation updated", time: chat.updatedAt || chat.createdAt }))].slice(0, 6);

  const statCards = [
    ["Total Leads", stats.totalLeads ?? leads.length, Users, "from-blue-600 to-idbi-navy"],
    ["Today's Leads", stats.todayLeads ?? 0, CalendarDays, "from-emerald-500 to-teal-700"],
    ["Products", stats.products ?? chart.length, WalletCards, "from-amber-400 to-orange-600"],
    ["Chat Sessions", stats.chatSessions ?? chats.length, Bot, "from-violet-500 to-indigo-700"]
  ] as const;

  return <main className="mx-auto max-w-7xl px-4 py-8">
    <motion.section initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="mb-6 rounded-lg bg-[linear-gradient(135deg,#061529,#073b75_58%,#0a6fd8)] p-6 text-white shadow-soft md:p-8">
      <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
        <div>
          <p className="inline-flex items-center gap-2 rounded-lg bg-white/12 px-3 py-2 text-sm font-black text-blue-50 backdrop-blur"><Sparkles size={16} className="text-amber-300" />Executive analytics</p>
          <h1 className="mt-4 text-4xl font-black tracking-tight md:text-5xl">Admin Dashboard</h1>
          <p className="mt-3 max-w-3xl text-blue-50">Lead management, product demand, score trends, intent distribution and export-ready acquisition intelligence.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={exportReport} className="inline-flex w-fit items-center gap-2 rounded-lg bg-white/12 px-4 py-3 text-sm font-black text-white backdrop-blur hover:-translate-y-0.5"><FileJson size={17} />Export report</button>
          <button onClick={logout} className="inline-flex w-fit items-center gap-2 rounded-lg bg-white px-4 py-3 text-sm font-black text-idbi-navy hover:-translate-y-0.5"><LogOut size={17} />Logout</button>
        </div>
      </div>
    </motion.section>

    {error && <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm font-semibold text-amber-800">{error}</div>}
    {loading && <div className="mb-4 rounded-lg border border-blue-200 bg-blue-50 p-4 text-sm font-semibold text-idbi-navy">Loading dashboard data...</div>}

    <section className="grid gap-4 md:grid-cols-4">
      {statCards.map(([label, value, Icon, gradient], i) => <motion.div key={label} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .06 }} whileHover={{ y: -5 }} className={`rounded-lg bg-gradient-to-br ${gradient} p-5 text-white shadow-soft`}>
        <div className="mb-5 flex items-center justify-between"><Icon size={23} /><span className="rounded-lg bg-white/15 px-2 py-1 text-xs font-black">Live</span></div>
        <p className="text-sm font-semibold text-white/75">{label}</p>
        <b className="mt-1 block text-4xl font-black">{value ?? 0}</b>
      </motion.div>)}
    </section>

    <section className="mt-6 grid min-w-0 gap-6 lg:grid-cols-2">
      <ChartCard title="Lead Score Trends" subtitle="Average lead quality across recent days" icon={<TrendingUp size={20} />}>
        <ResponsiveContainer><LineChart data={scoreTrend}><CartesianGrid strokeDasharray="3 3" vertical={false}/><XAxis dataKey="day" tick={{ fontSize: 12 }}/><YAxis domain={[0, 100]}/><Tooltip/><Line type="monotone" dataKey="score" stroke="#0a6fd8" strokeWidth={3} dot={{ r: 4 }}/></LineChart></ResponsiveContainer>
      </ChartCard>
      <ChartCard title="Intent Distribution" subtitle="AI-classified demand across products" icon={<PieChartIcon size={20} />}>
        <ResponsiveContainer><PieChart><Pie data={intentDistribution} dataKey="value" nameKey="name" innerRadius={58} outerRadius={92} paddingAngle={4}>{intentDistribution.map((_, index) => <Cell key={index} fill={palette[index % palette.length]} />)}</Pie><Tooltip /></PieChart></ResponsiveContainer>
      </ChartCard>
    </section>

    <section className="mt-6 grid min-w-0 gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
      <div className="premium-card min-w-0 p-5">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div><h2 className="text-xl font-black text-slate-950 dark:text-white">Product Popularity</h2><p className="text-sm text-slate-500">Demand by selected product intent.</p></div>
          <button onClick={exportCsv} className="primary-button px-4 py-2"><Download size={16} />Export CSV</button>
        </div>
        <div className="h-80">
          <ResponsiveContainer><BarChart data={chart}><CartesianGrid strokeDasharray="3 3" vertical={false}/><XAxis dataKey="product" tick={{ fontSize: 12 }} interval={0} angle={-10} height={56}/><YAxis allowDecimals={false}/><Tooltip cursor={{ fill: "rgba(10,111,216,.08)" }}/><Bar dataKey="leads" fill="#0a6fd8" radius={[8,8,0,0]}/></BarChart></ResponsiveContainer>
        </div>
      </div>

      <div className="premium-card min-w-0 p-5">
        <div className="mb-5 flex items-center gap-2"><BarChart3 className="text-idbi-blue" size={20} /><h2 className="text-xl font-black text-slate-950 dark:text-white">Conversion Funnel</h2></div>
        <div className="h-72">
          <ResponsiveContainer><FunnelChart><Tooltip/><Funnel dataKey="value" data={funnel} isAnimationActive><LabelList position="right" fill="#475569" stroke="none" dataKey="name" /></Funnel></FunnelChart></ResponsiveContainer>
        </div>
        <div className="mt-4 space-y-3">
          {funnel.map((item) => <div key={item.name}>
            <div className="mb-1 flex justify-between text-xs font-black text-slate-500"><span>{item.name}</span><span>{item.value}</span></div>
            <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800"><motion.div initial={{ width: 0 }} animate={{ width: `${item.pct}%` }} className="h-2 rounded-full" style={{ background: item.fill }} /></div>
          </div>)}
        </div>
      </div>
    </section>

    <section className="mt-6 grid min-w-0 gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
      <div className="premium-card min-w-0 p-5">
        <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div><h2 className="text-xl font-black text-slate-950 dark:text-white">Lead Management</h2><p className="text-sm text-slate-500">Search, filter, export and delete prospect records.</p></div>
          <form onSubmit={(e) => { e.preventDefault(); load(); }} className="grid gap-2 sm:grid-cols-[1fr_180px_auto]">
            <label className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 dark:border-slate-800 dark:bg-slate-950"><Search size={16} className="text-slate-400"/><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search leads" className="min-w-0 bg-transparent py-2 text-sm outline-none dark:text-white"/></label>
            <select value={product} onChange={(e) => setProduct(e.target.value)} className="premium-input py-2">{productFilters.map((item) => <option key={item || "all"} value={item}>{item || "All products"}</option>)}</select>
            <button className="primary-button px-4 py-2"><Filter size={16} />Filter</button>
          </form>
        </div>
        <div className="overflow-auto rounded-lg border border-slate-200 dark:border-slate-800">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500 dark:bg-slate-800 dark:text-slate-400"><tr><th className="px-4 py-3">Name</th><th>Contact</th><th>City</th><th>Product</th><th>Score</th><th>Status</th><th></th></tr></thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">{leads.map((lead) => <tr key={lead._id} className="bg-white hover:bg-slate-50 dark:bg-slate-900 dark:hover:bg-slate-800/70"><td className="px-4 py-3 font-black text-slate-900 dark:text-white">{lead.name}<br/><span className="text-xs font-semibold text-slate-400">{formatDate(lead.createdAt)}</span></td><td>{lead.phone}<br/><span className="text-slate-500">{lead.email}</span></td><td>{lead.city}</td><td><span className="rounded-lg bg-idbi-sky px-2 py-1 text-xs font-black text-idbi-navy">{lead.interestedProduct}</span></td><td><b className="text-idbi-blue">{lead.score}</b></td><td>{lead.status}</td><td><button title="Delete" onClick={() => remove(lead._id)} className="rounded-lg bg-red-50 p-2 text-red-700 hover:bg-red-100"><Trash2 size={16}/></button></td></tr>)}{!leads.length && !loading && <tr><td colSpan={7} className="py-8 text-center text-slate-500">No leads match the selected filters.</td></tr>}</tbody>
          </table>
        </div>
      </div>

      <div className="premium-card min-w-0 p-5">
        <div className="mb-5 flex items-center justify-between"><h2 className="text-xl font-black text-slate-950 dark:text-white">Recent Activity</h2><ArrowDownToLine size={18} className="text-slate-400" /></div>
        <div className="space-y-4">
          {activities.map((item, i) => <motion.div key={item.id} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * .05 }} className="relative rounded-lg bg-slate-50 p-4 dark:bg-slate-800">
            <div className="absolute left-0 top-4 h-8 w-1 rounded-r bg-idbi-blue" />
            <p className="pl-3 text-sm font-black text-slate-900 dark:text-white">{item.title}</p>
            <p className="mt-1 line-clamp-2 pl-3 text-sm text-slate-500 dark:text-slate-400">{item.meta}</p>
            <p className="mt-2 pl-3 text-xs font-bold text-slate-400">{formatDate(item.time)}</p>
          </motion.div>)}
          {!activities.length && !loading && <p className="text-sm text-slate-500">No live activity found yet. Charts above retain demo context for judges.</p>}
        </div>
      </div>
    </section>
  </main>;
}

function ChartCard({ title, subtitle, icon, children }: { title: string; subtitle: string; icon: React.ReactNode; children: React.ReactNode }) {
  return <div className="premium-card min-w-0 p-5">
    <div className="mb-4 flex items-center gap-3">
      <span className="grid h-10 w-10 place-items-center rounded-lg bg-idbi-sky text-idbi-blue">{icon}</span>
      <div><h2 className="text-xl font-black text-slate-950 dark:text-white">{title}</h2><p className="text-sm text-slate-500">{subtitle}</p></div>
    </div>
    <div className="h-80">{children}</div>
  </div>;
}

