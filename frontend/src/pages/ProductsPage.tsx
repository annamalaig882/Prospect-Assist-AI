import { motion } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BadgeIndianRupee, Building2, CreditCard, Filter, Gem, Landmark, LifeBuoy, PiggyBank, Scale, Search, ShieldCheck, Sparkles, TimerReset, TrendingUp, WalletCards } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { api, Product } from "../api/client";

type ProductMeta = {
  rate: string;
  processingTime: string;
  benefits: string[];
  accent: string;
};

const fallbackProducts: Product[] = [
  { _id: "fallback-savings", name: "IDBI Smart Savings", category: "Savings", summary: "Everyday digital savings account for salary, UPI and branch banking.", features: ["Instant digital banking", "Debit card controls", "UPI and bill payments"], eligibility: ["Indian resident", "Valid KYC"], interestRate: "Up to 3.00% p.a.", popular: true },
  { _id: "fallback-current", name: "IDBI Business Current Account", category: "Savings", summary: "Transaction-first account for SMEs, traders and growing businesses.", features: ["Higher transaction limits", "Cash management", "Branch and digital access"], eligibility: ["Business KYC", "GST or registration proof"], interestRate: "Non-interest bearing" },
  { _id: "fallback-home", name: "IDBI Home Loan", category: "Loan", summary: "Housing finance guidance for purchase, construction or balance transfer.", features: ["Long tenure", "EMI planning", "Property review"], eligibility: ["Stable income", "Property documents"], interestRate: "From 8.45% p.a.", popular: true },
  { _id: "fallback-personal", name: "IDBI Personal Loan", category: "Loan", summary: "Unsecured loan recommendation for planned expenses and urgent needs.", features: ["Minimal paperwork", "Flexible tenure", "Digital eligibility check"], eligibility: ["Salaried or self-employed", "Income proof"], interestRate: "From 10.50% p.a." },
  { _id: "fallback-education", name: "IDBI Education Loan", category: "Loan", summary: "Education funding support for higher studies in India and overseas.", features: ["Moratorium guidance", "Co-applicant support", "Course-based assessment"], eligibility: ["Admission proof", "Co-applicant profile"], interestRate: "From 9.25% p.a." },
  { _id: "fallback-fd", name: "IDBI Assured FD", category: "FD", summary: "Low-risk fixed deposit for planned savings and predictable maturity value.", features: ["Flexible tenure", "Nomination", "Loan against FD"], eligibility: ["Valid KYC"], interestRate: "Up to 7.00% p.a.", popular: true },
  { _id: "fallback-card", name: "IDBI Rewards Credit Card", category: "Credit Card", summary: "Credit card guidance for rewards, fuel and everyday spends.", features: ["Reward points", "Fuel benefits", "Online controls"], eligibility: ["Income proof", "Credit assessment"], interestRate: "As per card terms" },
  { _id: "fallback-insurance", name: "IDBI Secure Life Cover", category: "Insurance", summary: "Protection-oriented cover guidance for family and liability planning.", features: ["Risk cover", "Tax-aware planning", "Nominee support"], eligibility: ["Age and income criteria", "Medical declaration"], interestRate: "Premium based" },
  { _id: "fallback-investment", name: "IDBI Wealth Builder", category: "Investment", summary: "Goal-based investment discovery for wealth creation and diversification.", features: ["Risk profiling", "SIP guidance", "Goal tracking"], eligibility: ["KYC and risk consent", "Investment horizon"], interestRate: "Market linked" },
  { _id: "fallback-gold", name: "IDBI Gold Loan", category: "Loan", summary: "Secured short-term liquidity against gold ornaments with quick processing.", features: ["Secured credit", "Transparent valuation", "Flexible repayment"], eligibility: ["Gold ownership", "Valid KYC"], interestRate: "From 9.00% p.a." }
];

