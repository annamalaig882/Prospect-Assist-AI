import { motion, useSpring, useTransform } from "framer-motion";
import { useEffect, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BarChart3, Bot, BrainCircuit, CheckCircle2, ChevronRight, Code2, Cpu, Database, FileLock2, Fingerprint, Gauge, Languages, Layers3, LineChart, LockKeyhole, MessageSquareText, Network, Server, ShieldCheck, Sparkles, TrendingUp, UserCheck, WalletCards, Workflow, Zap } from "lucide-react";

const features = [
  [MessageSquareText, "Conversational banking", "Guided discovery for accounts, loans, cards, deposits and investments across natural language journeys."],
  [UserCheck, "Lead intelligence", "High-intent prospects are captured with score, context, product intent and preferred callback window."],
  [LineChart, "EMI and eligibility", "Loan checks convert raw affordability inputs into clear EMI guidance and next best actions."],
  [Languages, "Indic-ready", "English, Hindi and Tamil prompts help customers explore options in the language they trust."],
  [BarChart3, "Executive analytics", "Product demand, chat activity and lead momentum are visible in a business-readable dashboard."],
  [LockKeyhole, "Bank-grade posture", "JWT, validation, sanitization, Helmet, CORS and rate limiting support secure operation." ]
] as const;

const stats = [
  [24, "x7", "AI availability"],
  [3, "", "Supported languages"],
  [100, "", "Lead score scale"],
  [10, "+", "Banking products"]
] as const;

const pipeline = [
  [MessageSquareText, "Customer intent", "Chat, product pages and callback forms capture structured demand."],
  [BrainCircuit, "Gemini AI layer", "The assistant interprets need, recommends products and qualifies buying intent."],
  [Database, "Secure records", "Leads, chats and product context stay available for authorized admins."],
  [Network, "RM action", "Dashboard filters, exports and timelines help teams prioritize follow-up."]
] as const;

const timeline = [
  ["01", "Understand", "Customer asks in English, Hindi or Tamil. Intent, language and product category are classified."],
  ["02", "Recommend", "The AI maps needs to banking products with confidence, eligibility hints and next best questions."],
  ["03", "Qualify", "Buying signals become lead scores, callback windows and structured context for follow-up."],
  ["04", "Convert", "Admins review product popularity, funnel movement and high-score prospects for action."]
] as const;

const stack = [
  [Code2, "React + TypeScript"],
  [Zap, "Vite"],
  [BrainCircuit, "Gemini AI"],
  [Server, "Node API"],
  [Database, "MongoDB"],
  [Layers3, "Docker"],
  [BarChart3, "Recharts"],
  [Cpu, "Framer Motion"]
] as const;

const securityBadges = [
  [ShieldCheck, "JWT protected"],
  [Fingerprint, "Validated inputs"],
  [FileLock2, "Sanitized forms"],
  [LockKeyhole, "CORS + Helmet posture"]
] as const;

