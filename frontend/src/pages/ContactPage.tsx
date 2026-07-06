import { motion } from "framer-motion";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Link } from "react-router-dom";
import { ArrowRight, Bot, Building2, CheckCircle2, Clock3, Headphones, Mail, MapPin, MessageSquareText, Phone, ShieldCheck, Sparkles, UserRound } from "lucide-react";
import { api } from "../api/client";

type LeadForm = { name: string; phone: string; email: string; city: string; occupation: string; monthlyIncome: number; interestedProduct: string; preferredContactTime: string };

const contactCards = [
  [Phone, "Phone banking", "1800-209-4324", "Customer support and lead callback coordination"],
  [Mail, "Email desk", "support@idbi.example", "Product queries and document readiness"],
  [Building2, "Digital branch", "Mumbai, Maharashtra", "AI-assisted prospect routing hub"]
] as const;

const faqs = [
  ["Is this a final approval?", "No. The platform provides indicative recommendations. Final approval depends on bank policy, verification and eligibility checks."],
  ["Can I request a callback?", "Yes. Submit the form or use the AI assistant. The lead is scored and made available to authorized admins."],
  ["Which languages are supported?", "The assistant experience supports English, Hindi and Tamil for product discovery prompts."],
  ["Can reports be exported?", "Admins can export leads and analytics reports from the dashboard for relationship manager follow-up."]
] as const;

