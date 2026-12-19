import { useEffect, useMemo, useRef, useState, type DragEvent } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  Cpu,
  Film,
  Info,
  Lock,
  ScanLine,
  Sparkles,
  Upload,
  Video,
  X,
  XCircle,
  Zap,
} from 'lucide-react';
import { useFitnessData } from '@/context/FitnessDataContext';
import { useFitnessToast } from '@/context/FitnessToastContext';
import { PageHeader } from '@/components/fitness/PageHeader';
import { GlassCard, CardHeader } from '@/components/fitness/Card';
import { Button } from '@/components/fitness/Button';
import { StatusBadge } from '@/components/fitness/StatusBadge';
import { ProgressRing } from '@/components/fitness/ProgressRing';
import { EmptyState } from '@/components/fitness/EmptyState';
import { Select } from '@/components/fitness/Field';
import { EXERCISES } from '@/services/exerciseLibrary';
import { IMAGES } from '@/services/media';
import {
  AnalysisUnavailableError,
  POSE_CONNECTIONS,
  aiAnalysisService,
  validateVideo,
} from '@/services/aiAnalysisService';
import type { AnalysisStatus, FormAnalysisResult, FormFeedback, PoseLandmark } from '@/types/fitness';
import { cn, formatShortDate } from '@/utils/fitness';

const FEEDBACK_STYLES: Record<FormFeedback['status'], { icon: typeof CheckCircle2; className: string; label: string }> = {
  good: { icon: CheckCircle2, className: 'text-mint-300 border-mint-400/20 bg-mint-400/[0.05]', label: 'Good' },
  warning: { icon: AlertTriangle, className: 'text-amber-300 border-amber-400/20 bg-amber-400/[0.05]', label: 'Improve' },
  critical: { icon: XCircle, className: 'text-rose-300 border-rose-400/20 bg-rose-400/[0.05]', label: 'Priority' },
};

