import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import { Bot, BrainCircuit, CalendarClock, CheckCircle2, Clipboard, Clock3, FileCheck2, Gauge, Headphones, Languages, Mic, Moon, PhoneCall, RefreshCcw, Save, Send, ShieldCheck, Sparkles, Sun, UserRound, Volume2 } from "lucide-react";
import { api } from "../api/client";
import { Toast } from "../components/Toast";

type Message = {
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  intent?: string;
  buyingIntent?: boolean;
  leadActions?: string[];
  confidence?: number;
  leadScore?: number;
  reasons?: string[];
  followUps?: string[];
};

type LeadForm = {
  name: string;
  phone: string;
  email: string;
  city: string;
  occupation: string;
  monthlyIncome: string;
  interestedProduct: string;
  preferredContactTime: string;
};

const suggestions = [
  "Which savings account is best for me?",
  "I need a personal loan",
  "Calculate EMI for a home loan",
  "Tell me about fixed deposits",
  "Education loan eligibility",
  "मुझे पर्सनल लोन चाहिए",
  "FD வட்டி விகிதம் என்ன?"
];

const initialLead: LeadForm = {
  name: "",
  phone: "",
  email: "",
  city: "",
  occupation: "",
  monthlyIncome: "",
  interestedProduct: "",
  preferredContactTime: "Morning"
};

function nowIso() {
  return new Date().toISOString();
}

function formatTime(value: string) {
  return new Intl.DateTimeFormat("en-IN", { hour: "2-digit", minute: "2-digit" }).format(new Date(value));
}

function detectLanguage(text: string) {
  if (/[\u0B80-\u0BFF]/.test(text)) return "ta";
  if (/[\u0900-\u097F]/.test(text)) return "hi";
  return "en";
}

function inferIntent(text: string, fallback = "Banking assistance") {
  const lower = text.toLowerCase();
  if (/home|housing|emi|घर|வீடு/.test(lower)) return "Home Loan";
  if (/personal|पर्सनल|தனிநபர்/.test(lower)) return "Personal Loan";
  if (/fd|fixed|deposit|फिक्स्ड|வைப்பு/.test(lower)) return "Fixed Deposit";
  if (/credit|card|कार्ड|கார்டு/.test(lower)) return "Credit Card";
  if (/education|study|शिक्षा|கல்வி/.test(lower)) return "Education Loan";
  if (/savings|account|बचत|சேமிப்பு/.test(lower)) return "Savings Account";
  return fallback;
}

function isCorrupted(text: string) {
  const questionRuns = (text.match(/\?{3,}/g) ?? []).length;
  return !text.trim() || text.includes(String.fromCharCode(0xfffd)) || questionRuns > 0 || /^[\s?]+$/.test(text);
}

function cleanAssistantText(text: string, intent: string, lang: string) {
  if (!isCorrupted(text)) return text;
  if (lang === "hi") return `${intent} के लिए आपकी प्रोफाइल, आय और दस्तावेजों के आधार पर पात्रता देखी जाएगी। मैं EMI, जरूरी दस्तावेज और अगले कदम समझा सकता हूं।`;
  if (lang === "ta") return `${intent} பற்றி உங்கள் வருமானம், தேவைகள் மற்றும் ஆவணங்களின் அடிப்படையில் வழிகாட்டலாம். EMI, தகுதி மற்றும் அடுத்த படிகளை நான் விளக்குகிறேன்.`;
  return `For ${intent}, I can guide you on eligibility, indicative rates, EMI planning and the next secure callback step.`;
}