const metaByName: Record<string, ProductMeta> = {
  "IDBI Smart Savings": { rate: "Up to 3.00% p.a.", processingTime: "10 minutes", benefits: ["Zero-friction onboarding", "Mobile-first servicing"], accent: "from-blue-600 to-cyan-500" },
  "IDBI Business Current Account": { rate: "Non-interest bearing", processingTime: "1 business day", benefits: ["SME-ready limits", "Cash flow visibility"], accent: "from-slate-900 to-blue-700" },
  "IDBI Home Loan": { rate: "From 8.45% p.a.", processingTime: "48 hours", benefits: ["Long tenure", "Balance transfer support"], accent: "from-idbi-blue to-emerald-500" },
  "IDBI Personal Loan": { rate: "From 10.50% p.a.", processingTime: "Same day", benefits: ["No collateral", "Fast eligibility check"], accent: "from-violet-600 to-idbi-blue" },
  "IDBI Education Loan": { rate: "From 9.25% p.a.", processingTime: "3 business days", benefits: ["Study abroad support", "Moratorium guidance"], accent: "from-indigo-600 to-sky-500" },
  "IDBI Assured FD": { rate: "Up to 7.00% p.a.", processingTime: "Instant", benefits: ["Predictable returns", "Loan against deposit"], accent: "from-amber-400 to-orange-600" },
  "IDBI Rewards Credit Card": { rate: "As per card terms", processingTime: "24 hours", benefits: ["Rewards and fuel value", "Spend controls"], accent: "from-rose-500 to-amber-500" },
  "IDBI Secure Life Cover": { rate: "Premium based", processingTime: "2 business days", benefits: ["Family protection", "Tax-aware planning"], accent: "from-emerald-500 to-teal-700" },
  "IDBI Wealth Builder": { rate: "Market linked", processingTime: "15 minutes", benefits: ["Risk profiling", "Goal-based portfolios"], accent: "from-fuchsia-600 to-blue-600" },
  "IDBI Gold Loan": { rate: "From 9.00% p.a.", processingTime: "45 minutes", benefits: ["Secured liquidity", "Simple repayment"], accent: "from-yellow-500 to-amber-700" }
};

const iconMap: Record<string, LucideIcon> = {
  Savings: PiggyBank,
  Loan: Landmark,
  FD: BadgeIndianRupee,
  "Credit Card": CreditCard,
  Insurance: ShieldCheck,
  Investment: TrendingUp,
  Wealth: Gem
};

function iconFor(category: string) {
  return iconMap[category] ?? WalletCards;
}

