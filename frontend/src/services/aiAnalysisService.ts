import type { FormAnalysisResult, FormFeedback, PoseLandmark } from '@/types/fitness';
import { isoNow, uid } from '@/utils/fitness';

const API_BASE = (import.meta.env.VITE_AI_API_URL as string | undefined) ?? '/api';

export class AnalysisUnavailableError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AnalysisUnavailableError';
  }
}

export interface AnalyzeFormInput {
  file: File;
  exerciseId: string;
  exerciseName: string;
  onProgress?: (progress: number) => void;
  signal?: AbortSignal;
}

const ANALYSIS_FRAME_COUNT = 7;
const ANALYSIS_FRAME_EDGE = 640;

async function extractVideoFrames(file: File, onProgress?: (progress: number) => void): Promise<Blob[]> {
  const video = document.createElement('video');
  const objectUrl = URL.createObjectURL(file);
  video.muted = true;
  video.preload = 'auto';
  video.playsInline = true;
  video.src = objectUrl;

  const waitFor = (event: 'loadedmetadata' | 'seeked' | 'error') =>
    new Promise<void>((resolve, reject) => {
      const timeout = window.setTimeout(() => reject(new Error('Could not read the video. Try exporting it as MP4 or WebM.')), 15_000);
      const cleanup = () => {
        window.clearTimeout(timeout);
        video.removeEventListener('loadedmetadata', loaded);
        video.removeEventListener('seeked', loaded);
        video.removeEventListener('error', failed);
      };
      const loaded = () => { cleanup(); resolve(); };
      const failed = () => { cleanup(); reject(new Error('Could not read this video format in your browser.')); };
      video.addEventListener(event === 'error' ? 'loadedmetadata' : event, loaded, { once: true });
      video.addEventListener('error', failed, { once: true });
    });

  const toJpeg = (canvas: HTMLCanvasElement) => new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('Could not capture a frame from the video.')), 'image/jpeg', 0.78);
  });

  try {
    await waitFor('loadedmetadata');
    if (!Number.isFinite(video.duration) || video.duration <= 0) throw new Error('This video has no readable duration.');
    await new Promise<void>((resolve, reject) => {
      const timeout = window.setTimeout(() => reject(new Error('The video did not load in time.')), 15_000);
      if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
        window.clearTimeout(timeout);
        resolve();
        return;
      }
      video.addEventListener('loadeddata', () => { window.clearTimeout(timeout); resolve(); }, { once: true });
      video.addEventListener('error', () => { window.clearTimeout(timeout); reject(new Error('Could not decode this video.')); }, { once: true });
    });

    const scale = Math.min(1, ANALYSIS_FRAME_EDGE / Math.max(video.videoWidth, video.videoHeight));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(video.videoWidth * scale));
    canvas.height = Math.max(1, Math.round(video.videoHeight * scale));
    const context = canvas.getContext('2d');
    if (!context) throw new Error('Frame extraction is not supported by this browser.');

    const frames: Blob[] = [];
    for (let index = 0; index < ANALYSIS_FRAME_COUNT; index += 1) {
      const time = Math.min(video.duration * (0.08 + 0.84 * index / (ANALYSIS_FRAME_COUNT - 1)), Math.max(0, video.duration - 0.05));
      video.currentTime = time;
      await waitFor('seeked');
      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      frames.push(await toJpeg(canvas));
      onProgress?.(Math.round(((index + 1) / ANALYSIS_FRAME_COUNT) * 20));
    }
    return frames;
  } finally {
    video.pause();
    video.removeAttribute('src');
    video.load();
    URL.revokeObjectURL(objectUrl);
  }
}

export const POSE_CONNECTIONS: Array<[number, number]> = [
  [0, 1],
  [0, 2],
  [1, 2],
  [1, 3],
  [3, 5],
  [2, 4],
  [4, 6],
  [1, 7],
  [2, 8],
  [7, 8],
  [7, 9],
  [9, 11],
  [8, 10],
  [10, 12],
];