function buildInsights(text: string, intent?: string, buyingIntent?: boolean) {
  const chosenIntent = intent || inferIntent(text);
  const hasNumbers = /\d/.test(text);
  const confidence = Math.min(97, Math.max(78, 82 + (buyingIntent ? 8 : 0) + (hasNumbers ? 5 : 0) + (chosenIntent !== "Banking assistance" ? 4 : 0)));
  const leadScore = Math.min(99, Math.max(45, confidence - 9 + (buyingIntent ? 10 : 0)));
  const reasons = [
    `${chosenIntent} intent was detected from the conversation context.`,
    hasNumbers ? "The message includes financial figures, improving recommendation confidence." : "The assistant is using product-fit signals until exact financial figures are shared.",
    buyingIntent ? "The customer showed buying intent, so callback actions are prioritized." : "No hard commitment detected yet, so education-first follow-up is recommended."
  ];
  const followUpsByIntent: Record<string, string[]> = {
    "Home Loan": ["What EMI fits a monthly income of INR 75,000?", "Which documents are needed for a home loan?", "Can I compare tenure options?"],
    "Personal Loan": ["What is my indicative personal loan eligibility?", "How fast can processing happen?", "What documents should I keep ready?"],
    "Fixed Deposit": ["Which FD tenure gives stable returns?", "Can I get a loan against FD?", "How does nomination work?"],
    "Credit Card": ["Which card suits fuel and shopping spends?", "What income proof is required?", "How do reward points work?"],
    "Education Loan": ["What is the moratorium period?", "Is a co-applicant required?", "Can overseas study be funded?"],
    "Savings Account": ["Can I open this digitally?", "What debit card benefits are available?", "What KYC documents are needed?"]
  };
  return { confidence, leadScore, reasons, followUps: followUpsByIntent[chosenIntent] ?? ["Which product should I compare?", "Can I check eligibility?", "Schedule a callback for me"], chosenIntent };
}