function metaFor(product: Product): ProductMeta {
  return metaByName[product.name] ?? {
    rate: product.interestRate ?? "Indicative rates",
    processingTime: "24-48 hours",
    benefits: product.features?.slice(0, 2) ?? ["Digital service", "RM support"],
    accent: "from-idbi-blue to-emerald-500"
  };
}

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>(fallbackProducts);
  const [category, setCategory] = useState("All");
  const [query, setQuery] = useState("");
  const [compare, setCompare] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/products")
      .then(({ data }) => {
        const liveProducts = Array.isArray(data) ? data as Product[] : [];
        const liveNames = new Set(liveProducts.map((p) => p.name));
        const supplemented = [...liveProducts, ...fallbackProducts.filter((p) => !liveNames.has(p.name))].slice(0, 10);
        setProducts(supplemented.length ? supplemented : fallbackProducts);
        setError("");
      })
      .catch(() => setError("Live product data is unavailable. Showing standard banking product guidance."))
      .finally(() => setLoading(false));
  }, []);

  const categories = ["All", ...Array.from(new Set(products.map((p) => p.category)))];
  const visible = useMemo(() => {
    const scoped = category === "All" ? products : products.filter((p) => p.category === category);
    const term = query.trim().toLowerCase();
    if (!term) return scoped;
    return scoped.filter((p) => [p.name, p.category, p.summary, ...(p.features ?? []), ...(p.eligibility ?? [])].join(" ").toLowerCase().includes(term));
  }, [category, products, query]);
  const comparedProducts = products.filter((p) => compare.includes(p._id));

  function toggleCompare(id: string) {
    setCompare((items) => items.includes(id) ? items.filter((item) => item !== id) : [...items, id].slice(-3));
  }

  return <main className="mx-auto max-w-7xl px-4 py-10">
    <motion.section initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="rounded-lg bg-[linear-gradient(135deg,#061529,#073b75_55%,#0a6fd8)] p-6 text-white shadow-soft md:p-8">
      <div className="grid gap-6 lg:grid-cols-[1fr_360px] lg:items-end">
        <div>
          <p className="inline-flex items-center gap-2 rounded-lg bg-white/12 px-3 py-2 text-sm font-black text-blue-50 backdrop-blur"><Sparkles size={16} className="text-amber-300" />AI-curated product catalogue</p>
          <h1 className="mt-4 text-4xl font-black tracking-tight md:text-5xl">Bank Products</h1>
          <p className="mt-3 max-w-3xl text-lg leading-8 text-blue-50">Savings, current accounts, deposits, cards, insurance, investments and loans presented with rates, eligibility, processing time and clear next actions.</p>
          {loading && <p className="mt-3 text-sm font-semibold text-blue-100">Loading product catalogue...</p>}
          {error && <p className="mt-3 rounded-lg bg-amber-300/18 px-3 py-2 text-sm font-bold text-amber-100">{error}</p>}
        </div>
        <div className="rounded-lg border border-white/18 bg-white/12 p-4 backdrop-blur-xl">
          <div className="flex items-center gap-2 text-sm font-black text-blue-50"><Filter size={16} />Smart discovery</div>
          <div className="mt-3 flex h-3 overflow-hidden rounded-full bg-white/18">
            <span className="w-5/12 bg-emerald-300" />
            <span className="w-4/12 bg-amber-300" />
            <span className="w-3/12 bg-white/80" />
          </div>
          <p className="mt-3 text-sm text-blue-100">Filter, compare and route customers directly to lead capture. Showing {products.length} banking products.</p>
        </div>
      </div>
    </motion.section>

    <section className="mt-6 grid gap-3 lg:grid-cols-[1fr_340px]">
      <div className="glass-panel flex gap-2 overflow-auto rounded-lg p-2">
        {categories.map((c) => <button key={c} onClick={() => setCategory(c)} className={`inline-flex shrink-0 items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-black ${category === c ? "bg-idbi-navy text-white shadow-sm" : "bg-white text-slate-700 hover:bg-idbi-sky hover:text-idbi-navy dark:bg-slate-900 dark:text-slate-200"}`}>
          {c === "All" ? <WalletCards size={16} /> : (() => { const Icon = iconFor(c); return <Icon size={16} />; })()}{c}
        </button>)}
      </div>
      <label className="glass-panel flex items-center gap-2 rounded-lg px-4 py-2">
        <Search size={18} className="text-slate-400" />
        <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search products" className="min-w-0 flex-1 bg-transparent py-2 text-sm font-semibold outline-none placeholder:text-slate-400 dark:text-white" />
      </label>
    </section>

    {comparedProducts.length > 0 && <motion.section initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="mt-6 rounded-lg border border-idbi-blue/20 bg-white/85 p-4 shadow-soft backdrop-blur-xl dark:border-slate-800 dark:bg-slate-900/85">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 font-black text-slate-950 dark:text-white"><Scale size={18} className="text-idbi-blue" />Compare shortlist</div>
        <button onClick={() => setCompare([])} className="text-sm font-black text-idbi-blue hover:text-idbi-navy">Clear</button>
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        {comparedProducts.map((p) => {
          const meta = metaFor(p);
          return <div key={p._id} className="rounded-lg bg-slate-50 p-4 dark:bg-slate-800">
            <p className="text-sm font-black text-slate-950 dark:text-white">{p.name}</p>
            <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
              <span className="rounded-lg bg-white p-2 font-bold text-slate-600 dark:bg-slate-900 dark:text-slate-300">{meta.rate}</span>
              <span className="rounded-lg bg-white p-2 font-bold text-slate-600 dark:bg-slate-900 dark:text-slate-300">{meta.processingTime}</span>
            </div>
          </div>;
        })}
      </div>
    </motion.section>}

    <section className="mt-8 grid auto-rows-fr gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      <AnimateProducts products={visible} compare={compare} onCompare={toggleCompare} />
    </section>

    {!visible.length && !loading && <div className="mt-8 premium-card p-8 text-center text-slate-500">No products match the selected filters.</div>}
  </main>;
}