export const DEMO_LANDMARKS: PoseLandmark[] = [
  { name: 'Head', x: 0.5, y: 0.13, visibility: 0.99 },
  { name: 'L shoulder', x: 0.4, y: 0.28, visibility: 0.97 },
  { name: 'R shoulder', x: 0.6, y: 0.28, visibility: 0.97 },
  { name: 'L elbow', x: 0.33, y: 0.44, visibility: 0.94 },
  { name: 'R elbow', x: 0.67, y: 0.44, visibility: 0.94 },
  { name: 'L wrist', x: 0.39, y: 0.57, visibility: 0.9 },
  { name: 'R wrist', x: 0.61, y: 0.57, visibility: 0.9 },
  { name: 'L hip', x: 0.44, y: 0.53, visibility: 0.96 },
  { name: 'R hip', x: 0.56, y: 0.53, visibility: 0.96 },
  { name: 'L knee', x: 0.41, y: 0.73, visibility: 0.93 },
  { name: 'R knee', x: 0.59, y: 0.73, visibility: 0.93 },
  { name: 'L ankle', x: 0.38, y: 0.92, visibility: 0.88 },
  { name: 'R ankle', x: 0.62, y: 0.92, visibility: 0.88 },
];

const FEEDBACK_LIBRARY: Record<string, FormFeedback[]> = {
  'barbell-squat': [
    {
      id: 'knee',
      label: 'Knee tracking',
      status: 'warning',
      detail: 'Right knee drifts inward slightly at the bottom of the rep.',
      correction: 'Think “spread the floor” and press the right knee out over the little toe.',
    },
    {
      id: 'depth',
      label: 'Squat depth',
      status: 'good',
      detail: 'Hip crease reaches just below parallel on 4 of 5 reps.',
      correction: 'Maintain this range while keeping your brace and heel pressure.',
    },
    {
      id: 'torso',
      label: 'Torso control',
      status: 'good',
      detail: 'Trunk angle stays consistent with no excessive forward collapse.',
      correction: 'Keep the same breathing pattern on your heavier sets.',
    },
    {
      id: 'tempo',
      label: 'Descent tempo',
      status: 'warning',
      detail: 'Descent accelerates in the final third of the movement.',
      correction: 'Take a 3-second descent and pause for one beat before driving up.',
    },
  ],
  'pushup': [
    {
      id: 'elbow',
      label: 'Elbow angle',
      status: 'warning',
      detail: 'Elbows flare beyond 60° from the torso on the left side.',
      correction: 'Angle elbows back at roughly 45° and keep wrists under shoulders.',
    },
    {
      id: 'core',
      label: 'Core position',
      status: 'good',
      detail: 'Head, hips and heels stay in a consistent line.',
      correction: 'Keep glutes engaged throughout the set.',
    },
    {
      id: 'depth',
      label: 'Range of motion',
      status: 'good',
      detail: 'Chest lowers to within a fist of the floor on most reps.',
      correction: 'Maintain full range without resting on the floor.',
    },
  ],
  deadlift: [
    {
      id: 'spine',
      label: 'Spinal position',
      status: 'good',
      detail: 'Neutral spine is maintained from setup to lockout.',
      correction: 'Continue bracing before every rep and keep the bar close.',
    },
    {
      id: 'hips',
      label: 'Hip hinge',
      status: 'warning',
      detail: 'Hips rise slightly faster than the shoulders on rep 3.',
      correction: 'Push the floor away and let hips and shoulders rise together.',
    },
    {
      id: 'lockout',
      label: 'Lockout',
      status: 'good',
      detail: 'No hyperextension at the top; glutes finish the lift.',
      correction: 'Stand tall without leaning back.',
    },
  ],
};

