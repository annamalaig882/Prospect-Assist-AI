import { motion, useSpring, useTransform } from "framer-motion";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import { ArrowRight, BadgeIndianRupee, Banknote, BriefcaseBusiness, Download, FileText, GraduationCap, Home, Landmark, Loader2, ShieldCheck, Sparkles, TrendingUp } from "lucide-react";
import { api } from "../api/client";

type LoanForm = { loanType: string; monthlyIncome: number; existingEmi: number; amount: number; tenureYears: number; interestRate: number };

const loanTypes = [
  ["personal", "Personal", Banknote],
  ["home", "Home", Home],
  ["vehicle", "Vehicle", Landmark],
  ["education", "Education", GraduationCap],
  ["business", "Business", BriefcaseBusiness]
] as const;

function formatInr(value: number) {
  return `INR ${Math.round(value || 0).toLocaleString("en-IN")}`;
}

function numberOr(value: number | undefined, fallback: number) {
  return Number.isFinite(Number(value)) ? Number(value) : fallback;
}

function calculateEmi(amount: number, annualRate: number, tenureYears: number) {
  const principal = Math.max(numberOr(amount, 0), 0);
  const months = Math.max(numberOr(tenureYears, 1) * 12, 1);
  const monthlyRate = Math.max(numberOr(annualRate, 0), 0) / 12 / 100;
  if (!monthlyRate) return principal / months;
  return principal * monthlyRate * Math.pow(1 + monthlyRate, months) / (Math.pow(1 + monthlyRate, months) - 1);
}

function AnimatedMoney({ value }: { value: number }) {
  const spring = useSpring(0, { stiffness: 80, damping: 20 });
  const display = useTransform(spring, (current) => formatInr(current));
  useEffect(() => { spring.set(value || 0); }, [spring, value]);
  return <motion.span>{display}</motion.span>;
}

function EligibilityRing({ score, eligible }: { score: number; eligible: boolean }) {
  const radius = 45;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  return <div className="relative grid h-36 w-36 place-items-center">
    <svg viewBox="0 0 120 120" className="h-36 w-36 -rotate-90">
      <circle cx="60" cy="60" r={radius} stroke="currentColor" strokeWidth="10" fill="none" className="text-white/20" />
      <motion.circle cx="60" cy="60" r={radius} stroke="currentColor" strokeWidth="10" fill="none" strokeLinecap="round" className={eligible ? "text-emerald-300" : "text-amber-300"} strokeDasharray={circumference} initial={{ strokeDashoffset: circumference }} animate={{ strokeDashoffset: offset }} transition={{ duration: .8, ease: "easeOut" }} />
    </svg>
    <div className="absolute text-center">
      <div className="text-3xl font-black">{score}%</div>
      <div className="text-xs font-bold text-blue-100">fit score</div>
    </div>
  </div>;
}