declare global { interface Window { webkitSpeechRecognition?: any; SpeechRecognition?: any } }

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([{ role: "assistant", content: "Hello, I am Prospect Assist AI. How can I help with your banking needs today?", timestamp: nowIso(), confidence: 94, leadScore: 62, reasons: ["The assistant is ready to classify product intent.", "Share income, tenure or product preference for a sharper recommendation."], followUps: ["I need a home loan", "Tell me about FD", "मुझे सेविंग अकाउंट चाहिए"] }]);
  const [input, setInput] = useState("");
  const [sessionId, setSessionId] = useState(localStorage.getItem("prospect_session") ?? "");
  const [typing, setTyping] = useState(false);
  const [dark, setDark] = useState(false);
  const [toast, setToast] = useState("");
  const [leadOpen, setLeadOpen] = useState(false);
  const [leadSubmitting, setLeadSubmitting] = useState(false);
  const [leadForm, setLeadForm] = useState<LeadForm>(initialLead);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const canSpeak = useMemo(() => "speechSynthesis" in window, []);
  const currentIntent = [...messages].reverse().find((m) => m.intent)?.intent ?? leadForm.interestedProduct;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, typing, leadOpen]);

  async function send(text = input) {
    if (!text.trim() || typing) return;
    const outgoing = text.trim();
    const lang = detectLanguage(outgoing);
    setMessages((m) => [...m, { role: "user", content: outgoing, timestamp: nowIso() }]);
    setInput("");
    setTyping(true);
    try {
      const { data } = await api.post("/chat", { message: outgoing, sessionId: sessionId || undefined });
      localStorage.setItem("prospect_session", data.sessionId);
      setSessionId(data.sessionId);
      const insight = buildInsights(`${outgoing} ${data.response ?? ""}`, data.intent, data.buyingIntent);
      const assistantMessage: Message = {
        role: "assistant",
        content: cleanAssistantText(data.response, insight.chosenIntent, lang),
        timestamp: data.timestamp ?? nowIso(),
        intent: data.intent || insight.chosenIntent,
        buyingIntent: data.buyingIntent,
        leadActions: data.leadActions ?? [],
        confidence: data.confidence ?? insight.confidence,
        leadScore: data.leadScore ?? insight.leadScore,
        reasons: data.reasons ?? insight.reasons,
        followUps: data.followUps ?? insight.followUps
      };
      setMessages((m) => [...m, assistantMessage]);
      if (data.buyingIntent) {
        setLeadOpen(true);
        setLeadForm((form) => ({ ...form, interestedProduct: data.intent || insight.chosenIntent || form.interestedProduct }));
      }
    } catch {
      const intent = inferIntent(outgoing);
      const insight = buildInsights(outgoing, intent, false);
      setMessages((m) => [...m, { role: "assistant", content: cleanAssistantText("", intent, lang), timestamp: nowIso(), intent, confidence: insight.confidence, leadScore: insight.leadScore, reasons: insight.reasons, followUps: insight.followUps }]);
    } finally {
      setTyping(false);
    }
  }

  function listen() {
    const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!Speech) return notify("Voice input is not supported in this browser");
    const recog = new Speech();
    recog.lang = "en-IN";
    recog.onresult = (event: any) => setInput(event.results[0][0].transcript);
    recog.start();
  }

  function speak(text: string) {
    if (canSpeak) window.speechSynthesis.speak(new SpeechSynthesisUtterance(text));
  }

  function notify(message: string) {
    setToast(message);
    window.setTimeout(() => setToast(""), 2200);
  }

  function updateLead(field: keyof LeadForm, value: string) {
    setLeadForm((form) => ({ ...form, [field]: value }));
  }

  async function submitLead(event: FormEvent) {
    event.preventDefault();
    setLeadSubmitting(true);
    try {
      const payload = { ...leadForm, monthlyIncome: Number(leadForm.monthlyIncome), interestedProduct: leadForm.interestedProduct || currentIntent || "Banking Product", source: "chat" };
      const { data } = await api.post("/lead", payload);
      notify(`Lead submitted. Score ${data.score}/100`);
      setLeadOpen(false);
      setLeadForm({ ...initialLead, interestedProduct: currentIntent || "" });
    } catch {
      notify("Please check the lead details and try again");
    } finally {
      setLeadSubmitting(false);
    }
  }

  function startLead(action: string, intent?: string) {
    setLeadOpen(true);
    const preferredContactTime = action === "Schedule Callback" ? "Evening" : leadForm.preferredContactTime;
    setLeadForm((form) => ({ ...form, interestedProduct: intent || currentIntent || form.interestedProduct, preferredContactTime }));
  }

  function restart() {
    localStorage.removeItem("prospect_session");
    setSessionId("");
    setLeadOpen(false);
    setLeadForm(initialLead);
    setMessages([{ role: "assistant", content: "New chat started. What banking product can I help you explore?", timestamp: nowIso(), confidence: 94, leadScore: 62, reasons: ["The conversation context has been reset."], followUps: ["I need a personal loan", "FD வட்டி விகிதம் என்ன?", "मुझे होम लोन चाहिए"] }]);
  }

  return <main className={dark ? "dark" : ""}>
    <section className="min-h-[calc(100vh-140px)] bg-[linear-gradient(180deg,#f8fbff,#eef5ff)] px-4 py-8 dark:bg-[linear-gradient(180deg,#020617,#0f172a)]">
      <div className="mx-auto grid max-w-7xl gap-6 lg:grid-cols-[340px_1fr]">
        <motion.aside initial={{ opacity: 0, x: -18 }} animate={{ opacity: 1, x: 0 }} className="glass-panel rounded-lg p-5">
          <div className="mb-5 flex items-start justify-between gap-3">
            <div>
              <p className="inline-flex items-center gap-2 rounded-lg bg-idbi-sky px-3 py-1.5 text-xs font-black text-idbi-navy"><Sparkles size={14} />Gemini-ready assistant</p>
              <h1 className="mt-3 text-2xl font-black tracking-tight text-slate-950 dark:text-white">AI Banking Assistant</h1>
              <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">Ask in English, Hindi or Tamil. The UI preserves Indic scripts and adds explainable recommendation signals.</p>
            </div>
            <button title="Dark mode" onClick={() => setDark(!dark)} className="icon-button">{dark ? <Sun size={18}/> : <Moon size={18}/>}</button>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white/80 p-4 dark:border-slate-800 dark:bg-slate-900/80">
            <div className="mb-3 flex items-center gap-2 text-sm font-black text-slate-800 dark:text-slate-100"><Languages size={17} />Suggested prompts</div>
            <div className="space-y-2">
              {suggestions.map((s, i) => <motion.button key={s} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * .04 }} onClick={() => send(s)} disabled={typing} className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-left text-sm font-semibold text-slate-700 hover:-translate-y-0.5 hover:border-idbi-blue/40 hover:bg-idbi-sky disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-200 dark:hover:bg-slate-800">{s}</motion.button>)}
            </div>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-2">
            <button onClick={() => notify("Conversation saved automatically")} className="secondary-button px-3 py-2"><Save size={16} />Save</button>
            <button onClick={restart} className="secondary-button px-3 py-2"><RefreshCcw size={16} />Restart</button>
          </div>
          <div className="mt-4 rounded-lg bg-slate-950 p-4 text-white dark:bg-white dark:text-slate-950">
            <div className="flex items-center gap-2 text-sm font-bold"><ShieldCheck size={17} />Secure guidance</div>
            <p className="mt-2 text-xs leading-5 opacity-75">Final approval, rates and returns are governed by bank policy and verification.</p>
          </div>
        </motion.aside>

        <motion.section initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} className="flex min-h-[720px] flex-col overflow-hidden rounded-lg border border-slate-200 bg-white shadow-soft dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-col gap-3 border-b border-slate-200 bg-white/90 p-4 backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between dark:border-slate-800 dark:bg-slate-900/90">
            <div className="flex items-center gap-3">
              <span className="relative grid h-12 w-12 place-items-center rounded-lg bg-[linear-gradient(135deg,#073b75,#0a6fd8)] text-white shadow-lg shadow-idbi-blue/20"><Bot size={23} /><span className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full bg-emerald-300 text-[10px] text-emerald-950"><BrainCircuit size={12} /></span></span>
              <div>
                <b className="text-slate-950 dark:text-white">Prospect Assist AI</b>
                <p className="text-sm text-slate-500 dark:text-slate-400">{sessionId ? "Session secured and active" : "New assisted banking session"}</p>
              </div>
            </div>
            <div className="inline-flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-black text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300"><Clock3 size={14} />Live chat</div>
          </div>

          <div className="flex-1 space-y-5 overflow-auto bg-slate-50/70 p-4 dark:bg-slate-950/45">
            <AnimatePresence initial={false}>
              {messages.map((m, idx) => <motion.div key={`${m.timestamp}-${idx}`} initial={{ opacity: 0, y: 14, scale: .98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: .22 }} className={`flex gap-3 ${m.role === "user" ? "justify-end" : "justify-start"}`}>
                {m.role === "assistant" && <span className="mt-1 grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-[linear-gradient(135deg,#073b75,#0a6fd8)] text-white shadow-md"><Bot size={19} /></span>}
                <div className={`max-w-[88%] rounded-lg px-4 py-3 text-sm leading-6 shadow-sm md:max-w-[76%] ${m.role === "user" ? "bg-idbi-blue text-white" : "border border-slate-200 bg-white text-slate-800 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100"}`}>
                  <div className="whitespace-pre-line font-[Inter,'Nirmala_UI','Noto_Sans_Devanagari','Noto_Sans_Tamil',sans-serif]">{m.content}</div>
                  {m.role === "assistant" && <div className="mt-3 grid gap-2 sm:grid-cols-2">
                    <span className="inline-flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-xs font-black text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300"><Gauge size={14} />Lead score {m.leadScore ?? 62}/100</span>
                    <span className="inline-flex items-center gap-2 rounded-lg bg-blue-50 px-3 py-2 text-xs font-black text-idbi-blue dark:bg-blue-500/10 dark:text-blue-200"><CheckCircle2 size={14} />Confidence {m.confidence ?? 90}%</span>
                  </div>}
                  <div className={`mt-3 flex flex-wrap items-center justify-between gap-3 text-[11px] ${m.role === "user" ? "text-blue-50" : "text-slate-500 dark:text-slate-400"}`}>
                    <span>{formatTime(m.timestamp)}</span>
                    {m.role === "assistant" && <span className="rounded bg-slate-100 px-2 py-1 font-bold dark:bg-slate-800">{m.intent || "Banking assistance"}</span>}
                  </div>
                  {m.role === "assistant" && <div className="mt-3 rounded-lg bg-slate-50 p-3 dark:bg-slate-800/80">
                    <div className="mb-2 flex items-center gap-2 text-xs font-black uppercase text-slate-500"><Sparkles size={13} />Why this recommendation?</div>
                    <ul className="space-y-1 text-xs leading-5 text-slate-600 dark:text-slate-300">
                      {(m.reasons ?? []).slice(0, 3).map((reason) => <li key={reason} className="flex gap-2"><span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-idbi-blue" />{reason}</li>)}
                    </ul>
                  </div>}
                  {m.role === "assistant" && <div className="mt-3 flex flex-wrap gap-2">
                    <button title="Copy" onClick={() => navigator.clipboard.writeText(m.content).then(() => notify("Copied"))} className="icon-button h-9 w-9"><Clipboard size={15}/></button>
                    <button title="Read aloud" onClick={() => speak(m.content)} className="icon-button h-9 w-9"><Volume2 size={15}/></button>
                    {m.buyingIntent && (m.leadActions ?? []).map((action) => <button key={action} onClick={() => startLead(action, m.intent)} className="primary-button px-3 py-2 text-xs">{action === "Apply Now" ? <Send size={14}/> : action === "Schedule Callback" ? <CalendarClock size={14}/> : <Headphones size={14}/>} {action}</button>)}
                  </div>}
                  {m.role === "assistant" && Boolean(m.followUps?.length) && <div className="mt-3 flex flex-wrap gap-2">
                    {m.followUps?.map((question) => <button key={question} onClick={() => send(question)} disabled={typing} className="rounded-lg border border-idbi-blue/20 bg-idbi-sky px-3 py-2 text-xs font-black text-idbi-navy hover:-translate-y-0.5 disabled:opacity-50">{question}</button>)}
                  </div>}
                </div>
                {m.role === "user" && <span className="mt-1 grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-slate-950 text-white"><UserRound size={18} /></span>}
              </motion.div>)}
            </AnimatePresence>

            {typing && <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="flex justify-start gap-3">
              <span className="mt-1 grid h-10 w-10 place-items-center rounded-lg bg-[linear-gradient(135deg,#073b75,#0a6fd8)] text-white"><Bot size={19} /></span>
              <div className="rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm shadow-sm dark:border-slate-800 dark:bg-slate-900">
                <span className="typing-dot"></span><span className="typing-dot"></span><span className="typing-dot"></span>
                <span className="ml-3 text-slate-500">AI is analyzing intent</span>
              </div>
            </motion.div>}

            <AnimatePresence>
              {leadOpen && <motion.form initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 12 }} onSubmit={submitLead} className="rounded-lg border border-idbi-blue/20 bg-blue-50/80 p-4 shadow-sm dark:border-slate-700 dark:bg-slate-800">
                <div className="mb-3 flex items-center gap-2 font-black text-idbi-navy dark:text-slate-100"><PhoneCall size={18}/> Secure callback details</div>
                <div className="grid gap-3 md:grid-cols-2">
                  <input required value={leadForm.name} onChange={(e) => updateLead("name", e.target.value)} placeholder="Name" className="premium-input"/>
                  <input required value={leadForm.phone} onChange={(e) => updateLead("phone", e.target.value)} placeholder="Phone" className="premium-input"/>
                  <input required type="email" value={leadForm.email} onChange={(e) => updateLead("email", e.target.value)} placeholder="Email" className="premium-input"/>
                  <input required value={leadForm.city} onChange={(e) => updateLead("city", e.target.value)} placeholder="City" className="premium-input"/>
                  <input required value={leadForm.occupation} onChange={(e) => updateLead("occupation", e.target.value)} placeholder="Occupation" className="premium-input"/>
                  <input required type="number" value={leadForm.monthlyIncome} onChange={(e) => updateLead("monthlyIncome", e.target.value)} placeholder="Monthly income" className="premium-input"/>
                  <input required value={leadForm.interestedProduct || currentIntent || ""} onChange={(e) => updateLead("interestedProduct", e.target.value)} placeholder="Interested product" className="premium-input"/>
                  <select required value={leadForm.preferredContactTime} onChange={(e) => updateLead("preferredContactTime", e.target.value)} className="premium-input"><option>Morning</option><option>Afternoon</option><option>Evening</option></select>
                </div>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button disabled={leadSubmitting} className="primary-button">{leadSubmitting ? "Submitting..." : "Submit lead"}<FileCheck2 size={17} /></button>
                  <button type="button" onClick={() => setLeadOpen(false)} className="secondary-button">Later</button>
                </div>
              </motion.form>}
            </AnimatePresence>
            <div ref={bottomRef}/>
          </div>

          <form onSubmit={(e) => { e.preventDefault(); send(); }} className="flex gap-2 border-t border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <button type="button" title="Voice input" onClick={listen} className="icon-button shrink-0"><Mic size={18}/></button>
            <input value={input} onChange={(e) => setInput(e.target.value)} disabled={typing} className="premium-input min-w-0 flex-1" placeholder="Ask about loans, EMI, savings, cards, FD..."/>
            <button disabled={typing || !input.trim()} className="primary-button shrink-0 px-4"><Send size={18}/></button>
          </form>
        </motion.section>
      </div>
      <Toast message={toast}/>
    </section>
  </main>;
}
