import { useMemo, useState } from 'react';
import { Plus, MapPin, Clock, Users, ThumbsUp, Sparkles, Lock, Clock as Unlock, ChevronRight, ChevronLeft, ImagePlus, CircleCheck as CheckCircle2, Send, Pencil, Loader as Loader2 } from 'lucide-react';
import { useApp, assignDepartment, aiTriageScore } from '../context/AppContext';
import { analyzeIncidentWithAI, fileToDataUrl, type AiTriageResult } from '../services/geminiAiService';
import { CATEGORY_META } from '../data';
import { Modal, TapButton, timeAgo, useLiquidFlow, LiquidPill } from './ui';
import { CATEGORY_VISUALS, CategoryImage } from '../visuals';
import type { Category, Incident } from '../types';

type FilterKey = Category | 'all' | 'resolved';

const FILTERS: { key: FilterKey; label: string; emoji: string }[] = [
  { key: 'all', label: 'All Issues', emoji: '🌐' },
  { key: 'sanitation', label: 'Sanitation & Garbage', emoji: '🧹' },
  { key: 'security', label: 'Security & Fights', emoji: '🛡️' },
  { key: 'medical', label: 'Medical Urgent', emoji: '🚑' },
  { key: 'bullying', label: 'Bullying & Staff', emoji: '⚠️' },
  { key: 'facility', label: 'Facility', emoji: '🔧' },
  { key: 'resolved', label: 'Issues Solved', emoji: '✅' },
];

