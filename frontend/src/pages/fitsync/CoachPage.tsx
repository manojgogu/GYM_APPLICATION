import { useEffect, useMemo, useRef, useState, type DragEvent, type KeyboardEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Cpu,
  Dumbbell,
  Film,
  Flame,
  Info,
  Send,
  Sparkles,
  Target,
  Trash2,
  TrendingUp,
  Utensils,
  Upload,
  Video,
  X,
} from 'lucide-react';
import { useFitnessData } from '@/context/FitnessDataContext';
import { useFitnessToast } from '@/context/FitnessToastContext';
import { PageHeader } from '@/components/fitness/PageHeader';
import { GlassCard, CardHeader } from '@/components/fitness/Card';
import { Button } from '@/components/fitness/Button';
import { StatusBadge } from '@/components/fitness/StatusBadge';
import { Avatar } from '@/components/fitness/Avatar';
import { ConfirmDialog } from '@/components/fitness/Modal';
import { Select } from '@/components/fitness/Field';
import { generateCoachInsights, generateCoachReply, weeklySummary } from '@/services/coachEngine';
import { EXERCISES } from '@/services/exerciseLibrary';
import { aiAnalysisService, validateVideo } from '@/services/aiAnalysisService';
import type { FormAnalysisResult } from '@/types/fitness';
import type { CoachInsight } from '@/services/coachEngine';
import {
  cn,
  formatWeight,
  greeting,
  isoNow,
  todayISO,
  uid,
} from '@/utils/fitness';
import { useReducedMotion } from 'framer-motion';

const QUICK_PROMPTS = [
  'What should I eat to hit my protein?',
  'Review my training week',
  'Why has my weight stalled?',
  "I'm sore — should I train today?",
  'Build my next session',
  'How much water do I need?',
];

const TONE_STYLES = {
  positive: { icon: CheckCircle2, className: 'border-mint-400/20 bg-mint-400/[0.05] text-mint-300' },
  warning: { icon: AlertTriangle, className: 'border-amber-400/20 bg-amber-400/[0.05] text-amber-300' },
  neutral: { icon: Info, className: 'border-sky-400/20 bg-sky-400/[0.05] text-sky-300' },
};

function InsightCard({ insight }: { insight: CoachInsight }) {
  const style = TONE_STYLES[insight.tone];
  const Icon = style.icon;
  return (
    <div className={cn('rounded-xl border p-3', style.className)}>
      <p className="flex items-start gap-1.5 text-[11px] font-semibold text-white">
        <Icon className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        {insight.title}
      </p>
      <p className="mt-1 text-[10px] leading-relaxed text-slate-400">{insight.body}</p>
      {insight.action && (
        <Link
          to={insight.action.to}
          className="mt-2 inline-flex items-center gap-1 text-[10px] font-semibold text-volt-300 hover:text-volt-200"
        >
          {insight.action.label} <ArrowRight className="h-3 w-3" />
        </Link>
      )}
    </div>
  );
}

