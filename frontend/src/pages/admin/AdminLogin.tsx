import { motion } from "framer-motion";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { Navigate } from "react-router-dom";
import { ArrowRight, Bot, LockKeyhole, ShieldCheck, Sparkles } from "lucide-react";
import { useAuth } from "../../api/AuthContext";

type LoginForm = { email: string; password: string };

export default function AdminLogin() {
  const { admin, login } = useAuth();
  const { register, handleSubmit } = useForm<LoginForm>({ defaultValues: { email: "admin@idbi.local", password: "Admin@12345" } });
  const [error, setError] = useState("");
  if (admin) return <Navigate to="/admin" replace />;
  async function submit(values: LoginForm) { try { await login(values.email, values.password); } catch { setError("Invalid credentials"); } }

  return <main className="grid min-h-[calc(100vh-140px)] place-items-center px-4 py-10">
    <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="grid w-full max-w-5xl overflow-hidden rounded-lg border border-slate-200 bg-white shadow-soft lg:grid-cols-[.95fr_1.05fr] dark:border-slate-800 dark:bg-slate-900">
      <div className="bg-[linear-gradient(145deg,#061529,#073b75_58%,#0a6fd8)] p-8 text-white">
        <p className="inline-flex items-center gap-2 rounded-lg bg-white/12 px-3 py-2 text-sm font-black text-blue-50 backdrop-blur"><Sparkles size={16} className="text-amber-300" />Protected analytics access</p>
        <h1 className="mt-6 text-4xl font-black tracking-tight">Admin Login</h1>
        <p className="mt-4 text-sm leading-6 text-blue-50">Sign in to manage leads, inspect AI conversations, export CSVs and monitor product demand.</p>
        <div className="mt-8 space-y-3">
          {["JWT authenticated", "Lead export enabled", "Demo credentials pre-filled"].map((item) => <div key={item} className="flex items-center gap-3 rounded-lg bg-white/12 p-3 text-sm font-bold backdrop-blur"><ShieldCheck size={17} className="text-emerald-300" />{item}</div>)}
        </div>
      </div>
      <form onSubmit={handleSubmit(submit)} className="p-8">
        <span className="grid h-12 w-12 place-items-center rounded-lg bg-idbi-sky text-idbi-blue"><Bot size={24} /></span>
        <h2 className="mt-5 text-2xl font-black text-slate-950 dark:text-white">Executive cockpit</h2>
        <p className="mt-2 text-sm leading-6 text-slate-500">Default demo credentials are pre-filled and can be changed through environment variables.</p>
        {error && <p className="mt-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-bold text-red-700">{error}</p>}
        <label className="mt-5 block text-sm font-black text-slate-700 dark:text-slate-200">Email<input {...register("email")} className="premium-input mt-2"/></label>
        <label className="mt-4 block text-sm font-black text-slate-700 dark:text-slate-200">Password<input type="password" {...register("password")} className="premium-input mt-2"/></label>
        <button className="primary-button mt-6 w-full"><LockKeyhole size={18} />Login <ArrowRight size={18} /></button>
      </form>
    </motion.section>
  </main>;
}