import { useCallback, useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';

type SceneId = 'forest' | 'beach' | 'snow' | 'sunset';

type SceneMeta = {
  id: SceneId;
  label: string;
};

const SCENES: SceneMeta[] = [
  { id: 'forest', label: '숲속 밤' },
  { id: 'beach', label: '바닷가 밤' },
  { id: 'snow', label: '눈 내리는 겨울 캠핑' },
  { id: 'sunset', label: '노을 지는 저녁' },
];

type FlyingLog = {
  startX: number;
  startY: number;
  endX: number;
  endY: number;
  progress: number;
  duration: number;
  rotStart: number;
  rotEnd: number;
  peakHeight: number;
  length: number;
  thickness: number;
};

type RestingLog = {
  angle: number;
  offsetX: number;
  offsetY: number;
  length: number;
  thickness: number;
  age: number;
};

type Spark = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  hue: number;
};

type Smoke = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
};

type Star = { x: number; y: number; r: number; phase: number; speed: number };
type SnowFlake = { x: number; y: number; r: number; speed: number; drift: number; phase: number };

const STORAGE_KEY_SCENE = 'neatkithub-campfire-scene';
const STORAGE_KEY_LOGS = 'neatkithub-campfire-logs';

function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function easeInOut(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}

export default function CampfireTool() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [sceneIndex, setSceneIndex] = useState<number>(() => {
    if (typeof window === 'undefined') return 0;
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY_SCENE);
      const idx = SCENES.findIndex((s) => s.id === saved);
      return idx >= 0 ? idx : 0;
    } catch {
      return 0;
    }
  });
  const [soundOn, setSoundOn] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [logsToday, setLogsToday] = useState<number>(() => {
    if (typeof window === 'undefined') return 0;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY_LOGS);
      if (!raw) return 0;
      const parsed = JSON.parse(raw) as { date?: string; count?: number };
      return parsed.date === getTodayKey() ? Number(parsed.count) || 0 : 0;
    } catch {
      return 0;
    }
  });
  const [heatDisplay, setHeatDisplay] = useState(58);
  const [toastLabel, setToastLabel] = useState<string | null>(null);

  const toastTimerRef = useRef<number | null>(null);
  const transitionRef = useRef<{ fromIdx: number; toIdx: number; progress: number }>({
    fromIdx: sceneIndex,
    toIdx: sceneIndex,
    progress: 1,
  });
  const sceneIndexRef = useRef(sceneIndex);
  sceneIndexRef.current = sceneIndex;

  // Simulation refs
  const heatRef = useRef(58);
  const burstRef = useRef(0);
  const flyingLogsRef = useRef<FlyingLog[]>([]);
  const restingLogsRef = useRef<RestingLog[]>([
    { angle: -0.35, offsetX: -12, offsetY: 4, length: 92, thickness: 18, age: 0.45 },
    { angle: 0.32, offsetX: 12, offsetY: 6, length: 94, thickness: 18, age: 0.35 },
    { angle: -0.05, offsetX: 0, offsetY: -2, length: 84, thickness: 16, age: 0.25 },
  ]);
  const sparksRef = useRef<Spark[]>([]);
  const smokeRef = useRef<Smoke[]>([]);
  const starsRef = useRef<Star[]>(
    Array.from({ length: 65 }, () => ({
      x: Math.random(),
      y: Math.random() * 0.56,
      r: 0.7 + Math.random() * 1.4,
      phase: Math.random() * Math.PI * 2,
      speed: 0.7 + Math.random() * 1.6,
    })),
  );
  const snowRef = useRef<SnowFlake[]>(
    Array.from({ length: 70 }, () => ({
      x: Math.random(),
      y: Math.random(),
      r: 1 + Math.random() * 2.2,
      speed: 0.03 + Math.random() * 0.055,
      drift: 0.015 + Math.random() * 0.025,
      phase: Math.random() * Math.PI * 2,
    })),
  );

  // Pointer gesture tracking
  const pointerRef = useRef<{ active: boolean; startX: number; startY: number }>({
    active: false,
    startX: 0,
    startY: 0,
  });

  // Web Audio refs
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rumbleGainRef = useRef<GainNode | null>(null);
  const crackleTimerRef = useRef<number | null>(null);
  const soundOnRef = useRef(soundOn);
  soundOnRef.current = soundOn;

  const playCrackle = useCallback((volume = 0.36, isSnap = false) => {
    const ctx = audioCtxRef.current;
    if (!ctx || ctx.state !== 'running') return;
    // isSnap: 굵은 장작 튀는 "딱!" 소리 / false: 작은 불티 "틱, 칙" 소리
    const duration = isSnap
      ? 0.02 + Math.random() * 0.025
      : 0.005 + Math.random() * 0.012;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      const env = Math.pow(1 - i / bufferSize, isSnap ? 2.0 : 2.8);
      data[i] = (Math.random() * 2 - 1) * env;
    }
    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = isSnap
      ? 850 + Math.random() * 1100
      : 2600 + Math.random() * 3800;
    filter.Q.value = isSnap ? 1.2 + Math.random() * 1.4 : 2.0 + Math.random() * 2.5;

    const gain = ctx.createGain();
    gain.gain.value = volume * (0.65 + Math.random() * 0.7);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start();
  }, []);

  const playLogImpact = useCallback(() => {
    const ctx = audioCtxRef.current;
    if (!ctx || ctx.state !== 'running' || !soundOnRef.current) return;
    const now = ctx.currentTime;

    // Low thud
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(135, now);
    osc.frequency.exponentialRampToValueAtTime(48, now + 0.14);
    oscGain.gain.setValueAtTime(0.28, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.16);

    // Burst of crackles
    setTimeout(() => playCrackle(0.32), 20);
    setTimeout(() => playCrackle(0.26), 90);
    setTimeout(() => playCrackle(0.2), 180);
  }, [playCrackle]);

  const scheduleCrackle = useCallback(() => {
    if (crackleTimerRef.current !== null) {
      window.clearTimeout(crackleTimerRef.current);
    }
    if (!soundOnRef.current) return;
    const heatFactor = Math.max(0.25, heatRef.current / 100);
    const delay = (80 + Math.random() * 370) / (0.65 + heatFactor * 0.75);
    crackleTimerRef.current = window.setTimeout(() => {
      if (soundOnRef.current) {
        const isSnap = Math.random() < 0.35;
        const baseVol = (isSnap ? 0.28 : 0.22) + heatFactor * 0.2;
        playCrackle(baseVol, isSnap);

        // 랜덤으로 20~75ms 간격의 연속 "따닥!" 버스트 재생
        const burstRoll = Math.random();
        if (burstRoll < 0.45) {
          setTimeout(() => {
            if (soundOnRef.current) playCrackle(baseVol * 0.85, Math.random() < 0.5);
          }, 22 + Math.random() * 48);
        }
        if (burstRoll < 0.16) {
          setTimeout(() => {
            if (soundOnRef.current) playCrackle(baseVol * 0.7, false);
          }, 75 + Math.random() * 55);
        }
        scheduleCrackle();
      }
    }, delay);
  }, [playCrackle]);

  const toggleSound = useCallback(async () => {
    if (!soundOn) {
      let ctx = audioCtxRef.current;
      if (!ctx) {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
        if (!AudioCtx) return;
        ctx = new AudioCtx();
        audioCtxRef.current = ctx;

        // Continuous low-pass fire rumble
        const bufferSize = ctx.sampleRate * 3;
        const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
        const out = noiseBuffer.getChannelData(0);
        let lastOut = 0;
        for (let i = 0; i < bufferSize; i++) {
          const white = Math.random() * 2 - 1;
          out[i] = (lastOut + 0.04 * white) / 1.04;
          lastOut = out[i];
          out[i] *= 2.4;
        }
        const noise = ctx.createBufferSource();
        noise.buffer = noiseBuffer;
        noise.loop = true;

        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 340;

        const gain = ctx.createGain();
        gain.gain.value = 0.22;
        rumbleGainRef.current = gain;

        noise.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        noise.start();
      }
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }
      if (rumbleGainRef.current) {
        rumbleGainRef.current.gain.setTargetAtTime(0.09 + (heatRef.current / 100) * 0.1, ctx.currentTime, 0.2);
      }
      soundOnRef.current = true;
      setSoundOn(true);
      scheduleCrackle();
    } else {
      soundOnRef.current = false;
      setSoundOn(false);
      if (crackleTimerRef.current !== null) {
        window.clearTimeout(crackleTimerRef.current);
        crackleTimerRef.current = null;
      }
      if (rumbleGainRef.current && audioCtxRef.current) {
        rumbleGainRef.current.gain.setTargetAtTime(0.0001, audioCtxRef.current.currentTime, 0.15);
      }
    }
  }, [soundOn, scheduleCrackle]);

  useEffect(() => {
    return () => {
      if (crackleTimerRef.current !== null) window.clearTimeout(crackleTimerRef.current);
      if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
      if (audioCtxRef.current) {
        audioCtxRef.current.close().catch(() => {});
      }
    };
  }, []);

  const showToast = useCallback((text: string) => {
    setToastLabel(text);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastLabel(null);
    }, 1500);
  }, []);

  const switchScene = useCallback(
    (delta: 1 | -1) => {
      const current = sceneIndexRef.current;
      const next = (current + delta + SCENES.length) % SCENES.length;
      if (next === current) return;
      transitionRef.current = { fromIdx: current, toIdx: next, progress: 0 };
      setSceneIndex(next);
      showToast(SCENES[next].label);
      try {
        window.localStorage.setItem(STORAGE_KEY_SCENE, SCENES[next].id);
      } catch {
        // ignore storage errors
      }
    },
    [showToast],
  );

  const throwLog = useCallback(() => {
    const canvas = canvasRef.current;
    const w = canvas ? canvas.clientWidth || 800 : 800;
    const h = canvas ? canvas.clientHeight || 480 : 480;

    // Pick random off-screen side (left, right, or bottom)
    const side = Math.random();
    let startX = -80;
    let startY = h * (0.45 + Math.random() * 0.45);
    if (side > 0.65) {
      startX = w + 80;
      startY = h * (0.45 + Math.random() * 0.45);
    } else if (side > 0.35) {
      startX = w * (0.2 + Math.random() * 0.6);
      startY = h + 70;
    }

    flyingLogsRef.current.push({
      startX,
      startY,
      endX: w / 2 + (Math.random() - 0.5) * 42,
      endY: h * 0.72 + (Math.random() - 0.5) * 14,
      progress: 0,
      duration: 0.48 + Math.random() * 0.14,
      rotStart: (Math.random() - 0.5) * 2.2,
      rotEnd: (Math.random() - 0.5) * 0.8 + (Math.random() > 0.5 ? Math.PI : -Math.PI),
      peakHeight: 110 + Math.random() * 70,
      length: 76 + Math.random() * 24,
      thickness: 15 + Math.random() * 5,
    });

    setLogsToday((prev) => {
      const next = prev + 1;
      try {
        window.localStorage.setItem(
          STORAGE_KEY_LOGS,
          JSON.stringify({ date: getTodayKey(), count: next }),
        );
      } catch {
        // ignore storage errors
      }
      return next;
    });
  }, []);

  // Keyboard shortcuts: Space = throw log, ArrowLeft/Right = switch background
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        throwLog();
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        switchScene(1);
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        switchScene(-1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [throwLog, switchScene]);

  // Fullscreen listener
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = useCallback(async () => {
    const el = containerRef.current;
    if (!el) return;
    try {
      if (!document.fullscreenElement) {
        await el.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // ignore if unsupported
    }
  }, []);

  // Pointer handlers for tap (throw log) vs horizontal swipe (switch scene)
  const handlePointerDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    pointerRef.current = { active: true, startX: e.clientX, startY: e.clientY };
  };

  const handlePointerUp = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!pointerRef.current.active) return;
    const dx = e.clientX - pointerRef.current.startX;
    const dy = e.clientY - pointerRef.current.startY;
    pointerRef.current.active = false;

    const absX = Math.abs(dx);
    const absY = Math.abs(dy);

    if (absX >= 60 && absX > absY * 1.2) {
      switchScene(dx < 0 ? 1 : -1);
    } else if (Math.hypot(dx, dy) < 15) {
      throwLog();
    }
  };

  const handlePointerCancel = () => {
    pointerRef.current.active = false;
  };

  // Main Canvas render loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTime = performance.now();
    let heatUiTimer = 0;

    const drawSceneBackground = (id: SceneId, w: number, h: number, time: number, heatNorm: number, alpha: number) => {
      if (alpha <= 0.001) return;
      ctx.save();
      ctx.globalAlpha = alpha;

      const horizonY = h * 0.6;

      if (id === 'forest') {
        const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
        sky.addColorStop(0, '#070b1a');
        sky.addColorStop(0.65, '#101a36');
        sky.addColorStop(1, '#1d2642');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, w, horizonY + 10);

        // Moon
        ctx.fillStyle = 'rgba(241, 245, 249, 0.9)';
        ctx.beginPath();
        ctx.arc(w * 0.82, h * 0.16, 22, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#0a1026';
        ctx.beginPath();
        ctx.arc(w * 0.82 + 7, h * 0.16 - 5, 20, 0, Math.PI * 2);
        ctx.fill();

        // Stars
        for (const s of starsRef.current) {
          const twinkle = 0.45 + 0.55 * Math.sin(time * s.speed + s.phase);
          ctx.fillStyle = `rgba(248, 250, 252, ${twinkle.toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
          ctx.fill();
        }

        // Far hills
        ctx.fillStyle = '#0e1628';
        ctx.beginPath();
        ctx.moveTo(0, horizonY);
        ctx.quadraticCurveTo(w * 0.25, horizonY - 58, w * 0.5, horizonY - 22);
        ctx.quadraticCurveTo(w * 0.78, horizonY - 68, w, horizonY - 12);
        ctx.lineTo(w, h);
        ctx.lineTo(0, h);
        ctx.closePath();
        ctx.fill();

        // Pine trees silhouette
        ctx.fillStyle = '#09111f';
        const treeCount = Math.max(10, Math.floor(w / 68));
        for (let i = 0; i < treeCount; i++) {
          const tx = (i / (treeCount - 1)) * w;
          const distFromCenter = Math.abs(tx - w * 0.5) / (w * 0.5);
          if (distFromCenter < 0.22) continue;
          const th = 55 + ((i * 37) % 48);
          const tw = 24 + ((i * 19) % 14);
          ctx.beginPath();
          ctx.moveTo(tx, horizonY - th);
          ctx.lineTo(tx - tw, horizonY + 8);
          ctx.lineTo(tx + tw, horizonY + 8);
          ctx.closePath();
          ctx.fill();
        }

        // Camping tent with warm lantern
        const tentX = w * 0.19;
        const tentY = horizonY + 24;
        ctx.fillStyle = '#1f2937';
        ctx.beginPath();
        ctx.moveTo(tentX, tentY - 52);
        ctx.lineTo(tentX - 58, tentY + 12);
        ctx.lineTo(tentX + 58, tentY + 12);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = `rgba(251, 191, 36, ${(0.35 + heatNorm * 0.2).toFixed(2)})`;
        ctx.beginPath();
        ctx.moveTo(tentX, tentY - 38);
        ctx.lineTo(tentX - 18, tentY + 12);
        ctx.lineTo(tentX + 14, tentY + 12);
        ctx.closePath();
        ctx.fill();

        // Ground
        const ground = ctx.createLinearGradient(0, horizonY, 0, h);
        ground.addColorStop(0, '#0b1220');
        ground.addColorStop(1, '#070a12');
        ctx.fillStyle = ground;
        ctx.fillRect(0, horizonY, w, h - horizonY);
      } else if (id === 'beach') {
        const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
        sky.addColorStop(0, '#040a18');
        sky.addColorStop(0.6, '#0c203c');
        sky.addColorStop(1, '#193556');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, w, horizonY);

        for (const s of starsRef.current) {
          const twinkle = 0.4 + 0.6 * Math.sin(time * s.speed + s.phase);
          ctx.fillStyle = `rgba(226, 232, 240, ${twinkle.toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(s.x * w, s.y * h * 0.9, s.r, 0, Math.PI * 2);
          ctx.fill();
        }

        // Full moon
        ctx.fillStyle = 'rgba(241, 245, 249, 0.92)';
        ctx.beginPath();
        ctx.arc(w * 0.5, h * 0.22, 26, 0, Math.PI * 2);
        ctx.fill();

        // Ocean
        const seaTop = horizonY - 18;
        const seaBot = horizonY + 46;
        const sea = ctx.createLinearGradient(0, seaTop, 0, seaBot);
        sea.addColorStop(0, '#0e2c4a');
        sea.addColorStop(1, '#0b2036');
        ctx.fillStyle = sea;
        ctx.fillRect(0, seaTop, w, seaBot - seaTop);

        // Moonlight reflection on water
        for (let i = 0; i < 14; i++) {
          const ry = seaTop + 5 + i * 4.2;
          const rw = 18 + i * 6 + Math.sin(time * 2 + i) * 8;
          ctx.fillStyle = `rgba(226, 232, 240, ${(0.22 - i * 0.012).toFixed(3)})`;
          ctx.fillRect(w * 0.5 - rw / 2, ry, rw, 2);
        }

        // Sand beach
        const sand = ctx.createLinearGradient(0, seaBot - 8, 0, h);
        sand.addColorStop(0, '#2a221d');
        sand.addColorStop(1, '#120e0b');
        ctx.fillStyle = sand;
        ctx.beginPath();
        ctx.moveTo(0, seaBot);
        ctx.quadraticCurveTo(w * 0.5, seaBot - 16 + Math.sin(time * 1.1) * 3, w, seaBot);
        ctx.lineTo(w, h);
        ctx.lineTo(0, h);
        ctx.closePath();
        ctx.fill();
      } else if (id === 'snow') {
        const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
        sky.addColorStop(0, '#0b132b');
        sky.addColorStop(0.65, '#1c2a48');
        sky.addColorStop(1, '#314568');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, w, horizonY + 10);

        // Snowy hills
        ctx.fillStyle = '#cbd5e1';
        ctx.beginPath();
        ctx.moveTo(0, horizonY + 8);
        ctx.quadraticCurveTo(w * 0.25, horizonY - 40, w * 0.55, horizonY - 10);
        ctx.quadraticCurveTo(w * 0.82, horizonY - 48, w, horizonY - 6);
        ctx.lineTo(w, h);
        ctx.lineTo(0, h);
        ctx.closePath();
        ctx.fill();

        // Snowy pine silhouettes
        const treeCount = Math.max(9, Math.floor(w / 74));
        for (let i = 0; i < treeCount; i++) {
          const tx = (i / (treeCount - 1)) * w;
          const distFromCenter = Math.abs(tx - w * 0.5) / (w * 0.5);
          if (distFromCenter < 0.24) continue;
          const th = 58 + ((i * 29) % 44);
          const tw = 24 + ((i * 17) % 12);
          ctx.fillStyle = '#1e293b';
          ctx.beginPath();
          ctx.moveTo(tx, horizonY - th);
          ctx.lineTo(tx - tw, horizonY + 10);
          ctx.lineTo(tx + tw, horizonY + 10);
          ctx.closePath();
          ctx.fill();
          ctx.fillStyle = 'rgba(241, 245, 249, 0.78)';
          ctx.beginPath();
          ctx.moveTo(tx, horizonY - th);
          ctx.lineTo(tx - tw * 0.45, horizonY - th * 0.55);
          ctx.lineTo(tx + tw * 0.45, horizonY - th * 0.55);
          ctx.closePath();
          ctx.fill();
        }

        // Snowy ground
        const ground = ctx.createLinearGradient(0, horizonY + 10, 0, h);
        ground.addColorStop(0, '#94a3b8');
        ground.addColorStop(1, '#334155');
        ctx.fillStyle = ground;
        ctx.fillRect(0, horizonY + 10, w, h - horizonY);

        // Snowflakes
        ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
        for (const f of snowRef.current) {
          const fx = ((f.x + Math.sin(time * 0.8 + f.phase) * f.drift) % 1 + 1) % 1;
          const fy = ((f.y + time * f.speed) % 1 + 1) % 1;
          ctx.beginPath();
          ctx.arc(fx * w, fy * h, f.r, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        // Sunset
        const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
        sky.addColorStop(0, '#1e1b4b');
        sky.addColorStop(0.45, '#6b2158');
        sky.addColorStop(0.8, '#c2410c');
        sky.addColorStop(1, '#f59e0b');
        ctx.fillStyle = sky;
        ctx.fillRect(0, 0, w, horizonY + 10);

        // Setting sun glow
        const sunGrad = ctx.createRadialGradient(w * 0.5, horizonY - 8, 8, w * 0.5, horizonY - 8, 160);
        sunGrad.addColorStop(0, 'rgba(254, 240, 138, 0.9)');
        sunGrad.addColorStop(0.35, 'rgba(251, 146, 60, 0.45)');
        sunGrad.addColorStop(1, 'rgba(251, 146, 60, 0)');
        ctx.fillStyle = sunGrad;
        ctx.fillRect(0, 0, w, h);

        // Layered mountains
        ctx.fillStyle = '#3b1530';
        ctx.beginPath();
        ctx.moveTo(0, horizonY);
        ctx.quadraticCurveTo(w * 0.22, horizonY - 62, w * 0.48, horizonY - 18);
        ctx.quadraticCurveTo(w * 0.78, horizonY - 72, w, horizonY - 12);
        ctx.lineTo(w, h);
        ctx.lineTo(0, h);
        ctx.closePath();
        ctx.fill();

        const ground = ctx.createLinearGradient(0, horizonY, 0, h);
        ground.addColorStop(0, '#1f1118');
        ground.addColorStop(1, '#0d070a');
        ctx.fillStyle = ground;
        ctx.fillRect(0, horizonY, w, h - horizonY);
      }

      ctx.restore();
    };

    const drawLog = (
      x: number,
      y: number,
      length: number,
      thickness: number,
      angle: number,
      charAmount: number,
    ) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);

      const r = Math.round(92 - charAmount * 62);
      const g = Math.round(52 - charAmount * 34);
      const b = Math.round(28 - charAmount * 16);
      ctx.fillStyle = `rgb(${r},${g},${b})`;
      ctx.beginPath();
      ctx.roundRect(-length / 2, -thickness / 2, length, thickness, 5);
      ctx.fill();

      // Bark highlight
      ctx.fillStyle = `rgba(255, 255, 255, ${(0.08 * (1 - charAmount)).toFixed(3)})`;
      ctx.fillRect(-length / 2 + 6, -thickness / 2 + 2, length - 12, 3);

      // Glowing ember seam when charred
      if (charAmount > 0.3) {
        const glowAlpha = Math.min(0.85, (charAmount - 0.3) * 1.1);
        ctx.fillStyle = `rgba(251, 113, 36, ${glowAlpha.toFixed(2)})`;
        ctx.fillRect(-length * 0.25, -thickness / 2 + thickness * 0.4, length * 0.5, 2.5);
      }
      ctx.restore();
    };

    const render = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const time = now / 1000;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth || 800;
      const h = canvas.clientHeight || 480;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Update heat & burst
      heatRef.current = Math.max(18, heatRef.current - dt * 0.8);
      burstRef.current = Math.max(0, burstRef.current - dt * 1.8);
      const heatNorm = Math.min(1.25, heatRef.current / 100 + burstRef.current * 0.35);

      if (soundOnRef.current && rumbleGainRef.current && audioCtxRef.current) {
        rumbleGainRef.current.gain.setTargetAtTime(
          0.08 + Math.min(1, heatNorm) * 0.11,
          audioCtxRef.current.currentTime,
          0.25,
        );
      }

      heatUiTimer += dt;
      if (heatUiTimer > 0.25) {
        heatUiTimer = 0;
        setHeatDisplay(Math.round(heatRef.current));
      }

      // Advance scene cross-fade transition
      const tr = transitionRef.current;
      if (tr.progress < 1) {
        tr.progress = Math.min(1, tr.progress + dt / 0.7);
      }
      const eased = easeInOut(tr.progress);
      if (tr.progress < 1) {
        drawSceneBackground(SCENES[tr.fromIdx].id, w, h, time, heatNorm, 1);
        drawSceneBackground(SCENES[tr.toIdx].id, w, h, time, heatNorm, eased);
      } else {
        drawSceneBackground(SCENES[tr.toIdx].id, w, h, time, heatNorm, 1);
      }

      const fireX = w / 2;
      const fireY = h * 0.73;

      // Ambient firelight glow on ground
      const glowRadius = 150 + heatNorm * 170 + Math.sin(time * 9) * 8;
      const glow = ctx.createRadialGradient(fireX, fireY - 12, 8, fireX, fireY, glowRadius);
      glow.addColorStop(0, `rgba(255, 160, 48, ${(0.42 + heatNorm * 0.2).toFixed(2)})`);
      glow.addColorStop(0.45, `rgba(234, 88, 12, ${(0.22 + heatNorm * 0.1).toFixed(2)})`);
      glow.addColorStop(1, 'rgba(234, 88, 12, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);

      // Stone fire pit ring (back stones)
      for (let i = 0; i < 9; i++) {
        const ang = Math.PI + (i / 8) * Math.PI;
        const sx = fireX + Math.cos(ang) * 68;
        const sy = fireY + Math.sin(ang) * 16 + 4;
        ctx.fillStyle = '#334155';
        ctx.beginPath();
        ctx.ellipse(sx, sy, 14, 9, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Age & draw resting logs
      const resting = restingLogsRef.current;
      for (const log of resting) {
        log.age = Math.min(1, log.age + dt * 0.012);
        drawLog(fireX + log.offsetX, fireY + log.offsetY, log.length, log.thickness, log.angle, log.age);
      }

      // Update & draw flying logs
      const flying = flyingLogsRef.current;
      for (let i = flying.length - 1; i >= 0; i--) {
        const fl = flying[i];
        fl.progress += dt / fl.duration;
        if (fl.progress >= 1) {
          flying.splice(i, 1);
          resting.push({
            angle: (Math.random() - 0.5) * 0.9,
            offsetX: (Math.random() - 0.5) * 28,
            offsetY: (Math.random() - 0.5) * 10,
            length: fl.length,
            thickness: fl.thickness,
            age: 0,
          });
          if (resting.length > 9) {
            resting.shift();
          }
          heatRef.current = Math.min(100, heatRef.current + 18);
          burstRef.current = Math.min(1, burstRef.current + 0.85);
          playLogImpact();

          // Spawn burst sparks
          for (let s = 0; s < 22; s++) {
            const ang = -Math.PI / 2 + (Math.random() - 0.5) * 1.4;
            const spd = 80 + Math.random() * 190;
            sparksRef.current.push({
              x: fireX + (Math.random() - 0.5) * 26,
              y: fireY - 8,
              vx: Math.cos(ang) * spd,
              vy: Math.sin(ang) * spd,
              life: 0,
              maxLife: 0.65 + Math.random() * 0.9,
              size: 1.5 + Math.random() * 2.5,
              hue: 25 + Math.random() * 30,
            });
          }
          continue;
        }
        const t = fl.progress;
        const x = fl.startX + (fl.endX - fl.startX) * t;
        const y =
          fl.startY +
          (fl.endY - fl.startY) * t -
          Math.sin(t * Math.PI) * fl.peakHeight;
        const rot = fl.rotStart + (fl.rotEnd - fl.rotStart) * t;
        drawLog(x, y, fl.length, fl.thickness, rot, 0.05);
      }

      // Draw multi-layer flickering flames
      const flameScale = 0.55 + heatNorm * 0.72;
      const drawFlameTongue = (offsetX: number, height: number, width: number, color: string, speed: number, phase: number) => {
        const sway = Math.sin(time * speed + phase) * (8 * flameScale);
        const hCurr = height * flameScale * (0.92 + 0.12 * Math.sin(time * (speed * 1.3) + phase));
        const wCurr = width * flameScale;
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.moveTo(fireX + offsetX - wCurr, fireY);
        ctx.quadraticCurveTo(
          fireX + offsetX - wCurr * 0.55 + sway * 0.3,
          fireY - hCurr * 0.55,
          fireX + offsetX + sway,
          fireY - hCurr,
        );
        ctx.quadraticCurveTo(
          fireX + offsetX + wCurr * 0.55 + sway * 0.3,
          fireY - hCurr * 0.55,
          fireX + offsetX + wCurr,
          fireY,
        );
        ctx.closePath();
        ctx.fill();
      };

      drawFlameTongue(-20, 88, 30, 'rgba(220, 38, 38, 0.72)', 6.5, 0.2);
      drawFlameTongue(20, 84, 28, 'rgba(220, 38, 38, 0.72)', 7.2, 2.1);
      drawFlameTongue(0, 118, 42, 'rgba(234, 88, 12, 0.85)', 5.8, 1.1);
      drawFlameTongue(-10, 92, 26, 'rgba(249, 115, 22, 0.9)', 8.4, 3.0);
      drawFlameTongue(12, 86, 24, 'rgba(251, 146, 60, 0.88)', 7.8, 4.2);
      drawFlameTongue(0, 74, 24, 'rgba(253, 224, 71, 0.92)', 9.5, 0.7);
      drawFlameTongue(0, 42, 14, 'rgba(255, 251, 235, 0.85)', 11, 2.4);

      // Stone fire pit ring (front stones)
      for (let i = 0; i < 8; i++) {
        const ang = (i / 7) * Math.PI;
        const sx = fireX + Math.cos(ang) * 66;
        const sy = fireY + Math.sin(ang) * 16 + 10;
        ctx.fillStyle = '#1e293b';
        ctx.beginPath();
        ctx.ellipse(sx, sy, 15, 10, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = `rgba(251, 146, 60, ${(0.12 + heatNorm * 0.14).toFixed(2)})`;
        ctx.beginPath();
        ctx.ellipse(sx, sy - 3, 10, 4, 0, 0, Math.PI * 2);
        ctx.fill();
      }

      // Ambient sparks
      if (Math.random() < 0.18 + heatNorm * 0.25) {
        sparksRef.current.push({
          x: fireX + (Math.random() - 0.5) * 44,
          y: fireY - 26 * flameScale,
          vx: (Math.random() - 0.5) * 28,
          vy: -(38 + Math.random() * 68) * (0.7 + heatNorm * 0.4),
          life: 0,
          maxLife: 1.1 + Math.random() * 1.4,
          size: 1.2 + Math.random() * 2,
          hue: 28 + Math.random() * 28,
        });
      }

      // Ambient smoke
      if (Math.random() < 0.08) {
        smokeRef.current.push({
          x: fireX + (Math.random() - 0.5) * 32,
          y: fireY - 75 * flameScale,
          vx: (Math.random() - 0.5) * 14,
          vy: -(16 + Math.random() * 18),
          life: 0,
          maxLife: 2.5 + Math.random() * 1.8,
          size: 10 + Math.random() * 12,
        });
      }

      // Update & draw smoke
      for (let i = smokeRef.current.length - 1; i >= 0; i--) {
        const sm = smokeRef.current[i];
        sm.life += dt;
        if (sm.life >= sm.maxLife) {
          smokeRef.current.splice(i, 1);
          continue;
        }
        sm.x += sm.vx * dt;
        sm.y += sm.vy * dt;
        const p = sm.life / sm.maxLife;
        ctx.fillStyle = `rgba(148, 163, 184, ${((1 - p) * 0.14).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sm.x, sm.y, sm.size * (1 + p * 1.5), 0, Math.PI * 2);
        ctx.fill();
      }

      // Update & draw sparks
      for (let i = sparksRef.current.length - 1; i >= 0; i--) {
        const sp = sparksRef.current[i];
        sp.life += dt;
        if (sp.life >= sp.maxLife) {
          sparksRef.current.splice(i, 1);
          continue;
        }
        sp.x += sp.vx * dt + Math.sin(time * 5 + i) * 12 * dt;
        sp.y += sp.vy * dt;
        const p = sp.life / sp.maxLife;
        ctx.fillStyle = `hsla(${sp.hue}, 100%, 68%, ${(1 - p).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.size * (1 - p * 0.4), 0, Math.PI * 2);
        ctx.fill();
      }

      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [playLogImpact]);

  return (
    <div
      ref={containerRef}
      className="relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 shadow-xl"
    >
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
        className={`block w-full cursor-pointer select-none touch-none ${
          isFullscreen ? 'h-screen' : 'h-[420px] sm:h-[520px]'
        }`}
        aria-label="불멍 캠핑 모닥불 캔버스. 화면을 터치하거나 스페이스바를 누르면 장작이 추가되고, 좌우로 슬라이드하면 배경이 전환됩니다."
      />

      {/* 배경 전환 시 잠깐 표시되는 라벨 */}
      {toastLabel && (
        <div className="pointer-events-none absolute left-1/2 top-5 -translate-x-1/2 rounded-full bg-slate-950/75 px-4 py-1.5 text-xs font-semibold text-amber-100 backdrop-blur-sm">
          {toastLabel}
        </div>
      )}

      {/* 하단 미니 컨트롤 바 */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-slate-950/85 px-4 py-2.5 text-xs text-slate-200 backdrop-blur-sm">
        <p className="text-slate-300">
          탭 / <kbd className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[11px]">Space</kbd> : 장작 넣기
          <span className="mx-2 text-slate-600">|</span>
          좌우 슬라이드 / <kbd className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[11px]">←</kbd>{' '}
          <kbd className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[11px]">→</kbd> : 배경 전환
        </p>

        <div className="flex items-center gap-3">
          <span className="hidden items-center gap-1.5 text-amber-300 sm:inline-flex">
            화력 <strong>{heatDisplay}%</strong>
          </span>
          <span className="text-slate-300">
            오늘 넣은 장작 <strong className="text-white">{logsToday}</strong>개
          </span>
          <button
            type="button"
            onClick={toggleSound}
            className={`rounded-md border px-2.5 py-1 font-semibold transition ${
              soundOn
                ? 'border-amber-500/70 bg-amber-500/20 text-amber-200'
                : 'border-white/15 bg-white/5 text-slate-200 hover:bg-white/10'
            }`}
          >
            {soundOn ? '소리 ON' : '소리 OFF'}
          </button>
          <button
            type="button"
            onClick={toggleFullscreen}
            className="rounded-md border border-white/15 bg-white/5 px-2.5 py-1 font-semibold text-slate-200 transition hover:bg-white/10"
          >
            {isFullscreen ? '창 모드' : '전체 화면'}
          </button>
        </div>
      </div>
    </div>
  );
}