function AnimatedSection({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <motion.section initial={{ opacity: 1, y: 0 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-80px" }} transition={{ duration: .55, ease: "easeOut" }} className={className}>{children}</motion.section>;
}

function AnimatedCounter({ value, suffix }: { value: number; suffix: string }) {
  const spring = useSpring(0, { stiffness: 70, damping: 18 });
  const display = useTransform(spring, (current) => `${Math.round(current)}${suffix}`);
  useEffect(() => { spring.set(value); }, [spring, value]);
  return <motion.span>{display}</motion.span>;
}

export default function LandingPage() {
  return <main className="overflow-hidden">
    <section className="relative bg-[radial-gradient(circle_at_18%_18%,rgba(32,201,151,.32),transparent_24rem),radial-gradient(circle_at_80%_12%,rgba(243,178,51,.22),transparent_22rem),linear-gradient(135deg,#05111f_0%,#073b75_48%,#0a6fd8_100%)] text-white">
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(255,255,255,.08)_1px,transparent_1px),linear-gradient(180deg,rgba(255,255,255,.07)_1px,transparent_1px)] bg-[size:64px_64px] opacity-30" />
      <div className="relative mx-auto grid min-h-[calc(100vh-150px)] max-w-7xl items-center gap-10 px-4 py-16 lg:grid-cols-[1fr_.92fr]">
        <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .65 }}>
          <div className="mb-5 inline-flex items-center gap-2 rounded-lg border border-white/18 bg-white/12 px-3 py-2 text-sm font-semibold text-blue-50 backdrop-blur-xl">
            <Sparkles size={16} className="text-amber-300" /> IDBI Innovate 2026 | AI fintech acquisition suite
          </div>
          <h1 className="max-w-3xl text-5xl font-black leading-[1.02] tracking-tight md:text-7xl">Prospect Assist AI</h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-blue-50 md:text-xl">A secure AI-powered acquisition platform that recommends suitable banking products, calculates EMI, captures qualified leads and gives executives real-time visibility.</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/chat" className="inline-flex items-center gap-2 rounded-lg bg-white px-5 py-3 font-bold text-idbi-navy shadow-xl shadow-black/20 hover:-translate-y-0.5">Start AI assistant <ArrowRight size={18} /></Link>
            <Link to="/products" className="inline-flex items-center gap-2 rounded-lg border border-white/35 bg-white/10 px-5 py-3 font-bold text-white backdrop-blur hover:-translate-y-0.5 hover:bg-white/16">Explore products <ChevronRight size={18} /></Link>
          </div>
          <div className="mt-8 flex flex-wrap items-center gap-3 text-sm text-blue-50">
            {securityBadges.map(([Icon, item]) => <span key={item} className="inline-flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2 backdrop-blur"><Icon size={15} className="text-emerald-300" />{item}</span>)}
          </div>
        </motion.div>

        <motion.div initial={{ opacity: 0, x: 28 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: .75, delay: .1 }} className="relative">
          <motion.div animate={{ y: [0, -12, 0] }} transition={{ repeat: Infinity, duration: 5.5, ease: "easeInOut" }} className="glass-panel rounded-lg p-4 text-idbi-ink">
            <div className="rounded-lg bg-white p-5 shadow-2xl">
              <div className="mb-5 flex items-center justify-between">
                <div>
                  <p className="text-xs font-bold uppercase text-slate-400">AI workflow illustration</p>
                  <h2 className="text-xl font-black text-slate-950">Prospect conversion engine</h2>
                </div>
                <span className="inline-flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-black text-emerald-700"><Zap size={14} />AI online</span>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {[[Bot, "Ask", "Tamil FD query"], [BrainCircuit, "Classify", "Intent: Deposit"], [Gauge, "Score", "Lead score 84"], [UserCheck, "Route", "RM callback"]].map(([Icon, title, text], i) => <motion.div key={String(title)} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .25 + i * .12 }} className="rounded-lg border border-slate-100 bg-slate-50 p-4">
                  <div className="mb-3 flex items-center justify-between"><span className="grid h-9 w-9 place-items-center rounded-lg bg-idbi-sky text-idbi-blue"><Icon size={18} /></span><span className="text-xs font-black text-slate-400">0{i + 1}</span></div>
                  <p className="font-bold text-slate-900">{String(title)}</p>
                  <p className="mt-1 text-xs text-slate-500">{String(text)}</p>
                </motion.div>)}
              </div>
              <div className="mt-5 rounded-lg bg-[linear-gradient(135deg,#061529,#073b75)] p-4 text-white">
                <div className="mb-3 flex items-center justify-between"><span className="text-sm font-semibold text-blue-100">Conversion funnel</span><TrendingUp size={18} /></div>
                <div className="flex h-24 items-end gap-2">
                  {[88, 72, 61, 46, 34, 28].map((height, i) => <motion.div key={height} initial={{ height: 0 }} animate={{ height: `${height}%` }} transition={{ delay: .5 + i * .08 }} className="flex-1 rounded-t bg-white/80" />)}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>

    <AnimatedSection className="mx-auto -mt-10 max-w-7xl px-4">
      <div className="glass-panel grid gap-3 rounded-lg p-4 md:grid-cols-4">
        {stats.map(([value, suffix, label]) => <div key={label} className="rounded-lg bg-white/80 p-5 text-center shadow-sm dark:bg-slate-900/80">
          <div className="text-3xl font-black text-idbi-blue"><AnimatedCounter value={value} suffix={suffix} /></div>
          <div className="mt-1 text-sm font-semibold text-slate-500 dark:text-slate-400">{label}</div>
        </div>)}
      </div>
    </AnimatedSection>

    <AnimatedSection className="mx-auto max-w-7xl px-4 py-16">
      <div className="mb-8 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-black uppercase text-idbi-blue">How AI works</p>
          <h2 className="mt-2 text-3xl font-black tracking-tight text-slate-950 md:text-4xl dark:text-white">From first question to qualified banking lead</h2>
        </div>
        <Link to="/chat" className="secondary-button w-fit">Try the flow <ArrowRight size={17} /></Link>
      </div>
      <div className="grid gap-4 lg:grid-cols-4">
        {timeline.map(([step, title, text], i) => <motion.article key={title} initial={{ opacity: 1, y: 0 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * .06 }} className="relative rounded-lg border border-slate-200 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900">
          <span className="mb-5 inline-grid h-11 w-11 place-items-center rounded-lg bg-slate-950 text-sm font-black text-white">{step}</span>
          <h3 className="text-lg font-black text-slate-950 dark:text-white">{title}</h3>
          <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-400">{text}</p>
        </motion.article>)}
      </div>
    </AnimatedSection>

    <AnimatedSection className="bg-white/70 py-16 dark:bg-slate-950/70">
      <div className="mx-auto max-w-7xl px-4">
        <div className="mb-8 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-sm font-black uppercase text-emerald-600">Technology stack</p>
            <h2 className="mt-2 text-3xl font-black tracking-tight text-slate-950 md:text-4xl dark:text-white">Built like a production fintech platform</h2>
          </div>
          <span className="inline-flex w-fit items-center gap-2 rounded-lg bg-emerald-50 px-4 py-3 text-sm font-black text-emerald-700"><ShieldCheck size={17} />Banking security posture</span>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stack.map(([Icon, label], i) => <motion.div key={label} initial={{ opacity: 1, scale: 1 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ delay: i * .04 }} className="premium-card flex items-center gap-3 p-4">
            <span className="grid h-11 w-11 place-items-center rounded-lg bg-idbi-sky text-idbi-blue"><Icon size={21} /></span>
            <b className="text-sm text-slate-900 dark:text-white">{label}</b>
          </motion.div>)}
        </div>
      </div>
    </AnimatedSection>

    <AnimatedSection className="mx-auto max-w-7xl px-4 py-16">
      <div className="mb-8 flex items-center gap-3">
        <span className="grid h-12 w-12 place-items-center rounded-lg bg-[linear-gradient(135deg,#0a6fd8,#20c997)] text-white"><Workflow size={24} /></span>
        <div>
          <p className="text-sm font-black uppercase text-emerald-600">Powered by Gemini AI</p>
          <h2 className="text-3xl font-black tracking-tight text-slate-950 dark:text-white">Architecture overview</h2>
        </div>
      </div>
      <div className="grid gap-4 lg:grid-cols-4">
        {pipeline.map(([Icon, title, text], i) => <div key={title} className="premium-card relative p-5">
          <div className="mb-4 flex items-center justify-between">
            <span className="grid h-11 w-11 place-items-center rounded-lg bg-slate-950 text-white"><Icon size={21} /></span>
            <span className="text-xs font-black text-slate-400">0{i + 1}</span>
          </div>
          <h3 className="font-black text-slate-950 dark:text-white">{title}</h3>
          <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-400">{text}</p>
        </div>)}
      </div>
    </AnimatedSection>

    <AnimatedSection className="mx-auto max-w-7xl px-4 pb-16">
      <div className="mb-8 flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-sm font-black uppercase text-idbi-blue">Designed for digital acquisition</p>
          <h2 className="mt-2 text-3xl font-black tracking-tight text-slate-950 md:text-4xl dark:text-white">Banking journeys that feel intelligent and trustworthy</h2>
        </div>
        <Link to="/contact" className="secondary-button w-fit">Generate a lead <ArrowRight size={17} /></Link>
      </div>
      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {features.map(([Icon, title, text], i) => <motion.article key={title} initial={{ opacity: 1, y: 0 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * .06 }} whileHover={{ y: -6 }} className="premium-card p-6">
          <span className="mb-5 grid h-12 w-12 place-items-center rounded-lg bg-idbi-sky text-idbi-blue"><Icon size={23} /></span>
          <h3 className="text-lg font-black text-slate-950 dark:text-white">{title}</h3>
          <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-400">{text}</p>
        </motion.article>)}
      </div>
    </AnimatedSection>
  </main>;
}