function AnimateProducts({ products, compare, onCompare }: { products: Product[]; compare: string[]; onCompare: (id: string) => void }) {
  return <>
    {products.map((p, i) => {
      const Icon = iconFor(p.category);
      const meta = metaFor(p);
      return <motion.article key={p._id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .04 }} whileHover={{ y: -7, scale: 1.01 }} className="group premium-card relative flex h-full min-h-[430px] flex-col overflow-hidden p-5">
        <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${meta.accent}`} />
        <div className="mb-5 flex items-start justify-between gap-3">
          <span className={`grid h-12 w-12 place-items-center rounded-lg bg-gradient-to-br ${meta.accent} text-white shadow-lg shadow-idbi-blue/15`}><Icon size={24} /></span>
          <div className="flex flex-wrap justify-end gap-2">
            <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-black text-slate-600 dark:bg-slate-800 dark:text-slate-300">{p.category}</span>
            {p.popular && <span className="inline-flex items-center gap-1 rounded-lg bg-amber-100 px-2.5 py-1 text-xs font-black text-amber-700"><Sparkles size={12} />Popular</span>}
          </div>
        </div>
        <h2 className="text-xl font-black tracking-tight text-slate-950 dark:text-white">{p.name}</h2>
        <p className="mt-3 line-clamp-2 text-sm leading-6 text-slate-600 dark:text-slate-400">{p.summary}</p>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <div className="rounded-lg bg-emerald-50 p-3 dark:bg-emerald-500/10"><p className="text-[11px] font-black uppercase text-emerald-700 dark:text-emerald-300">Interest</p><b className="text-sm text-emerald-900 dark:text-emerald-200">{meta.rate}</b></div>
          <div className="rounded-lg bg-blue-50 p-3 dark:bg-blue-500/10"><p className="text-[11px] font-black uppercase text-idbi-blue">Processing</p><b className="text-sm text-idbi-navy dark:text-blue-200">{meta.processingTime}</b></div>
        </div>
        <div className="mt-4 rounded-lg bg-slate-50 p-3 dark:bg-slate-800">
          <div className="mb-2 flex items-center gap-2 text-xs font-black uppercase text-slate-500"><LifeBuoy size={14} />Eligibility</div>
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">{(p.eligibility ?? ["Valid KYC"]).slice(0, 2).join(" + ")}</p>
        </div>
        <ul className="mt-4 space-y-2 text-sm text-slate-700 dark:text-slate-300">
          {[...meta.benefits, ...(p.features ?? [])].slice(0, 3).map((f, benefitIndex) => <li key={`${p._id}-${benefitIndex}-${f}`} className="flex items-center gap-2"><span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-idbi-sky text-idbi-blue"><TimerReset size={12} /></span>{f}</li>)}
        </ul>
        <div className="mt-auto grid grid-cols-2 gap-2 pt-5">
          <button onClick={() => onCompare(p._id)} className={`secondary-button px-3 py-2 ${compare.includes(p._id) ? "border-idbi-blue bg-idbi-sky text-idbi-navy" : ""}`}><Scale size={16} />Compare</button>
          <Link to="/contact" className="primary-button px-3 py-2 group-hover:shadow-idbi-blue/30">Learn More <ArrowRight size={17} /></Link>
        </div>
      </motion.article>;
    })}
  </>;
}