function generalFeedback(exerciseName: string): FormFeedback[] {
  return [
    {
      id: 'alignment',
      label: 'Body alignment',
      status: 'good',
      detail: `Overall alignment during the ${exerciseName.toLowerCase()} looks controlled.`,
      correction: 'Keep the same setup and brace before every repetition.',
    },
    {
      id: 'control',
      label: 'Movement control',
      status: 'warning',
      detail: 'Tempo becomes quicker through the middle portion of the set.',
      correction: 'Slow the eccentric phase to 3 seconds and own the bottom position.',
    },
    {
      id: 'stability',
      label: 'Joint stability',
      status: 'good',
      detail: 'No significant collapse or wobble was detected in the tracked joints.',
      correction: 'Maintain steady foot and hand pressure throughout.',
    },
  ];
}

export const aiAnalysisService = {
  isConfigured(): boolean {
    return import.meta.env.VITE_AI_ANALYZER_ENABLED === 'true';
  },

  unavailableMessage(): string {
    return 'No video analysis was performed. Configure the backend with OPENAI_API_KEY and AI_ANALYSIS_ENABLED=true, then set VITE_AI_ANALYZER_ENABLED=true in the frontend and restart both servers.';
  },

  async analyzeForm(input: AnalyzeFormInput): Promise<FormAnalysisResult> {
    if (!this.isConfigured()) {
      throw new AnalysisUnavailableError(this.unavailableMessage());
    }

    const frames = await extractVideoFrames(input.file, input.onProgress);
    const formData = new FormData();
    frames.forEach((frame, index) => formData.append('frames', frame, `frame-${index + 1}.jpg`));
    formData.append('exerciseId', input.exerciseId);
    formData.append('exerciseName', input.exerciseName);

    const payload = await new Promise<FormAnalysisResult>((resolve, reject) => {
      const request = new XMLHttpRequest();
      request.open('POST', `${API_BASE.replace(/\/$/, '')}/ai/form-analysis`);
      request.responseType = 'json';
      request.timeout = 180_000;

      request.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          input.onProgress?.(20 + Math.min(50, Math.round((event.loaded / event.total) * 50)));
        }
      };
      request.onload = () => {
        if (request.status < 200 || request.status >= 300) {
          reject(new Error(`Analysis service returned ${request.status}. Please try again later.`));
          return;
        }
        const body = request.response as { data?: FormAnalysisResult } | FormAnalysisResult;
        const result = 'data' in body && body.data ? body.data : (body as FormAnalysisResult);
        if (!result?.landmarks || !result?.feedback) {
          reject(new Error('The analysis service returned an unexpected response.'));
          return;
        }
        resolve({ ...result, source: 'backend', demo: false });
      };
      request.onerror = () => reject(new Error('Could not reach the analysis service. Check that the backend is running.'));
      request.ontimeout = () => reject(new Error('Analysis timed out. Try a shorter video.'));
      input.signal?.addEventListener('abort', () => request.abort());

      request.send(formData);
    });

    input.onProgress?.(100);
    return payload;
  },

  getDemoAnalysis(exerciseId: string, exerciseName: string): FormAnalysisResult {
    const feedback = FEEDBACK_LIBRARY[exerciseId] ?? generalFeedback(exerciseName);
    return {
      id: uid('demo-analysis'),
      exercise: exerciseName,
      source: 'demo',
      score: 82,
      repsDetected: 5,
      tempo: '3.1 s per rep',
      landmarks: DEMO_LANDMARKS,
      feedback,
      summary:
        'This is a sample analysis generated from fixed demo landmarks — it is not the result of analyzing your uploaded video. It demonstrates the feedback format a connected pose-estimation backend would return.',
      demo: true,
      createdAt: isoNow(),
    };
  },
};

export function validateVideo(file: File): string | null {
  const allowed = ['video/mp4', 'video/quicktime', 'video/webm'];
  if (!allowed.includes(file.type)) return 'Unsupported format. Upload an MP4, MOV or WebM video.';
  if (file.size > 100 * 1024 * 1024) return 'Video is larger than 100 MB. Trim it or export a smaller file.';
  if (file.size < 10 * 1024) return 'That file looks too small to contain a usable video.';
  return null;
}