export default function ContactPage() {
  const { register, handleSubmit, reset } = useForm<LeadForm>();
  const [lead, setLead] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function submit(values: LeadForm) {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.post("/lead", values);
      setLead(data);
      reset();
    } catch {
      setError("We could not submit the lead right now. Please verify the details and try again.");
    } finally {
      setLoading(false);
    }
  }

  return <main className="relative mx-auto max-w-7xl px-4 py-10">
    <section className="grid gap-8 lg:grid-cols-[.82fr_1.18fr]">
      <motion.div initial={{ opacity: 0, x: -18 }} animate={{ opacity: 1, x: 0 }} className="space-y-6">
        <div className="rounded-lg bg-[linear-gradient(145deg,#061529,#073b75_60%,#0a6fd8)] p-7 text-white shadow-soft">
          <p className="inline-flex items-center gap-2 rounded-lg bg-white/12 px-3 py-2 text-sm font-black text-blue-50 backdrop-blur"><Headphones size={16} />Secure relationship manager callback</p>
          <h1 className="mt-5 text-4xl font-black tracking-tight md:text-5xl">Lead Generation Form</h1>
          <p className="mt-4 text-lg leading-8 text-blue-50">Share prospect details for a secure callback. The platform scores the lead and stores it for admin follow-up.</p>
          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            {["AI scored", "Banking safe", "RM ready"].map((item) => <div key={item} className="rounded-lg bg-white/12 p-3 text-sm font-black backdrop-blur"><CheckCircle2 className="mb-2 text-emerald-300" size={18} />{item}</div>)}
          </div>
        </div>

        {lead && <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} className="rounded-lg border border-emerald-200 bg-emerald-50 p-5 text-emerald-800 shadow-sm">
          <CheckCircle2 className="mb-2" size={22}/>
          <b>Lead submitted successfully.</b>
          <p className="mt-1 text-sm leading-6">Lead score: {lead.score}/100. Status: {lead.status}. A relationship manager can follow up from the admin dashboard.</p>
        </motion.div>}
        {error && <div className="rounded-lg border border-red-200 bg-red-50 p-5 text-sm font-semibold text-red-700">{error}</div>}

        <div className="grid gap-3">
          {contactCards.map(([Icon, title, value, text], i) => <motion.div key={title} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .05 }} className="premium-card flex gap-4 p-5">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-lg bg-idbi-sky text-idbi-blue"><Icon size={21} /></span>
            <div><h2 className="font-black text-slate-950 dark:text-white">{title}</h2><p className="mt-1 text-sm font-bold text-idbi-blue">{value}</p><p className="mt-1 text-sm leading-6 text-slate-500 dark:text-slate-400">{text}</p></div>
          </motion.div>)}
        </div>
      </motion.div>

      <motion.form initial={{ opacity: 0, x: 18 }} animate={{ opacity: 1, x: 0 }} onSubmit={handleSubmit(submit)} className="premium-card p-6 md:p-7">
        <div className="mb-6 flex items-center justify-between gap-4">
          <div>
            <p className="text-sm font-black uppercase text-idbi-blue">Prospect profile</p>
            <h2 className="text-2xl font-black tracking-tight text-slate-950 dark:text-white">Capture customer intent</h2>
          </div>
          <span className="grid h-12 w-12 place-items-center rounded-lg bg-slate-950 text-white"><UserRound size={23} /></span>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <label className="text-sm font-black text-slate-700 dark:text-slate-200"><span className="mb-2 flex items-center gap-2"><UserRound size={15}/>Name</span><input required placeholder="Name" {...register("name")} className="premium-input"/></label>
          <label className="text-sm font-black text-slate-700 dark:text-slate-200"><span className="mb-2 flex items-center gap-2"><Phone size={15}/>Phone</span><input required placeholder="Phone" {...register("phone")} className="premium-input"/></label>
          <label className="text-sm font-black text-slate-700 dark:text-slate-200"><span className="mb-2 flex items-center gap-2"><Mail size={15}/>Email</span><input required type="email" placeholder="Email" {...register("email")} className="premium-input"/></label>
          <label className="text-sm font-black text-slate-700 dark:text-slate-200"><span className="mb-2 flex items-center gap-2"><MapPin size={15}/>City</span><input required placeholder="City" {...register("city")} className="premium-input"/></label>
          <label className="text-sm font-black text-slate-700 dark:text-slate-200">Occupation<input required placeholder="Occupation" {...register("occupation")} className="premium-input mt-2"/></label>
          <label className="text-sm font-black text-slate-700 dark:text-slate-200">Monthly income<input required type="number" placeholder="Monthly income" {...register("monthlyIncome", { valueAsNumber: true })} className="premium-input mt-2"/></label>
          <label className="text-sm font-black text-slate-700 dark:text-slate-200">Interested product<select required {...register("interestedProduct")} className="premium-input mt-2"><option value="">Interested product</option><option>Savings Account</option><option>Home Loan</option><option>Personal Loan</option><option>Education Loan</option><option>Vehicle Loan</option><option>Credit Card</option><option>Fixed Deposit</option><option>Insurance</option><option>Investment</option></select></label>
          <label className="text-sm font-black text-slate-700 dark:text-slate-200">Preferred contact time<select required {...register("preferredContactTime")} className="premium-input mt-2"><option value="">Preferred contact time</option><option>Morning</option><option>Afternoon</option><option>Evening</option></select></label>
        </div>
        <button disabled={loading} className="primary-button mt-6 w-full">{loading ? "Submitting lead..." : "Submit lead"}<ArrowRight size={18} /></button>
      </motion.form>
    </section>

    <section className="mt-8 grid gap-6 lg:grid-cols-[1fr_380px]">
      <div className="premium-card overflow-hidden">
        <div className="p-5">
          <p className="text-sm font-black uppercase text-idbi-blue">Branch locator</p>
          <h2 className="mt-1 text-2xl font-black text-slate-950 dark:text-white">Google Map</h2>
        </div>
                <div className="relative h-[360px] overflow-hidden border-t border-slate-200 bg-[linear-gradient(135deg,#e8f4ff,#f8fbff)] dark:border-slate-800">
          <div className="absolute inset-0 opacity-80" style={{ backgroundImage: "linear-gradient(30deg, transparent 48%, rgba(10,111,216,.18) 49%, rgba(10,111,216,.18) 51%, transparent 52%), linear-gradient(120deg, transparent 44%, rgba(32,201,151,.18) 45%, rgba(32,201,151,.18) 47%, transparent 48%), linear-gradient(0deg, rgba(15,23,42,.06) 1px, transparent 1px), linear-gradient(90deg, rgba(15,23,42,.06) 1px, transparent 1px)", backgroundSize: "180px 180px, 220px 220px, 42px 42px, 42px 42px" }} />
          <iframe title="IDBI location map" className="absolute inset-0 h-full w-full border-0 opacity-0" loading="eager" referrerPolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=IDBI%20Bank%20Mumbai&output=embed" />
          <div className="absolute left-1/2 top-1/2 w-[82%] -translate-x-1/2 -translate-y-1/2 rounded-lg border border-white/80 bg-white/90 p-5 text-center shadow-soft backdrop-blur-xl">
            <span className="mx-auto grid h-12 w-12 place-items-center rounded-lg bg-idbi-navy text-white"><MapPin size={23} /></span>
            <h3 className="mt-3 text-xl font-black text-slate-950">IDBI Bank Mumbai</h3>
            <p className="mt-2 text-sm leading-6 text-slate-500">Google Maps embed with offline-safe visual fallback for demos.</p>
            <a className="secondary-button mt-4 px-4 py-2" href="https://www.google.com/maps?q=IDBI%20Bank%20Mumbai" target="_blank" rel="noreferrer">Open in Google Maps <ArrowRight size={16} /></a>
          </div>
        </div>
      </div>

      <div className="grid gap-6">
        <div className="premium-card p-5">
          <div className="mb-4 flex items-center gap-2"><Clock3 size={20} className="text-idbi-blue" /><h2 className="text-xl font-black text-slate-950 dark:text-white">Business hours</h2></div>
          <div className="space-y-3 text-sm">
            {[ ["Monday - Friday", "10:00 AM - 5:00 PM"], ["Saturday", "10:00 AM - 2:00 PM"], ["Sunday", "Digital support only"] ].map(([day, time]) => <div key={day} className="flex justify-between rounded-lg bg-slate-50 p-3 dark:bg-slate-800"><b className="text-slate-700 dark:text-slate-200">{day}</b><span className="text-slate-500 dark:text-slate-400">{time}</span></div>)}
          </div>
        </div>
        <div className="rounded-lg bg-slate-950 p-5 text-white">
          <div className="flex items-center gap-2 text-sm font-black"><ShieldCheck size={18} />Secure handoff</div>
          <p className="mt-2 text-sm leading-6 text-slate-300">Every submitted lead keeps product intent, preferred contact time and score ready for admin follow-up.</p>
        </div>
      </div>
    </section>

    <section className="mt-8 premium-card p-6">
      <div className="mb-5 flex items-center gap-2"><Sparkles size={20} className="text-idbi-blue" /><h2 className="text-2xl font-black text-slate-950 dark:text-white">FAQ</h2></div>
      <div className="grid gap-4 md:grid-cols-2">
        {faqs.map(([question, answer]) => <details key={question} className="rounded-lg border border-slate-200 bg-slate-50 p-4 open:bg-white dark:border-slate-800 dark:bg-slate-900 dark:open:bg-slate-950">
          <summary className="cursor-pointer text-sm font-black text-slate-900 dark:text-white">{question}</summary>
          <p className="mt-3 text-sm leading-6 text-slate-600 dark:text-slate-400">{answer}</p>
        </details>)}
      </div>
    </section>

    <Link to="/chat" className="fixed bottom-5 right-5 z-30 inline-flex items-center gap-2 rounded-lg bg-idbi-navy px-4 py-3 text-sm font-black text-white shadow-2xl shadow-idbi-blue/30 hover:-translate-y-1">
      <span className="relative grid h-8 w-8 place-items-center rounded-lg bg-white/15"><Bot size={18} /><span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-emerald-300" /></span>
      <span className="hidden sm:inline">AI chatbot</span><MessageSquareText size={17} />
    </Link>
  </main>;
}
