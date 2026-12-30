import { useCallback, useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';

type SceneId = 'lake' | 'river' | 'sunset' | 'night';

type SceneMeta = {
  id: SceneId;
  label: string;
};

const SCENES: SceneMeta[] = [
  { id: 'lake', label: '새벽 안개 호수' },
  { id: 'river', label: '맑은 계곡 물가' },
  { id: 'sunset', label: '노을 지는 방파제' },
  { id: 'night', label: '별빛 밤바다' },
];

type FishRarity = 'common' | 'rare' | 'legendary';

type FishSpecies = {
  id: string;
  name: string;
  rarity: FishRarity;
  minCm: number;
  maxCm: number;
  bodyColor: string;
  bellyColor: string;
  finColor: string;
  weight: number;
};

const FISH_SPECIES: FishSpecies[] = [
  { id: 'minnow', name: '은빛 피라미', rarity: 'common', minCm: 10, maxCm: 18, bodyColor: '#94a3b8', bellyColor: '#f1f5f9', finColor: '#cbd5e1', weight: 28 },
  { id: 'crucian', name: '토종 붕어', rarity: 'common', minCm: 18, maxCm: 32, bodyColor: '#a16207', bellyColor: '#fef3c7', finColor: '#ca8a04', weight: 25 },
  { id: 'trout', name: '무지개 송어', rarity: 'common', minCm: 24, maxCm: 42, bodyColor: '#0f766e', bellyColor: '#fbcfe8', finColor: '#2dd4bf', weight: 20 },
  { id: 'rockfish', name: '바다 우럭', rarity: 'common', minCm: 22, maxCm: 38, bodyColor: '#475569', bellyColor: '#cbd5e1', finColor: '#64748b', weight: 15 },
  { id: 'seabream', name: '붉은 참돔', rarity: 'rare', minCm: 32, maxCm: 55, bodyColor: '#e11d48', bellyColor: '#ffe4e6', finColor: '#fb7185', weight: 8 },
  { id: 'golden-carp', name: '황금 잉어', rarity: 'legendary', minCm: 48, maxCm: 76, bodyColor: '#eab308', bellyColor: '#fef9c3', finColor: '#fde047', weight: 3 },
  { id: 'moon-fish', name: '달빛 개복치', rarity: 'legendary', minCm: 65, maxCm: 110, bodyColor: '#6366f1', bellyColor: '#e0e7ff', finColor: '#a5b4fc', weight: 1 },
];

type SwimmingFish = {
  x: number; // normalized 0..1
  y: number; // normalized 0..1 within water area
  vx: number;
  size: number;
  phase: number;
  flip: boolean;
};

type Ripple = {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
};

type SplashDrop = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
};

type Star = { x: number; y: number; r: number; phase: number; speed: number };

type FishingState = 'idle' | 'casting' | 'waiting' | 'bite' | 'caught';

type CatchRecord = {
  species: FishSpecies;
  sizeCm: number;
};

const STORAGE_KEY_SCENE = 'neatkithub-fishing-scene';
const STORAGE_KEY_CATCHES = 'neatkithub-fishing-catches';

function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function pickRandomFish(): CatchRecord {
  const totalWeight = FISH_SPECIES.reduce((sum, f) => sum + f.weight, 0);
  let r = Math.random() * totalWeight;
  let chosen = FISH_SPECIES[0];
  for (const species of FISH_SPECIES) {
    r -= species.weight;
    if (r <= 0) {
      chosen = species;
      break;
    }
  }
  const sizeCm = Math.round(chosen.minCm + Math.random() * (chosen.maxCm - chosen.minCm));
  return { species: chosen, sizeCm };
}

function rarityLabel(rarity: FishRarity): string {
  if (rarity === 'legendary') return '전설';
  if (rarity === 'rare') return '희귀';
  return '일반';
}