export function IssueTracker() {
  const { incidents, vouchIncident } = useApp();
  const [filter, setFilter] = useState<FilterKey>('all');
  const [reportOpen, setReportOpen] = useState(false);
  const { containerRef, register, pill, flowing } = useLiquidFlow(filter);

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: incidents.length, resolved: 0 };
    for (const inc of incidents) {
      c[inc.category] = (c[inc.category] || 0) + 1;
      if (inc.resolved) c.resolved += 1;
    }
    return c;
  }, [incidents]);

  const visible = useMemo(() => {
    const list =
      filter === 'all'
        ? incidents
        : filter === 'resolved'
          ? incidents.filter((i) => i.resolved)
          : incidents.filter((i) => i.category === filter);
    const levelOrder: Record<string, number> = { P0: 3, P1: 2, P2: 1 };
    return [...list].sort((a, b) => {
      if (a.resolved !== b.resolved) return a.resolved ? 1 : -1;
      const lvlDiff = (levelOrder[b.level] || 0) - (levelOrder[a.level] || 0);
      if (lvlDiff !== 0) return lvlDiff;
      return b.urgencyScore - a.urgencyScore;
    });
  }, [incidents, filter]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900">
            Live Issue <span className="italic text-emerald-700">Tracker</span>
          </h1>
          <p className="text-sm text-slate-500 mt-1 flex items-center gap-1.5">
            <Sparkles size={14} className="text-lime-600" /> AI triage scans every report and auto-assigns the right crew.
          </p>
        </div>
        <TapButton
          onClick={() => setReportOpen(true)}
          className="self-start sm:self-auto flex items-center gap-2 px-6 py-3 rounded-full bg-lime-400 hover:bg-lime-300 text-slate-950 font-bold text-sm btn-glow"
        >
          <Plus size={18} /> Report New Incident
        </TapButton>
      </div>

      <div ref={containerRef} className="relative flex gap-2 overflow-x-auto pb-2 -mx-1 px-1">
        <LiquidPill pill={pill} flowing={flowing} />
        {FILTERS.map((f) => (
          <TapButton
            key={f.key}
            ref={register(f.key)}
            onClick={() => setFilter(f.key)}
            className={`relative z-10 shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold transition-colors duration-200 ${
              filter === f.key ? 'text-white' : 'btn-glass text-slate-600 hover:text-slate-900'
            }`}
          >
            <span>{f.emoji}</span> {f.label}
            <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-extrabold transition-colors duration-200 ${
              filter === f.key ? 'bg-white/25 text-white' : 'bg-slate-900/10 text-slate-600'
            }`}>
              {counts[f.key] || 0}
            </span>
          </TapButton>
        ))}
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {visible.map((inc, idx) => (
          <IncidentCard key={inc.id} inc={inc} idx={idx} onVouch={() => vouchIncident(inc.id)} />
        ))}
      </div>

      {visible.length === 0 && (
        <div className="glass rounded-3xl p-12 text-center text-slate-500">
          No incidents in this category. Campus is calm here.
        </div>
      )}

      <ReportModal open={reportOpen} onClose={() => setReportOpen(false)} />
    </div>
  );
}

function UrgencyBadge({ score, level }: { score: number; level: string }) {
  const styles: Record<string, string> = {
    P0: 'bg-red-500 text-white shadow-lg shadow-red-500/40',
    P1: 'bg-amber-400 text-amber-950 shadow-md shadow-amber-400/40',
    P2: 'bg-emerald-100 text-emerald-800 border border-emerald-300',
  };
  const labels: Record<string, string> = {
    P0: 'Critical Priority',
    P1: 'High Priority',
    P2: 'Normal Priority',
  };
  return (
    <div
      title="AI Urgency Score (0–100) & Priority Level"
      className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-extrabold ${styles[level]}`}
    >
      <span>{level} • {labels[level]}</span>
      <span className="px-1.5 py-0.5 rounded-full bg-black/15 text-[10px] font-bold">{score}/100</span>
    </div>
  );
}

function IncidentCard({ inc, idx, onVouch }: { inc: Incident; idx: number; onVouch: () => void }) {
  const [vouched, setVouched] = useState(false);

  const handleVouch = () => {
    if (vouched || inc.resolved) return;
    setVouched(true);
    onVouch();
  };

  return (
    <article
      className={`group glass rounded-3xl overflow-hidden rise-in flex flex-col ${inc.resolved ? 'opacity-80' : ''}`}
      style={{ animationDelay: `${idx * 60}ms` }}
    >
      <div className="relative">
        <CategoryImage visual={CATEGORY_VISUALS[inc.category]} photoUrl={inc.photoUrl} variant={inc.id.charCodeAt(inc.id.length - 1) % 2} className="h-40" />
        <div className="absolute top-3 left-3">
          <UrgencyBadge score={inc.urgencyScore} level={inc.level} />
        </div>
        {inc.resolved && (
          <div className="absolute top-3 right-3 flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-600 text-white text-[11px] font-bold shadow-md">
            <CheckCircle2 size={12} /> Resolved
          </div>
        )}
        {inc.mergedReports > 0 && !inc.resolved && (
          <div className="absolute bottom-3 right-3 flex items-center gap-1 px-2.5 py-1 rounded-full bg-slate-900/70 backdrop-blur text-white text-[10px] font-bold">
            <Users size={11} /> +{inc.mergedReports} Co-reporters merged
          </div>
        )}
      </div>

      <div className="p-4 flex flex-col gap-2.5 flex-1">
        <h3 className="font-bold text-slate-900 leading-snug">{inc.title}</h3>
        <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">{inc.description}</p>
        {inc.aiReason && (
          <div className="text-[11px] bg-sky-50/80 border border-sky-200/80 text-sky-900 rounded-xl px-2.5 py-1.5 flex items-start gap-1.5">
            <Sparkles size={12} className="text-sky-600 shrink-0 mt-0.5" />
            <span className="line-clamp-2">{inc.aiReason}</span>
          </div>
        )}
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-500 font-medium">
          <span className="flex items-center gap-1"><MapPin size={11} /> {inc.location}</span>
          <span className="flex items-center gap-1"><Clock size={11} /> {timeAgo(inc.timestamp)}</span>
          <span className="flex items-center gap-1">
            {inc.anonymous ? <Lock size={11} className="text-emerald-700" /> : <Unlock size={11} />}
            {inc.anonymous ? 'Anonymous' : inc.reporter}
          </span>
        </div>
        <div className="mt-auto pt-2 flex items-center justify-between gap-2">
          <div className="text-[11px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full flex items-center gap-1">
            <Sparkles size={11} className="text-lime-600" />
            {inc.resolved ? `Resolved by ${inc.assignedTo}` : `Assigned: ${inc.assignedTo}`}
          </div>
          <TapButton
            onClick={handleVouch}
            disabled={vouched || inc.resolved}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold ${
              vouched
                ? 'bg-lime-400 text-slate-950 shadow-md shadow-lime-400/40'
                : inc.resolved
                  ? 'bg-slate-100 text-slate-400'
                  : 'btn-glass text-slate-700 hover:text-emerald-800'
            }`}
          >
            <ThumbsUp size={13} /> {vouched ? 'Vouched' : 'Vouch'}
            <span className="px-1.5 py-0.5 rounded-full bg-slate-900/10 text-[10px]">{inc.vouches}</span>
          </TapButton>
        </div>
      </div>
    </article>
  );
}

const STEPS = ['Photo', 'Category', 'Location', 'Privacy'];

function ReportModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { addIncident, currentUser } = useApp();
  const [step, setStep] = useState(0);
  const [file, setFile] = useState<string | null>(null);
  const [category, setCategory] = useState<Category>('sanitation');
  const [location, setLocation] = useState('Cafeteria');
  const [manualLoc, setManualLoc] = useState('');
  const [title, setTitle] = useState('');
  const [anonymous, setAnonymous] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [aiPreview, setAiPreview] = useState<AiTriageResult | null>(null);
  const finalLocation = manualLoc.trim() || location;
  const catFlow = useLiquidFlow(step === 1 ? category : null);
  const locFlow = useLiquidFlow(step === 2 && !manualLoc ? location : null);

  const reset = () => {
    setStep(0);
    setFile(null);
    setCategory('sanitation');
    setLocation('Cafeteria');
    setManualLoc('');
    setTitle('');
    setAnonymous(false);
    setAiPreview(null);
    setAnalyzing(false);
  };

  const close = () => { reset(); onClose(); };

  const runPreviewAnalysis = async () => {
    setAnalyzing(true);
    const res = await analyzeIncidentWithAI({
      title: title.trim() || `${CATEGORY_META[category].label} issue at ${finalLocation}`,
      category,
      location: finalLocation,
      anonymous,
      photoDataUrl: file,
    });
    setAiPreview(res);
    setCategory(res.category);
    setAnalyzing(false);
  };

  const submit = async () => {
    setAnalyzing(true);
    const ai = aiPreview ?? await analyzeIncidentWithAI({
      title: title.trim() || `${CATEGORY_META[category].label} issue at ${finalLocation}`,
      category,
      location: finalLocation,
      anonymous,
      photoDataUrl: file,
    });
    addIncident({
      title: title.trim() || `${CATEGORY_META[ai.category].label} issue at ${finalLocation}`,
      description: ai.aiReason,
      category: ai.category,
      location: finalLocation,
      reporter: anonymous ? 'Anonymous' : (currentUser?.name || 'Vanguard Member'),
      anonymous,
      photoUrl: file,
      photoHue: CATEGORY_META[ai.category].hue,
      resolvedPhoto: null,
      urgencyScore: ai.urgencyScore,
      level: ai.level,
      assignedTo: ai.assignedTo,
      aiReason: ai.aiReason,
      actionPlan: ai.actionPlan,
      aiSource: ai.source,
    });
    setAnalyzing(false);
    close();
  };

  return (
    <Modal
      open={open}
      onClose={close}
      wide
      title={<span className="flex items-center gap-2"><Sparkles size={18} className="text-lime-600" /> Report New Incident</span>}
    >
      <div className="flex items-center gap-2 mb-6">
        {STEPS.map((s, i) => (
          <div key={s} className="flex items-center gap-2 flex-1 last:flex-none">
            <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-bold transition-all ${
              i === step ? 'bg-[#14532D] text-white' : i < step ? 'bg-lime-100 text-emerald-800' : 'bg-slate-100 text-slate-400'
            }`}>
              {i < step ? <CheckCircle2 size={12} /> : <span>{i + 1}</span>} {s}
            </div>
            {i < STEPS.length - 1 && <div className={`h-0.5 flex-1 rounded ${i < step ? 'bg-lime-400' : 'bg-slate-200'}`} />}
          </div>
        ))}
      </div>

      {step === 0 && (
        <label className="block">
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (f) {
                const dataUrl = await fileToDataUrl(f);
                setFile(dataUrl);
              }
            }}
          />
          <div className="cursor-pointer rounded-2xl border-2 border-dashed border-emerald-300 bg-emerald-50/50 hover:bg-emerald-50 transition-colors p-8 flex flex-col items-center gap-3 text-center">
            {file ? (
              <img src={file} alt="preview" className="w-full h-44 object-cover rounded-xl" />
            ) : (
              <>
                <ImagePlus size={36} className="text-emerald-600" />
                <div className="font-bold text-slate-700">Upload photo evidence</div>
                <div className="text-xs text-slate-500">A clear photo speeds up AI triage and dispatch</div>
              </>
            )}
          </div>
        </label>
      )}

      {step === 1 && (
        <div className="space-y-4">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="What is happening? e.g. Overflowing bins near the mess"
            className="w-full px-4 py-3 rounded-xl bg-white/90 border border-slate-200 focus:border-emerald-500 focus:ring-2 focus:ring-lime-200 outline-none text-sm font-medium transition-all"
          />
          <div ref={catFlow.containerRef} className="relative grid grid-cols-2 sm:grid-cols-3 gap-2">
            <LiquidPill pill={catFlow.pill} flowing={catFlow.flowing} variant="soft" className="rounded-xl" />
            {(Object.keys(CATEGORY_META) as Category[]).map((c) => (
              <TapButton
                key={c}
                ref={catFlow.register(c)}
                onClick={() => setCategory(c)}
                className={`relative z-10 p-3 rounded-xl text-xs font-bold border-2 transition-colors duration-200 ${
                  category === c
                    ? 'border-transparent text-emerald-950'
                    : 'border-slate-200 bg-white/70 text-slate-600 hover:border-emerald-300'
                }`}
              >
                <div className="text-lg">{CATEGORY_META[c].emoji}</div>
                {CATEGORY_META[c].label}
              </TapButton>
            ))}
          </div>
          <div className="text-[11px] text-slate-500 flex items-center justify-between gap-2 bg-sky-50 border border-sky-200 rounded-xl px-3 py-2">
            <span className="flex items-center gap-1.5">
              <Sparkles size={12} className="text-sky-600 shrink-0" />
              {aiPreview
                ? `${aiPreview.source === 'gemini' ? 'Gemini AI' : 'Local AI'}: ${aiPreview.level} (${aiPreview.urgencyScore}/100) → ${aiPreview.assignedTo}`
                : `AI baseline: ${aiTriageScore(category, 0, anonymous)}/100 → ${assignDepartment(category)}`}
            </span>
            <TapButton
              type="button"
              onClick={runPreviewAnalysis}
              disabled={analyzing}
              className="shrink-0 px-2.5 py-1 rounded-full bg-sky-600 text-white font-bold text-[10px]"
            >
              {analyzing ? 'Analyzing...' : 'Analyze with AI'}
            </TapButton>
          </div>
          {aiPreview && (
            <div className="text-xs bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-xl p-3 space-y-1">
              <div className="font-bold">AI Assessment: {aiPreview.aiReason}</div>
              <div className="text-[11px] text-emerald-700">Action Plan: {aiPreview.actionPlan}</div>
            </div>
          )}
        </div>
      )}

      {step === 2 && (
        <div className="space-y-4">
          <div ref={locFlow.containerRef} className="relative grid grid-cols-2 sm:grid-cols-3 gap-2">
            <LiquidPill pill={locFlow.pill} flowing={locFlow.flowing} variant="soft" className="rounded-xl" />
            {['Cafeteria', 'Library', 'Hostel Block B', 'Lab 2', 'Main Gate', 'Sports Complex', 'Auditorium'].map((loc) => (
              <TapButton
                key={loc}
                ref={locFlow.register(loc)}
                onClick={() => { setLocation(loc); setManualLoc(''); }}
                className={`relative z-10 p-4 rounded-xl text-xs font-bold border-2 flex flex-col items-center gap-1 transition-colors duration-200 ${
                  location === loc && !manualLoc
                    ? 'border-transparent text-emerald-950'
                    : 'border-slate-200 bg-white/70 text-slate-600 hover:border-emerald-300'
                }`}
              >
                <MapPin size={18} /> {loc}
              </TapButton>
            ))}
          </div>
          <div>
            <label className="text-xs font-bold text-slate-600 flex items-center gap-1.5 mb-1.5">
              <Pencil size={12} /> Or enter a precise spot manually
            </label>
            <input
              value={manualLoc}
              onChange={(e) => setManualLoc(e.target.value)}
              placeholder="e.g. 2nd floor washroom, near water cooler"
              className="w-full px-4 py-3 rounded-xl bg-white/90 border border-slate-200 focus:border-emerald-500 focus:ring-2 focus:ring-lime-200 outline-none text-sm font-medium transition-all"
            />
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="space-y-4">
          <TapButton
            onClick={() => setAnonymous(!anonymous)}
            className={`w-full p-5 rounded-2xl border-2 text-left ${
              anonymous ? 'border-emerald-600 bg-emerald-50' : 'border-slate-200 bg-white/70 hover:border-emerald-300'
            }`}
          >
            <div className="flex items-center gap-3">
              {anonymous ? <Lock size={22} className="text-emerald-700" /> : <Unlock size={22} className="text-slate-400" />}
              <div>
                <div className="font-bold text-slate-900 text-sm">🔒 Anonymous Whistleblower Mode</div>
                <div className="text-xs text-slate-500 mt-0.5">
                  Recommended for bullying and staff misconduct reports. Your name is never shown to dispatchers or on the feed.
                </div>
              </div>
            </div>
          </TapButton>
          <div className="text-xs text-slate-500 bg-slate-50 rounded-xl p-3 border border-slate-100">
            Reporting as: <span className="font-bold text-slate-700">{anonymous ? 'Anonymous' : (currentUser?.name || 'Vanguard Member')}</span> at{' '}
            <span className="font-bold text-slate-700">{finalLocation}</span> under{' '}
            <span className="font-bold text-slate-700">{CATEGORY_META[category].label}</span>
          </div>
        </div>
      )}

      <div className="flex items-center justify-between mt-6 pt-4 border-t border-slate-100">
        <TapButton
          onClick={() => (step === 0 ? close() : setStep(step - 1))}
          className="flex items-center gap-1 px-4 py-2 rounded-full text-sm font-bold text-slate-500 hover:text-slate-900 btn-glass"
        >
          <ChevronLeft size={16} /> {step === 0 ? 'Cancel' : 'Back'}
        </TapButton>
        {step < 3 ? (
          <TapButton
            onClick={() => setStep(step + 1)}
            className="flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-lime-400 hover:bg-lime-300 text-slate-950 font-bold text-sm btn-glow"
          >
            Next <ChevronRight size={16} />
          </TapButton>
        ) : (
          <TapButton
            onClick={submit}
            disabled={analyzing}
            className="flex items-center gap-1.5 px-6 py-2.5 rounded-full bg-lime-400 hover:bg-lime-300 text-slate-950 font-bold text-sm btn-glow"
          >
            {analyzing ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />}
            {analyzing ? 'AI Triaging...' : 'Submit Report'}
          </TapButton>
        )}
      </div>
    </Modal>
  );
}