function WorkoutVideoReview() {
  const toast = useFitnessToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const [exerciseId, setExerciseId] = useState(EXERCISES[0]?.id ?? 'barbell-squat');
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<FormAnalysisResult | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const configured = aiAnalysisService.isConfigured();
  const exercise = EXERCISES.find((item) => item.id === exerciseId) ?? EXERCISES[0];
  const exerciseOptions = useMemo(
    () => EXERCISES.map((item) => ({ value: item.id, label: item.name })),
    [],
  );

  useEffect(() => () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  const chooseFile = (next: File) => {
    const validation = validateVideo(next);
    if (validation) {
      toast.error(validation);
      return;
    }
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(URL.createObjectURL(next));
    setFile(next);
    setAnalysis(null);
    setError('');
  };

  const clearFile = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setFile(null);
    setAnalysis(null);
    setError('');
    setProgress(0);
    if (inputRef.current) inputRef.current.value = '';
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    const next = event.dataTransfer.files?.[0];
    if (next) chooseFile(next);
  };

  const analyze = async () => {
    if (!file || !exercise || !configured || busy) return;
    setBusy(true);
    setError('');
    setAnalysis(null);
    setProgress(0);
    try {
      const result = await aiAnalysisService.analyzeForm({
        file,
        exerciseId: exercise.id,
        exerciseName: exercise.name,
        onProgress: setProgress,
      });
      setAnalysis(result);
      toast.success('Workout review is ready.');
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'The workout could not be analyzed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <GlassCard>
      <CardHeader
        title="Review a workout video"
        description="Upload a set for technique feedback and coaching cues."
        icon={<Video className="h-4 w-4" />}
        action={<StatusBadge tone={configured ? 'mint' : 'amber'}>{configured ? 'Ready' : 'Backend off'}</StatusBadge>}
      />

      <div className="mt-4 space-y-3">
        <Select
          label="Exercise in the video"
          value={exerciseId}
          onChange={(event) => {
            setExerciseId(event.target.value);
            setAnalysis(null);
          }}
          options={exerciseOptions}
          disabled={busy}
        />

        {previewUrl ? (
          <div className="overflow-hidden rounded-xl border border-white/10 bg-ink-950">
            <video src={previewUrl} controls className="max-h-52 w-full object-contain" />
            <div className="flex items-center justify-between gap-2 border-t border-white/[0.07] px-3 py-2">
              <span className="flex min-w-0 items-center gap-1.5 text-[10px] text-slate-400">
                <Film className="h-3 w-3 shrink-0" />
                <span className="truncate">{file?.name}</span>
              </span>
              <button onClick={clearFile} disabled={busy} aria-label="Remove workout video" className="rounded p-1 text-slate-500 hover:text-rose-300 disabled:opacity-50">
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ) : (
          <div
            onDragOver={(event) => event.preventDefault()}
            onDrop={handleDrop}
            className="rounded-xl border border-dashed border-white/10 bg-white/[0.015] p-4 text-center"
          >
            <Upload className="mx-auto h-5 w-5 text-volt-300" />
            <p className="mt-2 text-xs font-semibold text-slate-200">Drop a clip here or choose a file</p>
            <p className="mt-1 text-[10px] text-slate-500">MP4, MOV or WebM · up to 100 MB</p>
            <input
              ref={inputRef}
              type="file"
              accept="video/mp4,video/quicktime,video/webm"
              className="hidden"
              onChange={(event) => {
                const next = event.target.files?.[0];
                if (next) chooseFile(next);
              }}
            />
            <Button variant="outline" size="sm" className="mt-3" onClick={() => inputRef.current?.click()} icon={<Film className="h-3.5 w-3.5" />}>
              Choose video
            </Button>
          </div>
        )}

        {!configured && (
          <p className="rounded-lg border border-amber-400/15 bg-amber-400/[0.04] p-2.5 text-[10px] leading-relaxed text-amber-200/80">
            Video analysis is unavailable until the pose-analysis service is connected. Your video stays in this browser and will not be uploaded.
          </p>
        )}
        {configured && (
          <p className="rounded-lg border border-sky-400/15 bg-sky-400/[0.04] p-2.5 text-[10px] leading-relaxed text-slate-300">
            Seven sampled frames are sent to the configured analysis service; the full video stays on your device.
          </p>
        )}
        {error && <p role="alert" className="rounded-lg border border-rose-400/20 bg-rose-400/[0.05] p-2.5 text-[10px] text-rose-200">{error}</p>}

        {busy && (
          <div className="rounded-lg border border-sky-400/15 bg-sky-400/[0.04] p-2.5 text-[10px] text-sky-200" role="status">
            <span className="flex items-center gap-1.5"><Cpu className="h-3.5 w-3.5 animate-pulse" /> Analyzing workout… {progress}%</span>
            <div className="mt-2 h-1 overflow-hidden rounded-full bg-white/10"><div className="h-full bg-sky-300 transition-all" style={{ width: `${progress}%` }} /></div>
          </div>
        )}

        <Button className="w-full" disabled={!file || !configured || busy} onClick={analyze}>
          {busy ? 'Analyzing video…' : 'Analyze workout'}
        </Button>

        {analysis && (
          <div className="space-y-2 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-white">{analysis.exercise} review</p>
              <StatusBadge tone={analysis.demo ? 'amber' : 'mint'}>{analysis.demo ? 'Sample' : `${analysis.score}/100`}</StatusBadge>
            </div>
            <p className="text-[10px] leading-relaxed text-slate-400">{analysis.summary}</p>
            <div className="space-y-2">
              {analysis.feedback.map((item) => (
                <div key={item.id} className="rounded-lg border border-white/[0.06] bg-ink-900/50 p-2.5">
                  <p className="text-[10px] font-semibold text-white">{item.label} · {item.status === 'good' ? 'Good' : 'Improve'}</p>
                  <p className="mt-1 text-[10px] leading-relaxed text-slate-400">{item.detail}</p>
                  <p className="mt-1 text-[10px] leading-relaxed text-volt-200">Try: {item.correction}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </GlassCard>
  );
}

export default function CoachPage() {
  const { data, addChatMessage, clearChat } = useFitnessData();
  const toast = useFitnessToast();
  const reduceMotion = useReducedMotion();
  const [input, setInput] = useState('');
  const [thinking, setThinking] = useState(false);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timeoutRef.current) window.clearTimeout(timeoutRef.current);
    };
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'end' });
  }, [data?.chat.length, thinking, reduceMotion]);

  if (!data) return null;

  const summary = weeklySummary(data);
  const insights = generateCoachInsights(data);
  const firstName = data.profile.fullName.split(' ')[0] || 'athlete';

  const sendMessage = (raw?: string) => {
    const message = (raw ?? input).trim();
    if (!message || thinking) return;
    addChatMessage({ id: uid('msg'), role: 'user', content: message, createdAt: isoNow() });
    setInput('');
    setThinking(true);
    const reply = generateCoachReply(message, data);
    timeoutRef.current = window.setTimeout(() => {
      addChatMessage({ id: uid('msg'), role: 'coach', content: reply, createdAt: isoNow() });
      setThinking(false);
      timeoutRef.current = null;
    }, 760);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      sendMessage();
    }
  };

  const handleClear = () => {
    if (timeoutRef.current) {
      window.clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    setThinking(false);
    clearChat();
    setConfirmOpen(false);
    toast.info('Conversation cleared.');
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Always in your corner"
        title="AI coach"
        description="A rule-based coaching engine grounded in your local training, nutrition and recovery data."
        actions={
          <>
            <StatusBadge tone="slate" dot>
              Local engine · no external AI
            </StatusBadge>
            <Link to="/settings">
              <Button variant="secondary" size="sm" icon={<Sparkles className="h-3.5 w-3.5" />}>
                Coach style
              </Button>
            </Link>
          </>
        }
      />

      <div className="grid gap-4 xl:grid-cols-3 xl:items-start">
        <GlassCard className="flex h-[68vh] min-h-[540px] flex-col overflow-hidden xl:col-span-2 xl:h-[calc(100vh-220px)]" padded={false}>
          <div className="flex items-center justify-between gap-3 border-b border-white/[0.06] px-4 py-3">
            <div className="flex items-center gap-3">
              <span className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-volt-gradient text-ink-950 shadow-glow-sm">
                <Sparkles className="h-5 w-5" />
                <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-ink-850 bg-mint-400" />
              </span>
              <div>
                <p className="text-sm font-semibold text-white">FitSync Coach</p>
                <p className="text-[10px] text-slate-500">
                  {thinking ? 'Reading your data…' : `Online · ${greeting().toLowerCase()}, ${firstName}`}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <StatusBadge tone="mint">Grounded in your data</StatusBadge>
              <button
                onClick={() => setConfirmOpen(true)}
                className="rounded-lg p-2 text-slate-500 transition hover:bg-rose-500/10 hover:text-rose-300"
                aria-label="Clear conversation"
                title="Clear conversation"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="scrollbar-thin flex-1 overflow-y-auto px-4 py-4">
            <div className="mx-auto mb-4 w-fit rounded-full border border-white/[0.06] bg-white/[0.02] px-2.5 py-0.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-slate-600">
              Today
            </div>
            <div className="space-y-4">
              {data.chat.map((message) => (
                <div
                  key={message.id}
                  className={cn('flex items-end gap-2', message.role === 'user' ? 'justify-end' : 'justify-start')}
                >
                  {message.role === 'coach' && (
                    <span className="mb-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-volt-400/10 text-volt-300">
                      <Sparkles className="h-3.5 w-3.5" />
                    </span>
                  )}
                  <div className={cn('max-w-[84%] sm:max-w-[76%]', message.role === 'user' && 'items-end')}>
                    <div
                      className={cn(
                        'whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-[12px] leading-relaxed',
                        message.role === 'user'
                          ? 'rounded-br-md bg-volt-400 font-medium text-ink-950'
                          : 'rounded-bl-md border border-white/[0.07] bg-white/[0.035] text-slate-300',
                      )}
                    >
                      {message.content}
                    </div>
                    <p className={cn('mt-1 text-[8px] text-slate-600', message.role === 'user' ? 'text-right' : 'text-left')}>
                      {new Date(message.createdAt).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}
                      {message.role === 'coach' ? ' · FitSync Coach' : ''}
                    </p>
                  </div>
                  {message.role === 'user' && <Avatar name={data.profile.fullName} size="xs" className="mb-0.5" />}
                </div>
              ))}

              {thinking && (
                <div className="flex items-end gap-2">
                  <span className="mb-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-volt-400/10 text-volt-300">
                    <Sparkles className="h-3.5 w-3.5 animate-pulse" />
                  </span>
                  <div className="rounded-2xl rounded-bl-md border border-white/[0.07] bg-white/[0.035] px-4 py-3">
                    <div className="flex items-center gap-1">
                      {[0, 1, 2].map((dot) => (
                        <span
                          key={dot}
                          className="h-1.5 w-1.5 animate-bounce rounded-full bg-slate-500"
                          style={{ animationDelay: `${dot * 140}ms` }}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              )}
              <div ref={endRef} />
            </div>
          </div>

          <div className="border-t border-white/[0.06] bg-ink-900/30 p-3">
            <div className="mb-2 flex gap-1.5 overflow-x-auto pb-0.5 scrollbar-none">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  onClick={() => sendMessage(prompt)}
                  disabled={thinking}
                  className="shrink-0 rounded-full border border-white/[0.08] bg-white/[0.025] px-2.5 py-1 text-[10px] font-medium text-slate-400 transition hover:border-volt-400/30 hover:bg-volt-400/[0.05] hover:text-volt-300 disabled:opacity-50"
                >
                  {prompt}
                </button>
              ))}
            </div>
            <div className="flex items-end gap-2 rounded-xl border border-white/[0.08] bg-white/[0.025] p-1.5 focus-within:border-volt-400/30 focus-within:bg-white/[0.04]">
              <textarea
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={handleKeyDown}
                rows={1}
                placeholder="Ask about training, nutrition, recovery or your plan…"
                aria-label="Message the coach"
                className="max-h-28 min-h-[38px] flex-1 resize-none bg-transparent px-2.5 py-2 text-xs text-white placeholder:text-slate-600 focus:outline-none"
              />
              <Button
                size="icon"
                onClick={() => sendMessage()}
                disabled={!input.trim() || thinking}
                aria-label="Send message"
                className="h-9 w-9 shrink-0"
              >
                <Send className="h-4 w-4" />
              </Button>
            </div>
            <p className="mt-1.5 text-center text-[8px] leading-relaxed text-slate-600">
              Rule-based demo coach. Uses saved local data, not a general AI model. Not medical or nutrition advice.
            </p>
          </div>
        </GlassCard>

        <div className="space-y-4">
          <GlassCard>
            <CardHeader
              title="Today's snapshot"
              description="What the coach can see"
              icon={<Target className="h-4 w-4" />}
              action={<span className="text-[9px] text-slate-600">{todayISO()}</span>}
            />
            <div className="mt-4 grid grid-cols-2 gap-2">
              {[
                {
                  icon: <Dumbbell className="h-4 w-4" />,
                  value: `${summary.sessions}/${summary.target}`,
                  label: 'Sessions this week',
                },
                {
                  icon: <Utensils className="h-4 w-4" />,
                  value: `${summary.proteinToday} g`,
                  label: 'Protein today',
                },
                {
                  icon: <Flame className="h-4 w-4" />,
                  value: `${summary.streakDays}`,
                  label: 'Day streak',
                },
                {
                  icon: <TrendingUp className="h-4 w-4" />,
                  value: formatWeight(summary.latestWeight ?? data.profile.weightKg, data.settings.units === 'metric'),
                  label: 'Current weight',
                },
              ].map((item) => (
                <div key={item.label} className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-2.5">
                  <span className="text-slate-500">{item.icon}</span>
                  <p className="mt-1.5 text-sm font-bold leading-none text-white">{item.value}</p>
                  <p className="mt-1 text-[9px] text-slate-500">{item.label}</p>
                </div>
              ))}
            </div>
            <div className="mt-3 flex items-center justify-between rounded-lg border border-white/[0.06] bg-white/[0.02] px-2.5 py-2">
              <span className="text-[10px] text-slate-500">Diet style</span>
              <span className="text-[10px] font-semibold capitalize text-slate-200">{data.profile.dietaryPreference.replace('_', ' ')}</span>
            </div>
          </GlassCard>

          <GlassCard>
            <CardHeader
              title="What I'm seeing"
              description="Signals from your latest data"
              icon={<Sparkles className="h-4 w-4" />}
            />
            <div className="mt-3 space-y-2">
              {insights.map((insight) => (
                <InsightCard key={insight.id} insight={insight} />
              ))}
            </div>
          </GlassCard>

          <WorkoutVideoReview />

          <div className="flex items-start gap-2.5 rounded-xl border border-white/[0.06] bg-white/[0.015] p-3.5">
            <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500" />
            <p className="text-[10px] leading-relaxed text-slate-500">
              The coach reasons over your saved sessions, meals, water and weight entries. It can explain and motivate, but
              it cannot diagnose injuries or replace a qualified professional.
            </p>
          </div>
        </div>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        onConfirm={handleClear}
        title="Clear this conversation?"
        description="Your chat history will be replaced with a fresh welcome message. Training and nutrition data are not affected."
        confirmLabel="Clear chat"
        danger
        icon={<Trash2 className="h-4 w-4" />}
      />
    </div>
  );
}