export default function FormAnalyzerPage() {
  const { data } = useFitnessData();
  const toast = useFitnessToast();
  const inputRef = useRef<HTMLInputElement>(null);
  const [exerciseId, setExerciseId] = useState('barbell-squat');
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [status, setStatus] = useState<AnalysisStatus>('idle');
  const [progress, setProgress] = useState(0);
  const [result, setResult] = useState<FormAnalysisResult | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const configured = aiAnalysisService.isConfigured();
  const busy = status === 'uploading' || status === 'analyzing';
  const exercise = EXERCISES.find((item) => item.id === exerciseId) ?? EXERCISES[0];

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  const exerciseOptions = useMemo(
    () => EXERCISES.map((item) => ({ value: item.id, label: item.name })),
    [],
  );

  if (!data) return null;

  const selectFile = (next: File) => {
    const validation = validateVideo(next);
    if (validation) {
      toast.error(validation);
      return;
    }
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(URL.createObjectURL(next));
    setFile(next);
    setStatus('idle');
    setProgress(0);
    setResult(null);
    setErrorMessage(null);
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    const next = event.dataTransfer.files?.[0];
    if (next) selectFile(next);
  };

  const clearFile = () => {
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setFile(null);
    setStatus('idle');
    setProgress(0);
    setErrorMessage(null);
    if (inputRef.current) inputRef.current.value = '';
  };

  const analyze = async () => {
    if (!file) {
      toast.error('Choose a video before starting an analysis.');
      return;
    }
    if (!configured) {
      setStatus('unavailable');
      setErrorMessage(aiAnalysisService.unavailableMessage());
      setResult(null);
      toast.info('The pose backend is not connected. No video was uploaded.');
      return;
    }

    setStatus('uploading');
    setProgress(0);
    setResult(null);
    setErrorMessage(null);

    try {
      const analysis = await aiAnalysisService.analyzeForm({
        file,
        exerciseId: exercise.id,
        exerciseName: exercise.name,
        onProgress: (value) => {
          setProgress(value);
          if (value >= 70) setStatus('analyzing');
        },
      });
      setResult(analysis);
      setStatus('complete');
      setProgress(100);
      toast.success('Form analysis complete.');
    } catch (error) {
      setResult(null);
      if (error instanceof AnalysisUnavailableError) {
        setStatus('unavailable');
        setErrorMessage(error.message);
      } else {
        setStatus('error');
        setErrorMessage(error instanceof Error ? error.message : 'Something went wrong during analysis.');
      }
    }
  };

  const runSample = () => {
    setResult(aiAnalysisService.getDemoAnalysis(exercise.id, exercise.name));
    setStatus('demo');
    setErrorMessage(null);
    setProgress(100);
    toast.info('Sample demo analysis loaded — no video was analyzed.');
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Technique review"
        title="AI form analyzer"
        description="Upload a lift and get structured technique feedback. Sample mode is clearly labelled and never claims to analyze your video."
        actions={
          <>
            <StatusBadge tone={configured ? 'mint' : 'amber'} dot>
              {configured ? 'AI review enabled' : 'Analysis not configured'}
            </StatusBadge>
            <Link to="/planner">
              <Button variant="secondary" size="sm" iconRight={<ChevronRight className="h-3.5 w-3.5" />}>
                Exercise library
              </Button>
            </Link>
          </>
        }
      />

      {!configured && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-400/20 bg-amber-400/[0.05] p-4">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-300" />
          <div>
            <p className="text-xs font-semibold text-amber-200">Workout video analysis is not configured</p>
            <p className="mt-1 text-[11px] leading-relaxed text-slate-400">
              No video is uploaded or processed in this environment. You can explore the feedback format with a sample analysis,
              but it is generated from fixed demo landmarks. Configure <code className="rounded bg-white/[0.07] px-1 py-0.5 text-volt-300">OPENAI_API_KEY</code> and
              {' '}<code className="rounded bg-white/[0.07] px-1 py-0.5 text-volt-300">AI_ANALYSIS_ENABLED=true</code> on the backend, then set
              {' '}<code className="rounded bg-white/[0.07] px-1 py-0.5 text-volt-300">VITE_AI_ANALYZER_ENABLED=true</code> in the frontend and restart both servers.
            </p>
          </div>
        </div>
      )}

      {configured && (
        <div className="flex items-start gap-3 rounded-2xl border border-sky-400/15 bg-sky-400/[0.04] p-4">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-300" />
          <p className="text-[11px] leading-relaxed text-slate-300">
            The browser samples seven frames from your clip. The full video stays on your device; those frames are sent to the configured analysis service for review.
          </p>
        </div>
      )}

      <div className="grid gap-4 xl:grid-cols-3">
        <GlassCard className="xl:col-span-2">
          <CardHeader
            title="Upload a lift"
            description="MP4, MOV or WebM · up to 100 MB · 5–10 clean reps"
            icon={<Video className="h-4 w-4" />}
            action={
              <StatusBadge tone={busy ? 'sky' : 'slate'}>
                {busy ? (status === 'uploading' ? `Uploading ${progress}%` : 'Analyzing') : 'Ready'}
              </StatusBadge>
            }
          />

          <div className="mt-4">
            <Select
              label="Exercise"
              value={exerciseId}
              onChange={(event) => {
                setExerciseId(event.target.value);
                setResult(null);
                setStatus('idle');
                setErrorMessage(null);
              }}
              options={exerciseOptions}
              disabled={busy}
            />
          </div>

          {previewUrl ? (
            <div className="mt-4">
              <div className="relative overflow-hidden rounded-xl border border-white/10 bg-ink-950">
                <video src={previewUrl} controls className="max-h-[310px] w-full object-contain" />
                <button
                  onClick={clearFile}
                  disabled={busy}
                  className="absolute right-2 top-2 flex h-7 w-7 items-center justify-center rounded-lg border border-white/15 bg-ink-950/80 text-slate-300 backdrop-blur transition hover:bg-rose-500/20 hover:text-rose-300 disabled:opacity-50"
                  aria-label="Remove video"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="mt-2 flex items-center justify-between gap-3 text-[10px] text-slate-500">
                <span className="flex min-w-0 items-center gap-1.5">
                  <Film className="h-3 w-3 shrink-0" />
                  <span className="truncate">{file?.name}</span>
                </span>
                <span className="shrink-0">{file ? `${(file.size / 1024 / 1024).toFixed(1)} MB` : ''}</span>
              </div>
            </div>
          ) : (
            <div
              onDragOver={(event) => {
                event.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={handleDrop}
              className={cn(
                'mt-4 flex flex-col items-center justify-center rounded-2xl border border-dashed px-5 py-9 text-center transition',
                dragging
                  ? 'border-volt-400/50 bg-volt-400/[0.06]'
                  : 'border-white/10 bg-white/[0.015] hover:border-volt-400/25 hover:bg-white/[0.025]',
              )}
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-volt-400/20 bg-volt-400/[0.08] text-volt-400">
                <Upload className="h-5 w-5" />
              </span>
              <p className="mt-3 text-sm font-semibold text-white">Drop your video here</p>
              <p className="mt-1 max-w-xs text-[11px] leading-relaxed text-slate-500">
                Or browse your device. Keep your whole body in frame and film from a stable side or front angle.
              </p>
              <Button
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={() => inputRef.current?.click()}
                icon={<Film className="h-3.5 w-3.5" />}
              >
                Choose video
              </Button>
              <input
                ref={inputRef}
                type="file"
                accept="video/mp4,video/quicktime,video/webm"
                className="hidden"
                onChange={(event) => {
                  const next = event.target.files?.[0];
                  if (next) selectFile(next);
                }}
              />
            </div>
          )}

          {busy && (
            <div className="mt-4 rounded-xl border border-sky-400/20 bg-sky-400/[0.05] p-3.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="flex items-center gap-1.5 font-semibold text-sky-300">
                  <Cpu className="h-3.5 w-3.5 animate-pulse" />
                  {status === 'uploading' ? 'Uploading video' : 'Running pose estimation'}
                </span>
                <span className="font-bold text-white">{progress}%</span>
              </div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/[0.07]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-sky-400 to-mint-400 transition-all duration-300"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <p className="mt-1.5 text-[9px] text-slate-500">
                {status === 'uploading' ? 'Sending your clip securely to the analysis service.' : 'Tracking joints and building your feedback report.'}
              </p>
            </div>
          )}

          {status === 'error' && errorMessage && (
            <div className="mt-4 rounded-xl border border-rose-400/20 bg-rose-400/[0.05] p-3.5">
              <p className="flex items-center gap-1.5 text-[11px] font-semibold text-rose-300">
                <XCircle className="h-3.5 w-3.5" /> Analysis failed
              </p>
              <p className="mt-1 text-[10px] leading-relaxed text-slate-400">{errorMessage}</p>
            </div>
          )}

          {status === 'unavailable' && errorMessage && (
            <div className="mt-4 rounded-xl border border-amber-400/20 bg-amber-400/[0.05] p-3.5">
              <p className="flex items-center gap-1.5 text-[11px] font-semibold text-amber-300">
                <AlertTriangle className="h-3.5 w-3.5" /> Backend unavailable
              </p>
              <p className="mt-1 text-[10px] leading-relaxed text-slate-400">{errorMessage}</p>
              <p className="mt-1.5 text-[10px] font-semibold text-slate-400">No video was uploaded or analyzed.</p>
            </div>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/[0.06] pt-4">
            <Button
              onClick={analyze}
              disabled={!file || busy}
              loading={busy}
              icon={<ScanLine className="h-4 w-4" />}
            >
              {busy ? (status === 'uploading' ? `Uploading ${progress}%` : 'Analyzing form') : 'Analyze form'}
            </Button>
            <Button variant="secondary" onClick={runSample} disabled={busy} icon={<Sparkles className="h-3.5 w-3.5" />}>
              Try sample analysis
            </Button>
            {(file || result) && !busy && (
              <Button
                variant="ghost"
                onClick={() => {
                  clearFile();
                  setResult(null);
                }}
              >
                Reset
              </Button>
            )}
          </div>
          <p className="mt-2 text-[9px] leading-relaxed text-slate-600">
            Sample analysis uses fixed demo landmarks and is not derived from your uploaded video. Real results only appear when the backend responds.
          </p>
        </GlassCard>

        <div className="space-y-4">
          <GlassCard>
            <CardHeader title="What gets checked" description="When AI review is enabled" icon={<Cpu className="h-4 w-4" />} />
            <div className="mt-4 space-y-2">
              {[
                { title: 'Joint alignment', body: 'Knees, hips, shoulders and spine through the rep.' },
                { title: 'Range of motion', body: 'Depth, lockout and consistency across reps.' },
                { title: 'Tempo & control', body: 'Eccentric speed, pauses and rep pacing.' },
                { title: 'Symmetry', body: 'Left-right differences and weight shift.' },
              ].map((item) => (
                <div key={item.title} className="flex items-start gap-2.5 rounded-lg border border-white/[0.05] bg-white/[0.02] px-2.5 py-2">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-mint-300" />
                  <div>
                    <p className="text-[11px] font-semibold text-slate-200">{item.title}</p>
                    <p className="mt-0.5 text-[10px] leading-relaxed text-slate-500">{item.body}</p>
                  </div>
                </div>
              ))}
            </div>
          </GlassCard>

          <GlassCard>
            <CardHeader title="Better recordings" description="Give the model a clean look" icon={<Video className="h-4 w-4" />} />
            <ul className="mt-4 space-y-2">
              {[
                'Whole body visible for every rep',
                'Camera at hip height, 2–3 m away',
                'Side-on for squat, deadlift and lunge',
                'Even lighting, contrasting clothes',
                'One exercise and 5–10 reps per clip',
              ].map((tip) => (
                <li key={tip} className="flex items-start gap-2 text-[11px] leading-relaxed text-slate-400">
                  <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-volt-400" />
                  {tip}
                </li>
              ))}
            </ul>
          </GlassCard>

          <div className="flex items-start gap-2.5 rounded-xl border border-white/[0.06] bg-white/[0.015] p-3.5">
            <Lock className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500" />
            <p className="text-[10px] leading-relaxed text-slate-500">
              In demo mode, videos never leave your device. When enabled, clips are sent only to the configured analysis endpoint
              and are not stored by FitSync.
            </p>
          </div>
        </div>
      </div>

      {result ? (
        <GlassCard className="overflow-hidden" padded={false}>
          <div className="border-b border-white/[0.06] p-5 sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge tone={result.demo ? 'amber' : 'mint'} dot>
                    {result.demo ? 'Demo simulation' : 'Backend analysis'}
                  </StatusBadge>
                  <StatusBadge tone="slate">{result.exercise}</StatusBadge>
                  <span className="text-[10px] text-slate-600">{formatShortDate(result.createdAt.slice(0, 10))}</span>
                </div>
                <h3 className="mt-2 font-display text-xl font-bold text-white">
                  {result.demo ? 'Sample technique report' : 'Technique report'}
                </h3>
                <p className="mt-1 max-w-2xl text-[11px] leading-relaxed text-slate-400">{result.summary}</p>
              </div>
              <div className="flex items-center gap-4">
                <ProgressRing
                  value={result.score}
                  size={104}
                  strokeWidth={8}
                  tone={result.score >= 85 ? 'mint' : result.score >= 70 ? 'volt' : 'amber'}
                  trackOpacity={0.06}
                >
                  <span className="font-display text-2xl font-bold text-white">{result.score}</span>
                  <span className="text-[8px] uppercase tracking-[0.16em] text-slate-600">form score</span>
                </ProgressRing>
                <div className="space-y-2">
                  <div>
                    <p className="text-[9px] uppercase tracking-[0.12em] text-slate-600">Reps</p>
                    <p className="text-sm font-bold text-white">{result.repsDetected}</p>
                  </div>
                  <div>
                    <p className="text-[9px] uppercase tracking-[0.12em] text-slate-600">Tempo</p>
                    <p className="text-[11px] font-semibold text-slate-300">{result.tempo}</p>
                  </div>
                </div>
              </div>
            </div>

            {result.demo && (
              <div className="mt-4 flex items-start gap-2 rounded-xl border border-amber-400/20 bg-amber-400/[0.05] px-3 py-2.5">
                <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-300" />
                <p className="text-[10px] leading-relaxed text-amber-200/80">
                  This report is a demonstration using fixed landmark data. It is not an analysis of your uploaded clip.
                </p>
              </div>
            )}
          </div>

          <div className="grid gap-0 lg:grid-cols-12">
            <div className="relative p-5 lg:col-span-5 lg:border-r lg:border-white/[0.06] sm:p-6">
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">Pose map</p>
                <StatusBadge tone={result.demo ? 'amber' : 'mint'}>{result.demo ? 'Illustrative' : 'Tracked'}</StatusBadge>
              </div>
              <PoseMap landmarks={result.landmarks} demo={result.demo} exercise={result.exercise} />
              <p className="mt-3 text-[9px] leading-relaxed text-slate-600">
                {result.demo
                  ? 'Fixed demo landmarks — not extracted from your video.'
                  : `${result.landmarks.length} tracked landmarks returned by the analysis backend.`}
              </p>
            </div>

            <div className="p-5 lg:col-span-7 sm:p-6">
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500">Coaching feedback</p>
                <span className="text-[10px] text-slate-600">{result.feedback.length} checks</span>
              </div>
              <div className="mt-3 space-y-2">
                {result.feedback.map((item) => {
                  const style = FEEDBACK_STYLES[item.status];
                  const Icon = style.icon;
                  return (
                    <div key={item.id} className={cn('rounded-xl border p-3', style.className)}>
                      <div className="flex items-start justify-between gap-2">
                        <p className="flex items-center gap-1.5 text-[11px] font-semibold text-white">
                          <Icon className="h-3.5 w-3.5 shrink-0" /> {item.label}
                        </p>
                        <span className="text-[8px] font-bold uppercase tracking-[0.12em] opacity-70">{style.label}</span>
                      </div>
                      <p className="mt-1.5 text-[10px] leading-relaxed text-slate-400">{item.detail}</p>
                      <p className="mt-1.5 flex items-start gap-1.5 text-[10px] leading-relaxed text-slate-300">
                        <Zap className="mt-0.5 h-3 w-3 shrink-0 text-volt-400" /> {item.correction}
                      </p>
                    </div>
                  );
                })}
              </div>
              {!result.demo && (
                <Link to="/coach" className="mt-3 flex items-center justify-end gap-1 text-[10px] font-semibold text-volt-400 hover:text-volt-300">
                  Ask the coach about this lift <ChevronRight className="h-3 w-3" />
                </Link>
              )}
            </div>
          </div>
        </GlassCard>
      ) : (
        <GlassCard>
          <CardHeader
            title="How analysis works"
            description="A transparent view of what happens in each mode"
            icon={<ScanLine className="h-4 w-4" />}
          />
          <div className="mt-4 grid gap-2.5 md:grid-cols-3">
            {[
              {
                step: '01',
                title: 'Upload or sample',
                body: 'Choose a clip for backend analysis, or load a fixed sample report to explore the feedback layout.',
              },
              {
                step: '02',
                title: 'Pose extraction',
                body: 'A connected backend tracks joints across frames, detects reps and scores key technique checkpoints.',
              },
              {
                step: '03',
                title: 'Actionable review',
                body: 'You get specific corrections — not just a score. Sample results are always clearly labelled as demo data.',
              },
            ].map((item) => (
              <div key={item.step} className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
                <span className="font-display text-lg font-bold text-volt-400/60">{item.step}</span>
                <p className="mt-1 text-xs font-semibold text-white">{item.title}</p>
                <p className="mt-1 text-[10px] leading-relaxed text-slate-500">{item.body}</p>
              </div>
            ))}
          </div>
          {!configured && (
            <EmptyState
              compact
              className="mt-4"
              icon={<Cpu className="h-5 w-5" />}
              title="Backend integration point"
              description="POST /api/ai/form-analysis with sampled JPEG frames and exercise metadata. The backend sends these frames to the configured vision model."
              action={
                <Button size="sm" variant="secondary" onClick={runSample} icon={<Sparkles className="h-3.5 w-3.5" />}>
                  Load sample report
                </Button>
              }
            />
          )}
        </GlassCard>
      )}

      <div className="flex items-start gap-2 rounded-xl border border-white/[0.06] bg-white/[0.015] px-3.5 py-3 text-[10px] leading-relaxed text-slate-600">
        <Clock className="mt-0.5 h-3.5 w-3.5 shrink-0" />
        Analysis is educational and not medical advice. Stop any movement that causes sharp pain and consult a qualified professional for persistent issues.
      </div>
    </div>
  );
}

function PoseMap({ landmarks, demo, exercise }: { landmarks: PoseLandmark[]; demo: boolean; exercise: string }) {
  return (
    <div className="relative mt-3 aspect-[4/5] overflow-hidden rounded-2xl border border-white/[0.08] bg-ink-950">
      <img src={IMAGES.analyzer} alt="" className="absolute inset-0 h-full w-full object-cover opacity-[0.16] grayscale" />
      <div className="absolute inset-0 bg-gradient-to-b from-ink-950/20 via-ink-950/10 to-ink-950/80" />
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.035)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.035)_1px,transparent_1px)] bg-[size:32px_32px]" />
      <span className="absolute left-3 top-3 rounded-md border border-white/10 bg-ink-950/60 px-2 py-1 text-[8px] font-bold uppercase tracking-[0.14em] text-slate-400 backdrop-blur">
        {exercise}
      </span>
      <span className={cn('absolute right-3 top-3 rounded-md border px-2 py-1 text-[8px] font-bold uppercase tracking-[0.14em] backdrop-blur', demo ? 'border-amber-400/25 bg-amber-400/10 text-amber-300' : 'border-mint-400/25 bg-mint-400/10 text-mint-300')}>
        {demo ? 'Demo' : 'Live'}
      </span>
      <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" aria-label="Pose landmark map">
        {POSE_CONNECTIONS.map(([from, to], index) => {
          const a = landmarks[from];
          const b = landmarks[to];
          if (!a || !b) return null;
          return (
            <line
              key={index}
              x1={a.x * 100}
              y1={a.y * 100}
              x2={b.x * 100}
              y2={b.y * 100}
              stroke={demo ? 'rgba(245,158,11,0.65)' : 'rgba(182,255,59,0.75)'}
              strokeWidth={1.4}
              strokeLinecap="round"
            />
          );
        })}
        {landmarks.map((landmark, index) => (
          <g key={index}>
            <circle cx={landmark.x * 100} cy={landmark.y * 100} r={2.2} fill={demo ? '#fbbf24' : '#b6ff3b'} opacity={0.18} />
            <circle
              cx={landmark.x * 100}
              cy={landmark.y * 100}
              r={1.05}
              fill={demo ? '#fde68a' : '#eaffb8'}
              opacity={Math.max(0.55, landmark.visibility)}
            />
          </g>
        ))}
      </svg>
      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[8px] uppercase tracking-[0.12em] text-slate-600">
        <span>{landmarks.length} landmarks</span>
        <span className="flex items-center gap-1">
          <span className={cn('h-1 w-1 rounded-full', demo ? 'bg-amber-400' : 'bg-volt-400')} />
          Pose overlay
        </span>
      </div>
    </div>
  );
}