export default function LoansPage() {
  const { register, handleSubmit, watch, setValue } = useForm<LoanForm>({ defaultValues: { loanType: "home", monthlyIncome: 75000, existingEmi: 5000, amount: 2500000, tenureYears: 15, interestRate: 8.75 } });
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const values = watch();
  const amount = numberOr(values.amount, 2500000);
  const tenureYears = numberOr(values.tenureYears, 15);
  const interestRate = numberOr(values.interestRate, 8.75);
  const monthlyIncome = numberOr(values.monthlyIncome, 75000);
  const existingEmi = numberOr(values.existingEmi, 0);
  const localEmi = calculateEmi(amount, interestRate, tenureYears);
  const totalPayable = localEmi * tenureYears * 12;
  const interestPayable = Math.max(totalPayable - amount, 0);
  const emiToIncome = Math.round(((localEmi + existingEmi) / Math.max(monthlyIncome, 1)) * 100);
  const affordability = result ? Math.min(100, Math.max(8, Math.round((Number(result.recommendedAmount || 0) / Math.max(amount, 1)) * 100))) : Math.max(18, Math.min(96, 100 - emiToIncome + 25));
  const obligationRatio = Math.min(100, Math.round((existingEmi / Math.max(monthlyIncome, 1)) * 100));
  const chartData = useMemo(() => [
    { name: "Principal", value: amount, color: "#0a6fd8" },
    { name: "Interest", value: Math.round(interestPayable), color: "#20c997" }
  ], [amount, interestPayable]);
  const aiRecommendation = emiToIncome <= 45 ? "Strong fit: EMI burden appears manageable. Continue with document readiness and property/product verification." : emiToIncome <= 60 ? "Moderate fit: consider increasing tenure, reducing amount or adding a co-applicant for better comfort." : "Review needed: EMI load is high. Lower the amount or improve income buffer before applying.";

  async function submit(values: LoanForm) {
    setLoading(true);
    setError("");
    try {
      const { loanType, monthlyIncome, existingEmi, amount, tenureYears } = values;
      const { data } = await api.post("/loan/check", { loanType, monthlyIncome, existingEmi, amount, tenureYears });
      setResult(data);
    } catch {
      setError("Live eligibility check is unavailable. Showing client-side EMI recommendation for demo continuity.");
      setResult({ eligible: emiToIncome <= 55, emi: localEmi, rate: interestRate, recommendedAmount: Math.round(amount * Math.min(1, Math.max(.45, affordability / 100))), message: aiRecommendation });
    } finally {
      setLoading(false);
    }
  }

  function downloadPdfReport() {
    const report = window.open("", "_blank", "width=860,height=720");
    if (!report) return;
    report.document.write(`<!doctype html><html><head><title>Loan EMI Report</title><style>body{font-family:Inter,Segoe UI,sans-serif;padding:32px;color:#132238}h1{color:#073b75}.card{border:1px solid #dbe4ef;border-radius:8px;padding:16px;margin:12px 0}.grid{display:grid;grid-template-columns:1fr 1fr;gap:12px}@media print{button{display:none}}</style></head><body><h1>Prospect Assist AI - Loan EMI Report</h1><p>Indicative report for ${values.loanType} loan.</p><div class="grid"><div class="card"><b>Loan amount</b><br>${formatInr(amount)}</div><div class="card"><b>Monthly EMI</b><br>${formatInr(localEmi)}</div><div class="card"><b>Interest rate</b><br>${interestRate}% p.a.</div><div class="card"><b>Tenure</b><br>${tenureYears} years</div><div class="card"><b>Total payable</b><br>${formatInr(totalPayable)}</div><div class="card"><b>AI recommendation</b><br>${aiRecommendation}</div></div><button onclick="window.print()">Download / Save as PDF</button><script>window.onload=()=>setTimeout(()=>window.print(),300)</script></body></html>`);
    report.document.close();
  }

  return <main className="mx-auto max-w-7xl px-4 py-10">
    <motion.section initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="grid gap-6 lg:grid-cols-[.95fr_1.05fr] lg:items-center">
      <div>
        <p className="inline-flex items-center gap-2 rounded-lg bg-idbi-sky px-3 py-2 text-sm font-black text-idbi-navy"><BadgeIndianRupee size={17} />AI-powered loan intelligence</p>
        <h1 className="mt-4 text-4xl font-black tracking-tight text-slate-950 md:text-5xl dark:text-white">Loan Recommendation and EMI Calculator</h1>
        <p className="mt-4 max-w-2xl text-lg leading-8 text-slate-600 dark:text-slate-400">Use sliders to model affordability, interest cost and tenure tradeoffs before requesting a secure relationship manager callback.</p>
      </div>
      <div className="premium-card grid grid-cols-3 gap-3 p-4 text-center">
        <div className="rounded-lg bg-slate-50 p-4 dark:bg-slate-800"><p className="text-xs font-bold text-slate-500">Amount</p><b className="text-lg text-slate-950 dark:text-white">{formatInr(amount)}</b></div>
        <div className="rounded-lg bg-slate-50 p-4 dark:bg-slate-800"><p className="text-xs font-bold text-slate-500">EMI</p><b className="text-lg text-slate-950 dark:text-white">{formatInr(localEmi)}</b></div>
        <div className="rounded-lg bg-slate-50 p-4 dark:bg-slate-800"><p className="text-xs font-bold text-slate-500">Tenure</p><b className="text-lg text-slate-950 dark:text-white">{tenureYears} yrs</b></div>
      </div>
    </motion.section>

    {error && <div className="mt-6 rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm font-semibold text-amber-800">{error}</div>}

    <section className="mt-8 grid gap-6 lg:grid-cols-[1fr_430px]">
      <motion.form initial={{ opacity: 0, x: -18 }} animate={{ opacity: 1, x: 0 }} onSubmit={handleSubmit(submit)} className="premium-card p-6">
        <div className="mb-5 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-black text-slate-950 dark:text-white">EMI cockpit</h2>
            <p className="mt-1 text-sm text-slate-500">Adjust amount, tenure and rate to see the breakdown instantly.</p>
          </div>
          <span className="grid h-11 w-11 place-items-center rounded-lg bg-idbi-sky text-idbi-blue"><TrendingUp size={22} /></span>
        </div>

        <div className="mb-5 grid gap-3 sm:grid-cols-5">
          {loanTypes.map(([value, label, Icon]) => <button key={value} type="button" onClick={() => setValue("loanType", value)} className={`rounded-lg border px-3 py-3 text-sm font-black ${values.loanType === value ? "border-idbi-blue bg-idbi-sky text-idbi-navy" : "border-slate-200 bg-white text-slate-600 hover:border-idbi-blue/40 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300"}`}>
            <Icon className="mx-auto mb-2" size={20} />{label}
          </button>)}
        </div>
        <input type="hidden" {...register("loanType")} />

        <div className="grid gap-5">
          <Slider label="Loan amount" value={amount} min={100000} max={10000000} step={50000} display={formatInr(amount)} onChange={(value) => setValue("amount", value)} />
          <Slider label="Tenure" value={tenureYears} min={1} max={30} step={1} display={`${tenureYears} years`} onChange={(value) => setValue("tenureYears", value)} />
          <Slider label="Interest rate" value={interestRate} min={6} max={18} step={0.05} display={`${interestRate.toFixed(2)}% p.a.`} onChange={(value) => setValue("interestRate", value)} />
        </div>

        <div className="mt-5 grid gap-4 md:grid-cols-2">
          <label className="text-sm font-black text-slate-700 dark:text-slate-200">Monthly income<input type="number" {...register("monthlyIncome", { valueAsNumber: true })} className="premium-input mt-2"/></label>
          <label className="text-sm font-black text-slate-700 dark:text-slate-200">Existing EMI<input type="number" {...register("existingEmi", { valueAsNumber: true })} className="premium-input mt-2"/></label>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <button disabled={loading} className="primary-button">{loading ? <Loader2 className="animate-spin" size={18} /> : <ShieldCheck size={18} />}{loading ? "Checking..." : "Check eligibility"}</button>
          <button type="button" onClick={downloadPdfReport} className="secondary-button"><Download size={18} />Download PDF report</button>
          <Link to="/contact" className="secondary-button"><ArrowRight size={18} />Apply Now</Link>
        </div>
      </motion.form>

      <motion.aside initial={{ opacity: 0, x: 18 }} animate={{ opacity: 1, x: 0 }} className="rounded-lg bg-[linear-gradient(145deg,#061529,#073b75_55%,#0a6fd8)] p-6 text-white shadow-soft">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-bold text-blue-100">Indicative result</p>
            <h2 className="mt-1 text-2xl font-black">Eligibility cockpit</h2>
          </div>
          <EligibilityRing score={affordability} eligible={emiToIncome <= 55 || Boolean(result?.eligible)} />
        </div>

        <div className="mt-5 space-y-5">
          <div>
            <span className="text-sm font-semibold text-blue-100">Monthly EMI</span>
            <div className="mt-1 text-4xl font-black"><AnimatedMoney value={Number(result?.emi ?? localEmi)} /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-lg bg-white/12 p-4 backdrop-blur"><p className="text-xs font-bold text-blue-100">Total interest</p><b className="text-lg">{formatInr(interestPayable)}</b></div>
            <div className="rounded-lg bg-white/12 p-4 backdrop-blur"><p className="text-xs font-bold text-blue-100">Total payable</p><b className="text-lg">{formatInr(totalPayable)}</b></div>
          </div>
          <div className={`rounded-lg p-4 font-black ${emiToIncome <= 55 ? "bg-emerald-400 text-emerald-950" : "bg-amber-300 text-amber-950"}`}>{emiToIncome <= 55 ? "Indicatively eligible" : "Review amount or tenure"}</div>
        </div>

        <div className="mt-6 rounded-lg bg-white/10 p-4 backdrop-blur">
          <div className="mb-3 flex items-center gap-2 text-sm font-black text-blue-50"><FileText size={17} />EMI breakdown</div>
          <div className="h-52">
            <ResponsiveContainer>
              <PieChart>
                <Pie data={chartData} innerRadius={48} outerRadius={74} paddingAngle={4} dataKey="value">
                  {chartData.map((entry) => <Cell key={entry.name} fill={entry.color} />)}
                </Pie>
                <Tooltip formatter={(value: number) => formatInr(Number(value))} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="mt-6 rounded-lg bg-white p-4 text-slate-900">
          <div className="mb-2 flex items-center gap-2 text-sm font-black text-idbi-navy"><Sparkles size={16} />AI recommendation</div>
          <p className="text-sm leading-6 text-slate-600">{result?.message ?? aiRecommendation}</p>
        </div>

        <div className="mt-6 space-y-4">
          {[["EMI to income", Math.min(100, emiToIncome)], ["Existing EMI load", obligationRatio], ["Income buffer", Math.max(0, 100 - emiToIncome)]].map(([label, value]) => <div key={label as string}>
            <div className="mb-2 flex justify-between text-xs font-bold text-blue-100"><span>{label}</span><span>{value}%</span></div>
            <div className="h-2 rounded-full bg-white/16"><motion.div initial={{ width: 0 }} animate={{ width: `${value}%` }} className="h-2 rounded-full bg-white" /></div>
          </div>)}
        </div>
      </motion.aside>
    </section>
  </main>;
}

function Slider({ label, value, min, max, step, display, onChange }: { label: string; value: number; min: number; max: number; step: number; display: string; onChange: (value: number) => void }) {
  return <label className="rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
    <div className="mb-3 flex items-center justify-between gap-3 text-sm">
      <span className="font-black text-slate-700 dark:text-slate-200">{label}</span>
      <b className="rounded-lg bg-white px-3 py-1 text-idbi-blue shadow-sm dark:bg-slate-900">{display}</b>
    </div>
    <input type="range" min={min} max={max} step={step} value={value} onChange={(event) => onChange(Number(event.target.value))} className="accent-idbi-blue w-full" />
  </label>;
}