export default function FishingTool() {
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
  const [fishingState, setFishingState] = useState<FishingState>('idle');
  const [catchesToday, setCatchesToday] = useState<number>(() => {
    if (typeof window === 'undefined') return 0;
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY_CATCHES);
      if (!raw) return 0;
      const parsed = JSON.parse(raw) as { date?: string; count?: number };
      return parsed.date === getTodayKey() ? Number(parsed.count) || 0 : 0;
    } catch {
      return 0;
    }
  });
  const [lastCatch, setLastCatch] = useState<CatchRecord | null>(null);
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
  const stateRef = useRef<FishingState>('idle');
  stateRef.current = fishingState;
  const castProgressRef = useRef(0);
  const waitTimerRef = useRef(0);
  const nextBiteDelayRef = useRef(3.5);
  const biteTimerRef = useRef(0);
  const caughtTimerRef = useRef(0);
  const bobberTargetRef = useRef({ xNorm: 0.46, yNorm: 0.68 });
  const caughtFishRef = useRef<CatchRecord | null>(null);

  const ripplesRef = useRef<Ripple[]>([]);
  const splashesRef = useRef<SplashDrop[]>([]);
  const fishesRef = useRef<SwimmingFish[]>(
    Array.from({ length: 8 }, (_, i) => {
      const right = i % 2 === 0;
      return {
        x: Math.random(),
        y: 0.18 + Math.random() * 0.68,
        vx: (right ? 1 : -1) * (0.015 + Math.random() * 0.025),
        size: 14 + Math.random() * 18,
        phase: Math.random() * Math.PI * 2,
        flip: !right,
      };
    }),
  );
  const starsRef = useRef<Star[]>(
    Array.from({ length: 65 }, () => ({
      x: Math.random(),
      y: Math.random() * 0.46,
      r: 0.7 + Math.random() * 1.4,
      phase: Math.random() * Math.PI * 2,
      speed: 0.7 + Math.random() * 1.6,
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
  const waterGainRef = useRef<GainNode | null>(null);
  const soundOnRef = useRef(soundOn);
  soundOnRef.current = soundOn;

  const playSplash = useCallback((intensity = 1) => {
    const ctx = audioCtxRef.current;
    if (!ctx || ctx.state !== 'running' || !soundOnRef.current) return;
    const now = ctx.currentTime;

    // Soft water plop sine
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(240 + Math.random() * 80, now);
    osc.frequency.exponentialRampToValueAtTime(95, now + 0.14);
    oscGain.gain.setValueAtTime(0.14 * intensity, now);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.19);

    // Filtered noise splash
    const dur = 0.22;
    const bufSize = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufSize, 2.2);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 950;
    filter.Q.value = 1.1;
    const nGain = ctx.createGain();
    nGain.gain.value = 0.12 * intensity;
    src.connect(filter);
    filter.connect(nGain);
    nGain.connect(ctx.destination);
    src.start(now);
  }, []);

  const playBiteChime = useCallback(() => {
    const ctx = audioCtxRef.current;
    if (!ctx || ctx.state !== 'running' || !soundOnRef.current) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(784, now);
    osc.frequency.setValueAtTime(1046.5, now + 0.08);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.36);
  }, []);

  const playCatchChime = useCallback(() => {
    const ctx = audioCtxRef.current;
    if (!ctx || ctx.state !== 'running' || !soundOnRef.current) return;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      const t = now + idx * 0.07;
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.08, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.46);
    });
  }, []);

  const startAudio = useCallback(() => {
    if (typeof window === 'undefined') return;
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;

    if (!audioCtxRef.current) {
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;

      // Gentle ambient water noise (filtered pink/brown noise)
      const bufferSize = ctx.sampleRate * 3;
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      let lastOut = 0;
      for (let i = 0; i < bufferSize; i++) {
        const white = Math.random() * 2 - 1;
        output[i] = (lastOut + 0.03 * white) / 1.03;
        lastOut = output[i];
        output[i] *= 2.8;
      }

      const waterSource = ctx.createBufferSource();
      waterSource.buffer = noiseBuffer;
      waterSource.loop = true;

      const waterFilter = ctx.createBiquadFilter();
      waterFilter.type = 'lowpass';
      waterFilter.frequency.value = 340;

      const waterGain = ctx.createGain();
      waterGain.gain.value = 0.09;

      waterSource.connect(waterFilter);
      waterFilter.connect(waterGain);
      waterGain.connect(ctx.destination);
      waterSource.start();
      waterGainRef.current = waterGain;
    }

    if (audioCtxRef.current.state === 'suspended') {
      void audioCtxRef.current.resume();
    }
    if (waterGainRef.current && audioCtxRef.current) {
      waterGainRef.current.gain.setTargetAtTime(0.09, audioCtxRef.current.currentTime, 0.2);
    }
  }, []);

  const stopAudio = useCallback(() => {
    if (waterGainRef.current && audioCtxRef.current) {
      waterGainRef.current.gain.setTargetAtTime(0, audioCtxRef.current.currentTime, 0.15);
    }
  }, []);

  const toggleSound = useCallback(() => {
    setSoundOn((prev) => {
      const next = !prev;
      if (next) {
        startAudio();
      } else {
        stopAudio();
      }
      return next;
    });
  }, [startAudio, stopAudio]);

  useEffect(() => {
    return () => {
      stopAudio();
      if (audioCtxRef.current) {
        void audioCtxRef.current.close();
      }
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, [stopAudio]);

  const showToast = useCallback((label: string) => {
    setToastLabel(label);
    if (toastTimerRef.current) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastLabel(null);
    }, 1800);
  }, []);

  const changeScene = useCallback(
    (delta: number) => {
      const curr = sceneIndexRef.current;
      const next = (curr + delta + SCENES.length) % SCENES.length;
      if (next === curr) return;
      transitionRef.current = { fromIdx: curr, toIdx: next, progress: 0 };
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

  const handleAction = useCallback(() => {
    const curr = stateRef.current;
    if (curr === 'idle') {
      bobberTargetRef.current = {
        xNorm: 0.34 + Math.random() * 0.26,
        yNorm: 0.63 + Math.random() * 0.12,
      };
      castProgressRef.current = 0;
      waitTimerRef.current = 0;
      nextBiteDelayRef.current = 2.6 + Math.random() * 4.5;
      setFishingState('casting');
      setLastCatch(null);
      return;
    }

    if (curr === 'waiting') {
      // Early reel-in returns to idle calmly
      setFishingState('idle');
      playSplash(0.5);
      showToast('낚싯대를 거두었습니다');
      return;
    }

    if (curr === 'bite') {
      const catchRecord = pickRandomFish();
      caughtFishRef.current = catchRecord;
      caughtTimerRef.current = 0;
      setLastCatch(catchRecord);
      setFishingState('caught');
      playSplash(1.2);
      playCatchChime();

      const canvas = canvasRef.current;
      if (canvas) {
        const bx = bobberTargetRef.current.xNorm * canvas.clientWidth;
        const by = bobberTargetRef.current.yNorm * canvas.clientHeight;
        ripplesRef.current.push({ x: bx, y: by, radius: 4, maxRadius: 68, alpha: 0.85 });
        for (let i = 0; i < 12; i++) {
          splashesRef.current.push({
            x: bx,
            y: by,
            vx: (Math.random() - 0.5) * 140,
            vy: -(60 + Math.random() * 110),
            life: 0,
            maxLife: 0.45 + Math.random() * 0.3,
            size: 2 + Math.random() * 2.5,
          });
        }
      }

      setCatchesToday((prev) => {
        const updated = prev + 1;
        try {
          window.localStorage.setItem(
            STORAGE_KEY_CATCHES,
            JSON.stringify({ date: getTodayKey(), count: updated }),
          );
        } catch {
          // ignore
        }
        return updated;
      });
      return;
    }

    if (curr === 'caught') {
      // Immediately cast again if user clicks while admiring catch
      bobberTargetRef.current = {
        xNorm: 0.34 + Math.random() * 0.26,
        yNorm: 0.63 + Math.random() * 0.12,
      };
      castProgressRef.current = 0;
      waitTimerRef.current = 0;
      nextBiteDelayRef.current = 2.6 + Math.random() * 4.5;
      setFishingState('casting');
      setLastCatch(null);
    }
  }, [playCatchChime, playSplash, showToast]);

  // Keyboard shortcuts: Space to cast/reel, ArrowLeft/ArrowRight to switch scenes
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return;
      }
      if (e.code === 'Space') {
        e.preventDefault();
        handleAction();
      } else if (e.code === 'ArrowLeft') {
        e.preventDefault();
        changeScene(-1);
      } else if (e.code === 'ArrowRight') {
        e.preventDefault();
        changeScene(1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [changeScene, handleAction]);

  // Fullscreen state sync
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const toggleFullscreen = useCallback(() => {
    const el = containerRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      void el.requestFullscreen?.().catch(() => {});
    } else {
      void document.exitFullscreen?.().catch(() => {});
    }
  }, []);

  // Pointer handlers (tap/click = cast or reel, horizontal swipe = change scene)
  const handlePointerDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    pointerRef.current = { active: true, startX: e.clientX, startY: e.clientY };
  };

  const handlePointerUp = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!pointerRef.current.active) return;
    pointerRef.current.active = false;
    const dx = e.clientX - pointerRef.current.startX;
    const dy = e.clientY - pointerRef.current.startY;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.2) {
      changeScene(dx < 0 ? 1 : -1);
    } else {
      handleAction();
    }
  };

  const handlePointerCancel = () => {
    pointerRef.current.active = false;
  };

  // Main Canvas Animation Loop (pauses when tab hidden or container skipped)
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTime = performance.now();
    let isSkipped = false;

    const drawSceneLayer = (sceneId: SceneId, w: number, h: number, time: number, alpha: number) => {
      if (alpha <= 0.01) return;
      ctx.save();
      ctx.globalAlpha = alpha;

      const horizonY = h * 0.52;

      // Sky gradient
      const sky = ctx.createLinearGradient(0, 0, 0, horizonY);
      if (sceneId === 'lake') {
        sky.addColorStop(0, '#0f172a');
        sky.addColorStop(0.55, '#334155');
        sky.addColorStop(1, '#94a3b8');
      } else if (sceneId === 'river') {
        sky.addColorStop(0, '#0284c7');
        sky.addColorStop(0.6, '#38bdf8');
        sky.addColorStop(1, '#bae6fd');
      } else if (sceneId === 'sunset') {
        sky.addColorStop(0, '#1e1b4b');
        sky.addColorStop(0.45, '#9d174d');
        sky.addColorStop(0.8, '#ea580c');
        sky.addColorStop(1, '#fde047');
      } else {
        // night
        sky.addColorStop(0, '#020617');
        sky.addColorStop(0.6, '#0f172a');
        sky.addColorStop(1, '#1e293b');
      }
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, horizonY + 2);

      // Stars for night & lake
      if (sceneId === 'night' || sceneId === 'lake') {
        const starAlpha = sceneId === 'night' ? 0.85 : 0.35;
        for (const s of starsRef.current) {
          const twinkle = 0.45 + 0.55 * Math.sin(time * s.speed + s.phase);
          ctx.fillStyle = `rgba(248, 250, 252, ${(twinkle * starAlpha).toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(s.x * w, s.y * h, s.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Moon or Sun
      if (sceneId === 'night') {
        const mx = w * 0.24;
        const my = h * 0.19;
        const glow = ctx.createRadialGradient(mx, my, 4, mx, my, 52);
        glow.addColorStop(0, 'rgba(254, 249, 195, 0.95)');
        glow.addColorStop(0.35, 'rgba(254, 240, 138, 0.25)');
        glow.addColorStop(1, 'rgba(254, 240, 138, 0)');
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(mx, my, 52, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = '#fef9c3';
        ctx.beginPath();
        ctx.arc(mx, my, 15, 0, Math.PI * 2);
        ctx.fill();
      } else if (sceneId === 'sunset') {
        const sx = w * 0.32;
        const sy = horizonY - 12;
        const sunGlow = ctx.createRadialGradient(sx, sy, 8, sx, sy, 90);
        sunGlow.addColorStop(0, 'rgba(254, 240, 138, 0.95)');
        sunGlow.addColorStop(0.4, 'rgba(251, 146, 60, 0.4)');
        sunGlow.addColorStop(1, 'rgba(251, 146, 60, 0)');
        ctx.fillStyle = sunGlow;
        ctx.beginPath();
        ctx.arc(sx, sy, 90, 0, Math.PI * 2);
        ctx.fill();
      }

      // Distant mountains / hills
      ctx.fillStyle =
        sceneId === 'river'
          ? '#0f766e'
          : sceneId === 'sunset'
            ? '#31102f'
            : sceneId === 'lake'
              ? '#1e293b'
              : '#090d16';
      ctx.beginPath();
      ctx.moveTo(0, horizonY);
      ctx.lineTo(w * 0.16, horizonY - 46);
      ctx.lineTo(w * 0.34, horizonY - 18);
      ctx.lineTo(w * 0.56, horizonY - 58);
      ctx.lineTo(w * 0.78, horizonY - 22);
      ctx.lineTo(w, horizonY - 38);
      ctx.lineTo(w, horizonY);
      ctx.closePath();
      ctx.fill();

      // Pine tree silhouettes on left shore for lake/river
      if (sceneId === 'lake' || sceneId === 'river') {
        ctx.fillStyle = sceneId === 'river' ? '#064e3b' : '#0f172a';
        for (let i = 0; i < 6; i++) {
          const tx = w * (0.04 + i * 0.055);
          const th = 28 + (i % 3) * 14;
          ctx.beginPath();
          ctx.moveTo(tx, horizonY);
          ctx.lineTo(tx + 12, horizonY - th);
          ctx.lineTo(tx + 24, horizonY);
          ctx.closePath();
          ctx.fill();
        }
      }

      // Water surface
      const waterGrad = ctx.createLinearGradient(0, horizonY, 0, h);
      if (sceneId === 'lake') {
        waterGrad.addColorStop(0, '#475569');
        waterGrad.addColorStop(0.5, '#1e293b');
        waterGrad.addColorStop(1, '#0f172a');
      } else if (sceneId === 'river') {
        waterGrad.addColorStop(0, '#0ea5e9');
        waterGrad.addColorStop(0.5, '#0369a1');
        waterGrad.addColorStop(1, '#0c4a6e');
      } else if (sceneId === 'sunset') {
        waterGrad.addColorStop(0, '#c2410c');
        waterGrad.addColorStop(0.45, '#7c2d12');
        waterGrad.addColorStop(1, '#1e1b4b');
      } else {
        waterGrad.addColorStop(0, '#0f172a');
        waterGrad.addColorStop(0.5, '#091224');
        waterGrad.addColorStop(1, '#020617');
      }
      ctx.fillStyle = waterGrad;
      ctx.fillRect(0, horizonY, w, h - horizonY);

      // Moon/sun shimmer reflection on water
      if (sceneId === 'night' || sceneId === 'sunset') {
        const refX = sceneId === 'night' ? w * 0.24 : w * 0.32;
        const refColor = sceneId === 'night' ? 'rgba(254, 249, 195, 0.22)' : 'rgba(253, 224, 71, 0.28)';
        ctx.fillStyle = refColor;
        for (let i = 0; i < 12; i++) {
          const ry = horizonY + 10 + i * ((h - horizonY) / 14);
          const rw = (18 + i * 3) * (0.7 + 0.3 * Math.sin(time * 2 + i));
          const rx = refX + Math.sin(time * 1.6 + i * 0.8) * 8 - rw / 2;
          ctx.fillRect(rx, ry, rw, 3);
        }
      }

      // Lake mist
      if (sceneId === 'lake') {
        const mistX = Math.sin(time * 0.25) * 28;
        const mist = ctx.createLinearGradient(0, horizonY - 20, 0, horizonY + 34);
        mist.addColorStop(0, 'rgba(226, 232, 240, 0)');
        mist.addColorStop(0.5, 'rgba(226, 232, 240, 0.16)');
        mist.addColorStop(1, 'rgba(226, 232, 240, 0)');
        ctx.fillStyle = mist;
        ctx.fillRect(mistX - 30, horizonY - 20, w + 60, 54);
      }

      // Subtle horizontal water shimmer lines
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
      ctx.lineWidth = 1;
      for (let i = 0; i < 10; i++) {
        const wy = horizonY + 18 + i * ((h - horizonY - 24) / 10);
        const wx = ((i * 137 + time * (12 + (i % 3) * 6)) % (w + 80)) - 40;
        ctx.beginPath();
        ctx.moveTo(wx, wy);
        ctx.lineTo(wx + 28 + (i % 4) * 10, wy);
        ctx.stroke();
      }

      // Wooden dock / pier silhouette on bottom right
      ctx.fillStyle = '#1e1b18';
      ctx.beginPath();
      ctx.moveTo(w * 0.72, h);
      ctx.lineTo(w * 0.82, h * 0.82);
      ctx.lineTo(w, h * 0.82);
      ctx.lineTo(w, h);
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    };

    const render = (now: number) => {
      if (isSkipped || document.hidden) {
        rafId = requestAnimationFrame(render);
        return;
      }

      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;
      const time = now / 1000;

      const dpr = window.devicePixelRatio || 1;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (w === 0 || h === 0) {
        rafId = requestAnimationFrame(render);
        return;
      }
      if (canvas.width !== Math.floor(w * dpr) || canvas.height !== Math.floor(h * dpr)) {
        canvas.width = Math.floor(w * dpr);
        canvas.height = Math.floor(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Update scene transition
      const tr = transitionRef.current;
      if (tr.progress < 1) {
        tr.progress = Math.min(1, tr.progress + dt * 1.9);
      }

      // Draw background scene(s)
      if (tr.progress < 1) {
        drawSceneLayer(SCENES[tr.fromIdx].id, w, h, time, 1);
        drawSceneLayer(SCENES[tr.toIdx].id, w, h, time, tr.progress);
      } else {
        drawSceneLayer(SCENES[tr.toIdx].id, w, h, time, 1);
      }

      const horizonY = h * 0.52;
      const waterHeight = h - horizonY;
      const rodTipBaseX = w * 0.78;
      const rodTipBaseY = h * 0.62;
      const bobberX = bobberTargetRef.current.xNorm * w;
      const bobberY = bobberTargetRef.current.yNorm * h;

      // Update & draw underwater fish silhouettes
      for (const f of fishesRef.current) {
        f.x += f.vx * dt;
        if (f.x < -0.08) {
          f.x = -0.08;
          f.vx = Math.abs(f.vx);
          f.flip = false;
        } else if (f.x > 1.08) {
          f.x = 1.08;
          f.vx = -Math.abs(f.vx);
          f.flip = true;
        }

        // If waiting or bite, gently attract one fish near bobber
        const fx = f.x * w;
        const fy = horizonY + 18 + f.y * (waterHeight - 36);
        const tailWag = Math.sin(time * 5 + f.phase) * 3;

        ctx.save();
        ctx.translate(fx, fy);
        if (f.flip) ctx.scale(-1, 1);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.32)';
        ctx.beginPath();
        ctx.ellipse(0, 0, f.size * 0.6, f.size * 0.25, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.beginPath();
        ctx.moveTo(-f.size * 0.52, 0);
        ctx.lineTo(-f.size * 0.92, -f.size * 0.22 + tailWag);
        ctx.lineTo(-f.size * 0.92, f.size * 0.22 + tailWag);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }

      // State machine updates
      const currState = stateRef.current;
      let rodTipX = rodTipBaseX;
      let rodTipY = rodTipBaseY;
      let currentBobberX = bobberX;
      let currentBobberY = bobberY;
      let showBobber = false;

      if (currState === 'idle') {
        rodTipY = rodTipBaseY + Math.sin(time * 1.4) * 2.5;
      } else if (currState === 'casting') {
        castProgressRef.current = Math.min(1, castProgressRef.current + dt * 1.65);
        const t = castProgressRef.current;
        rodTipX = rodTipBaseX - Math.sin(t * Math.PI) * 26;
        rodTipY = rodTipBaseY + Math.sin(t * Math.PI) * 18;
        currentBobberX = rodTipX + (bobberX - rodTipX) * t;
        currentBobberY = rodTipY + (bobberY - rodTipY) * t - Math.sin(t * Math.PI) * 95;
        showBobber = true;

        if (t >= 1) {
          setFishingState('waiting');
          playSplash(0.8);
          ripplesRef.current.push({ x: bobberX, y: bobberY, radius: 3, maxRadius: 52, alpha: 0.8 });
          for (let i = 0; i < 6; i++) {
            splashesRef.current.push({
              x: bobberX,
              y: bobberY,
              vx: (Math.random() - 0.5) * 70,
              vy: -(35 + Math.random() * 55),
              life: 0,
              maxLife: 0.35 + Math.random() * 0.2,
              size: 1.5 + Math.random() * 1.8,
            });
          }
        }
      } else if (currState === 'waiting') {
        waitTimerRef.current += dt;
        const bobFloat = Math.sin(time * 2.6) * 2.5;
        // Pre-bite subtle nibble in the last 1.1 seconds
        const nearBite = nextBiteDelayRef.current - waitTimerRef.current < 1.1;
        const nibble = nearBite ? Math.sin(time * 18) * 2.5 : 0;
        currentBobberY = bobberY + bobFloat + nibble;
        showBobber = true;

        if (nearBite && Math.random() < 0.08) {
          ripplesRef.current.push({ x: bobberX, y: bobberY, radius: 3, maxRadius: 26, alpha: 0.5 });
        }

        if (waitTimerRef.current >= nextBiteDelayRef.current) {
          biteTimerRef.current = 0;
          setFishingState('bite');
          playBiteChime();
          playSplash(0.7);
          ripplesRef.current.push({ x: bobberX, y: bobberY, radius: 4, maxRadius: 62, alpha: 0.9 });
        }
      } else if (currState === 'bite') {
        biteTimerRef.current += dt;
        rodTipY = rodTipBaseY + 12 + Math.sin(time * 22) * 4;
        currentBobberY = bobberY + 8 + Math.sin(time * 24) * 3;
        showBobber = true;

        if (Math.random() < 0.14) {
          ripplesRef.current.push({ x: bobberX, y: bobberY, radius: 4, maxRadius: 42, alpha: 0.7 });
        }

        // Generous 3.4s window so it's relaxing, not stressful
        if (biteTimerRef.current >= 3.4) {
          setFishingState('waiting');
          waitTimerRef.current = 0;
          nextBiteDelayRef.current = 2.8 + Math.random() * 4.2;
          showToast('물고기가 미끼만 먹고 떠났습니다');
        }
      } else if (currState === 'caught') {
        caughtTimerRef.current += dt;
        rodTipX = rodTipBaseX - 18;
        rodTipY = rodTipBaseY - 14;
        if (caughtTimerRef.current >= 3.2) {
          setFishingState('idle');
          setLastCatch(null);
        }
      }

      // Update & draw water ripples
      for (let i = ripplesRef.current.length - 1; i >= 0; i--) {
        const rp = ripplesRef.current[i];
        rp.radius += dt * 36;
        rp.alpha -= dt * 0.55;
        if (rp.alpha <= 0 || rp.radius >= rp.maxRadius) {
          ripplesRef.current.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = `rgba(226, 232, 240, ${rp.alpha.toFixed(2)})`;
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.ellipse(rp.x, rp.y, rp.radius, rp.radius * 0.38, 0, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Draw fishing line & bobber
      if (showBobber) {
        ctx.strokeStyle = 'rgba(226, 232, 240, 0.55)';
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(rodTipX, rodTipY);
        const midX = (rodTipX + currentBobberX) / 2;
        const midY = Math.max(rodTipY, currentBobberY) + (currState === 'bite' ? 2 : 16);
        ctx.quadraticCurveTo(midX, midY, currentBobberX, currentBobberY - 6);
        ctx.stroke();

        // Bobber
        ctx.fillStyle = currState === 'bite' ? '#ef4444' : '#f97316';
        ctx.beginPath();
        ctx.arc(currentBobberX, currentBobberY - 3, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath();
        ctx.arc(currentBobberX, currentBobberY + 1, 4.5, 0, Math.PI);
        ctx.fill();

        // Bite indicator ring
        if (currState === 'bite') {
          const pulse = (Math.sin(time * 12) + 1) * 0.5;
          ctx.strokeStyle = `rgba(250, 204, 21, ${(0.5 + pulse * 0.5).toFixed(2)})`;
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.arc(currentBobberX, currentBobberY - 12, 12 + pulse * 6, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      // Draw fishing rod from bottom right
      const rodBaseX = w * 0.96;
      const rodBaseY = h * 0.98;
      ctx.strokeStyle = '#334155';
      ctx.lineWidth = 5;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(rodBaseX, rodBaseY);
      ctx.quadraticCurveTo(w * 0.87, h * 0.74, rodTipX, rodTipY);
      ctx.stroke();

      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(w * 0.85, h * 0.73);
      ctx.quadraticCurveTo(w * 0.82, h * 0.67, rodTipX, rodTipY);
      ctx.stroke();

      // Update & draw splash drops
      for (let i = splashesRef.current.length - 1; i >= 0; i--) {
        const sp = splashesRef.current[i];
        sp.life += dt;
        if (sp.life >= sp.maxLife) {
          splashesRef.current.splice(i, 1);
          continue;
        }
        sp.x += sp.vx * dt;
        sp.y += sp.vy * dt;
        sp.vy += 280 * dt;
        const p = sp.life / sp.maxLife;
        ctx.fillStyle = `rgba(224, 242, 254, ${(1 - p).toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw caught fish jumping preview
      if (currState === 'caught' && caughtFishRef.current) {
        const fish = caughtFishRef.current.species;
        const p = Math.min(1, caughtTimerRef.current / 0.55);
        const jumpY = bobberY - Math.sin(p * Math.PI * 0.5) * (bobberY - h * 0.36);
        const jumpX = bobberX + (w * 0.5 - bobberX) * p;
        const scale = 1 + p * 0.7;

        ctx.save();
        ctx.translate(jumpX, jumpY);
        ctx.scale(scale, scale);

        ctx.fillStyle = fish.bodyColor;
        ctx.beginPath();
        ctx.ellipse(0, 0, 26, 12, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = fish.bellyColor;
        ctx.beginPath();
        ctx.ellipse(2, 4, 18, 6, 0, 0, Math.PI);
        ctx.fill();

        ctx.fillStyle = fish.finColor;
        ctx.beginPath();
        ctx.moveTo(-22, 0);
        ctx.lineTo(-34, -10);
        ctx.lineTo(-34, 10);
        ctx.closePath();
        ctx.fill();

        ctx.fillStyle = '#0f172a';
        ctx.beginPath();
        ctx.arc(15, -3, 2.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.restore();
      }

      rafId = requestAnimationFrame(render);
    };

    // Pause canvas animation when off-screen (content-visibility or IntersectionObserver)
    const onContentVisibilityChange = (event: Event) => {
      const ev = event as Event & { skipped?: boolean };
      if (typeof ev.skipped === 'boolean') {
        isSkipped = ev.skipped;
      }
    };
    container.addEventListener('contentvisibilityautostatechange', onContentVisibilityChange);

    let observer: IntersectionObserver | null = null;
    if (!('contentVisibility' in document.documentElement.style) && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            isSkipped = !entry.isIntersecting;
          }
        },
        { rootMargin: '120px' },
      );
      observer.observe(container);
    }

    rafId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(rafId);
      container.removeEventListener('contentvisibilityautostatechange', onContentVisibilityChange);
      observer?.disconnect();
    };
  }, [playBiteChime, playSplash, showToast]);

  return (
    <div
      ref={containerRef}
      style={{ contentVisibility: 'auto', containIntrinsicSize: 'auto none auto 520px' }}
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
        aria-label="물멍 낚시 캔버스. 화면을 터치하거나 스페이스바를 눌러 낚싯대를 던지고 입질이 오면 당기세요. 좌우로 슬라이드하면 배경이 전환됩니다."
      />

      {/* 상태 안내 배지 */}
      <div className="pointer-events-none absolute left-4 top-4 flex items-center gap-2">
        <span className="rounded-full bg-slate-950/70 px-3 py-1 text-xs font-semibold text-sky-100 backdrop-blur-sm">
          {SCENES[sceneIndex].label}
        </span>
        {fishingState === 'idle' && (
          <span className="rounded-full bg-slate-950/60 px-3 py-1 text-xs text-slate-200 backdrop-blur-sm">
            화면을 탭하거나 Space를 눌러 낚싯대를 던지세요
          </span>
        )}
        {fishingState === 'waiting' && (
          <span className="rounded-full bg-slate-950/60 px-3 py-1 text-xs text-sky-200 backdrop-blur-sm">
            입질을 기다리는 중...
          </span>
        )}
      </div>

      {/* 낚시 성공 배너 */}
      {fishingState === 'caught' && lastCatch && (
        <div className="pointer-events-none absolute left-1/2 top-14 -translate-x-1/2 rounded-xl border border-sky-300/40 bg-slate-950/85 px-5 py-2.5 text-center shadow-xl backdrop-blur-sm">
          <span
            className={`inline-block rounded px-2 py-0.5 text-[10px] font-bold ${
              lastCatch.species.rarity === 'legendary'
                ? 'bg-amber-400 text-slate-950'
                : lastCatch.species.rarity === 'rare'
                  ? 'bg-rose-500 text-white'
                  : 'bg-sky-600 text-white'
            }`}
          >
            {rarityLabel(lastCatch.species.rarity)}
          </span>
          <p className="mt-1 text-sm font-extrabold text-white">
            {lastCatch.species.name} ({lastCatch.sizeCm}cm) 낚음!
          </p>
        </div>
      )}

      {/* 배경 전환 / 안내 토스트 */}
      {toastLabel && (
        <div className="pointer-events-none absolute left-1/2 top-5 -translate-x-1/2 rounded-full bg-slate-950/80 px-4 py-1.5 text-xs font-semibold text-sky-100 backdrop-blur-sm">
          {toastLabel}
        </div>
      )}

      {/* 하단 미니 컨트롤 바 */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/10 bg-slate-950/85 px-4 py-2.5 text-xs text-slate-200 backdrop-blur-sm">
        <p className="text-slate-300">
          탭 / <kbd className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[11px]">Space</kbd> : 던지기 · 당기기
          <span className="mx-2 text-slate-600">|</span>
          좌우 슬라이드 / <kbd className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[11px]">←</kbd>{' '}
          <kbd className="rounded bg-white/10 px-1.5 py-0.5 font-mono text-[11px]">→</kbd> : 배경 전환
        </p>

        <div className="flex items-center gap-3">
          <span className="text-slate-300">
            오늘 잡은 물고기 <strong className="text-white">{catchesToday}</strong>마리
          </span>
          <button
            type="button"
            onClick={toggleSound}
            className={`rounded-md border px-2.5 py-1 font-semibold transition ${
              soundOn
                ? 'border-sky-500/70 bg-sky-500/20 text-sky-200'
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
