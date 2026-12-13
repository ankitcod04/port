import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDownRight, Shuffle } from 'lucide-react';
import {
  HeroStageMode,
  computeParticleTargets,
  forecastWaveY,
  sampleTimelineProbe,
} from '../utils/storySimulations';

const PARTICLE_COUNT = 210;

interface LiveParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  group: 0 | 1 | 2;
  radius: number;
}

interface PulseRing {
  x: number;
  y: number;
  progress: number;
}

const STAGE_META: Record<
  HeroStageMode,
  {
    step: string;
    label: string;
    clarityPct: number;
    shortVisualTag: string;
    titleTop: string;
    titleAccent: string;
  }
> = {
  chaos: {
    step: '01',
    label: 'Raw Data',
    clarityPct: 12,
    shortVisualTag: 'Just scattered noise',
    titleTop: 'Without a lens, data is',
    titleAccent: 'just static.',
  },
  clusters: {
    step: '02',
    label: 'Find Patterns',
    clarityPct: 78,
    shortVisualTag: '3 hidden groups revealed',
    titleTop: 'Patterns turn crowds into',
    titleAccent: 'clear stories.',
  },
  forecast: {
    step: '03',
    label: 'Predict Tomorrow',
    clarityPct: 96,
    shortVisualTag: 'Hover timeline to scan ahead',
    titleTop: 'See what comes next',
    titleAccent: 'before it hits.',
  },
};

const GROUP_COLORS = ['#60A5FA', '#FBBF24', '#34D399'];

export const ChaosToPatternStage: React.FC = () => {
  const [mode, setMode] = useState<HeroStageMode>('clusters');
  const [shuffleSalt, setShuffleSalt] = useState<number>(0);
  const [headlineOffset, setHeadlineOffset] = useState({ x: 0, y: 0 });
  const [probeReadout, setProbeReadout] = useState<{
    horizonLabel: string;
    changePct: number;
    confidencePct: number;
    isFuture: boolean;
  } | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);

  const targets = useMemo(
    () => computeParticleTargets(mode, PARTICLE_COUNT, shuffleSalt),
    [mode, shuffleSalt]
  );

  const initialChaos = useMemo(() => computeParticleTargets('chaos', PARTICLE_COUNT, 0), []);
  const particlesRef = useRef<LiveParticle[]>(
    initialChaos.map((t) => ({
      x: t.x,
      y: t.y,
      vx: 0,
      vy: 0,
      group: t.group,
      radius: t.radius,
    }))
  );
  const targetsRef = useRef(targets);
  const modeRef = useRef<HeroStageMode>(mode);
  const pointerRef = useRef<{ x: number; y: number } | null>(null);
  const pulsesRef = useRef<PulseRing[]>([]);
  const rafRef = useRef<number | null>(null);
  const sizeRef = useRef({ width: 1280, height: 640 });

  const drawFrame = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { width: w, height: h } = sizeRef.current;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, w, h);

    // Full-bleed Obsidian architectural canvas
    ctx.fillStyle = '#0E1014';
    ctx.fillRect(0, 0, w, h);

    // Subtle cursor-following radial studio light (crisp, restrained, zero neon)
    const ptr = pointerRef.current;
    if (ptr) {
      const grad = ctx.createRadialGradient(ptr.x, ptr.y, 8, ptr.x, ptr.y, 260);
      grad.addColorStop(0, 'rgba(59, 130, 246, 0.14)');
      grad.addColorStop(1, 'rgba(14, 16, 20, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }

    // Precision dot-grid field
    ctx.fillStyle = 'rgba(255, 255, 255, 0.055)';
    for (let gx = 32; gx < w; gx += 44) {
      for (let gy = 32; gy < h; gy += 44) {
        ctx.fillRect(gx, gy, 1.2, 1.2);
      }
    }

    const currMode = modeRef.current;
    const pts = particlesRef.current;

    // On desktop, particles live across the full canvas with subtle right-bias in cluster mode
    // so the monumental headline on the left always stays 100% legible.
    const isWide = w >= 960;
    const mapX = (nx: number) => (isWide ? w * (0.34 + nx * 0.62) : w * nx);
    const mapY = (ny: number) => (isWide ? h * (0.08 + ny * 0.82) : h * (0.34 + ny * 0.56));

    // Mode 2: Hidden Clusters visual contours & crisp percentage callouts
    if (currMode === 'clusters') {
      const rings = [
        { nx: 0.24, ny: 0.36, label: 'Morning Rush · 42%', color: '#93C5FD', ring: 'rgba(96, 165, 250, 0.24)' },
        { nx: 0.52, ny: 0.65, label: 'Weekend Crowd · 31%', color: '#FCD34D', ring: 'rgba(251, 191, 36, 0.24)' },
        { nx: 0.78, ny: 0.38, label: 'Weather Shift · 27%', color: '#6EE7B7', ring: 'rgba(52, 211, 153, 0.24)' },
      ];

      for (const r of rings) {
        const cx = mapX(r.nx);
        const cy = mapY(r.ny);
        ctx.strokeStyle = r.ring;
        ctx.lineWidth = 1;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.ellipse(cx, cy, (isWide ? w * 0.095 : w * 0.145), h * 0.135, 0, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.fillStyle = r.color;
        ctx.font = '500 11px "Plus Jakarta Sans", sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(r.label, cx, cy - h * 0.155);
      }

      // Gossamer intra-cluster filaments
      ctx.lineWidth = 0.75;
      for (let i = 0; i < pts.length; i += 2) {
        const a = pts[i];
        const b = pts[(i + 3) % pts.length];
        if (a.group === b.group) {
          const ax = mapX(a.x);
          const ay = mapY(a.y);
          const bx = mapX(b.x);
          const by = mapY(b.y);
          if ((ax - bx) * (ax - bx) + (ay - by) * (ay - by) < 3800) {
            ctx.strokeStyle =
              a.group === 0
                ? 'rgba(96, 165, 250, 0.17)'
                : a.group === 1
                  ? 'rgba(251, 191, 36, 0.17)'
                  : 'rgba(52, 211, 153, 0.17)';
            ctx.beginPath();
            ctx.moveTo(ax, ay);
            ctx.lineTo(bx, by);
            ctx.stroke();
          }
        }
      }
    }

    // Mode 3: Predict Tomorrow interactive timeline wave + live vertical cursor scanner
    if (currMode === 'forecast') {
      const nowX = mapX(0.64);
      const rightEdge = mapX(0.96);

      ctx.fillStyle = 'rgba(59, 130, 246, 0.08)';
      ctx.fillRect(nowX, h * 0.08, rightEdge - nowX, h * 0.78);

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.25)';
      ctx.setLineDash([4, 4]);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(nowX, h * 0.08);
      ctx.lineTo(nowX, h * 0.86);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.font = '500 11px "IBM Plex Mono", monospace';
      const labelY = isWide ? h * 0.13 : h * 0.46;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
      ctx.textAlign = 'right';
      ctx.fillText('PAST', nowX - 12, labelY);
      ctx.fillStyle = '#93C5FD';
      ctx.textAlign = 'left';
      ctx.fillText('TOMORROW →', nowX + 12, labelY);

      // Confidence envelope
      const steps = 56;
      ctx.beginPath();
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const x = mapX(0.08 + t * 0.84);
        const yC = mapY(forecastWaveY(t));
        const band = (0.03 + t * 0.085) * h * 0.82;
        if (s === 0) ctx.moveTo(x, yC - band);
        else ctx.lineTo(x, yC - band);
      }
      for (let s = steps; s >= 0; s--) {
        const t = s / steps;
        const x = mapX(0.08 + t * 0.84);
        const yC = mapY(forecastWaveY(t));
        const band = (0.03 + t * 0.085) * h * 0.82;
        ctx.lineTo(x, yC + band);
      }
      ctx.closePath();
      ctx.fillStyle = 'rgba(59, 130, 246, 0.16)';
      ctx.fill();

      // Main trend spine
      ctx.beginPath();
      for (let s = 0; s <= steps; s++) {
        const t = s / steps;
        const x = mapX(0.08 + t * 0.84);
        const yC = mapY(forecastWaveY(t));
        if (s === 0) ctx.moveTo(x, yC);
        else ctx.lineTo(x, yC);
      }
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Live vertical cursor scanner on timeline
      const probeX = ptr ? Math.max(mapX(0.08), Math.min(mapX(0.92), ptr.x)) : mapX(0.82);
      const normInPlot = Math.max(0, Math.min(1, (probeX - mapX(0.08)) / (mapX(0.92) - mapX(0.08))));
      const probeY = mapY(forecastWaveY(normInPlot));

      ctx.strokeStyle = '#60A5FA';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(probeX, h * 0.16);
      ctx.lineTo(probeX, h * 0.84);
      ctx.stroke();

      ctx.fillStyle = '#FFFFFF';
      ctx.strokeStyle = '#2563EB';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(probeX, probeY, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    }

    // Cursor magnetic filaments to nearby dots
    if (ptr) {
      for (const p of pts) {
        const px = mapX(p.x);
        const py = mapY(p.y);
        const dx = px - ptr.x;
        const dy = py - ptr.y;
        const dSq = dx * dx + dy * dy;
        if (dSq < 13500) {
          const alpha = (1 - Math.sqrt(dSq) / 116) * 0.4;
          ctx.strokeStyle = `rgba(147, 197, 253, ${alpha.toFixed(3)})`;
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(ptr.x, ptr.y);
          ctx.lineTo(px, py);
          ctx.stroke();
        }
      }
    }

    // Click ripple pulses
    for (const r of pulsesRef.current) {
      ctx.strokeStyle = `rgba(147, 197, 253, ${(1 - r.progress) * 0.5})`;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(r.x, r.y, 12 + r.progress * 96, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Render all 210 particles
    for (const p of pts) {
      const px = mapX(p.x);
      const py = mapY(p.y);
      ctx.fillStyle = currMode === 'chaos' ? 'rgba(241, 245, 249, 0.7)' : GROUP_COLORS[p.group];
      ctx.beginPath();
      ctx.arc(px, py, p.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  };

  const kickLoop = () => {
    if (rafRef.current !== null) return;

    const tick = () => {
      const pts = particlesRef.current;
      const targ = targetsRef.current;
      const ptr = pointerRef.current;
      const { width: w, height: h } = sizeRef.current;
      const isWide = w >= 960;

      let energy = 0;

      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        const t = targ[i];

        let ax = (t.x - p.x) * 0.13;
        let ay = (t.y - p.y) * 0.13;

        if (ptr) {
          const px = isWide ? w * (0.34 + p.x * 0.62) : w * p.x;
          const py = isWide ? h * (0.08 + p.y * 0.82) : h * (0.34 + p.y * 0.56);
          const dx = px - ptr.x;
          const dy = py - ptr.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 1 && dist < 110) {
            const push = ((110 - dist) / 110) * 0.0042;
            ax += (dx / dist) * push;
            ay += (dy / dist) * push;
          }
        }

        p.vx = (p.vx + ax) * 0.74;
        p.vy = (p.vy + ay) * 0.74;
        p.x += p.vx;
        p.y += p.vy;

        energy += Math.abs(p.vx) + Math.abs(p.vy) + Math.abs(t.x - p.x) + Math.abs(t.y - p.y);
      }

      if (pulsesRef.current.length > 0) {
        pulsesRef.current = pulsesRef.current
          .map((r) => ({ ...r, progress: r.progress + 0.04 }))
          .filter((r) => r.progress < 1);
      }

      drawFrame();

      if (energy > 0.09 || pulsesRef.current.length > 0 || ptr !== null) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        for (let i = 0; i < pts.length; i++) {
          pts[i].x = targ[i].x;
          pts[i].y = targ[i].y;
          pts[i].vx = 0;
          pts[i].vy = 0;
        }
        drawFrame();
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(tick);
  };

  useEffect(() => {
    targetsRef.current = targets;
    modeRef.current = mode;
    if (mode !== 'forecast') setProbeReadout(null);
    kickLoop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targets, mode]);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;
    const sync = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        sizeRef.current = { width: Math.floor(rect.width), height: Math.floor(rect.height) };
        drawFrame();
      }
    };
    sync();
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => {
      ro.disconnect();
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handlePointerMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const rx = e.clientX - rect.left;
    const ry = e.clientY - rect.top;
    pointerRef.current = { x: rx, y: ry };

    // Subtle kinetic parallax on hero display type
    const nx = rx / rect.width - 0.5;
    const ny = ry / rect.height - 0.5;
    setHeadlineOffset({ x: nx * 12, y: ny * 8 });

    if (modeRef.current === 'forecast') {
      const isWide = rect.width >= 960;
      const plotStart = isWide ? rect.width * 0.34 : 0;
      const plotSpan = isWide ? rect.width * 0.62 : rect.width;
      const xNorm = Math.max(0.08, Math.min(0.92, (rx - plotStart) / plotSpan));
      setProbeReadout(sampleTimelineProbe(xNorm));
    }

    kickLoop();
  };

  const handlePointerLeave = () => {
    pointerRef.current = null;
    setHeadlineOffset({ x: 0, y: 0 });
    setProbeReadout(null);
    kickLoop();
  };

  const handleStageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    // Only trigger particle ripple when clicking canvas background, not buttons/links
    if ((e.target as HTMLElement).closest('button, a')) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const cx = e.clientX - rect.left;
    const cy = e.clientY - rect.top;
    pulsesRef.current.push({ x: cx, y: cy, progress: 0 });

    const isWide = rect.width >= 960;
    for (const p of particlesRef.current) {
      const px = isWide ? rect.width * (0.34 + p.x * 0.62) : rect.width * p.x;
      const py = isWide ? rect.height * (0.08 + p.y * 0.82) : rect.height * (0.34 + p.y * 0.56);
      const dx = px - cx;
      const dy = py - cy;
      const dist = Math.hypot(dx, dy);
      if (dist > 1 && dist < 150) {
        const kick = ((150 - dist) / 150) * 0.035;
        p.vx += (dx / dist) * kick;
        p.vy += (dy / dist) * kick;
      }
    }
    kickLoop();
  };

  const handleScatter = () => {
    setMode('chaos');
    setShuffleSalt((s) => s + 1);
  };

  const meta = STAGE_META[mode];
  const liveProbe = probeReadout ?? sampleTimelineProbe(0.82);

  return (
    <section
      ref={stageRef}
      onMouseMove={handlePointerMove}
      onMouseLeave={handlePointerLeave}
      onClick={handleStageClick}
      className="relative min-h-[640px] w-full overflow-hidden bg-[#0E1014] text-white lg:min-h-[700px]"
    >
      {/* Full-bleed edge-to-edge living particle cover */}
      <canvas
        ref={canvasRef}
        className="pointer-events-none absolute inset-0 h-full w-full"
        aria-label="Full-bleed interactive particle cover morphing between raw data, hidden patterns, and tomorrow's forecast"
      />

      {/* Measured left editorial scrim ensuring 100% WCAG AAA legibility over particles */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#0E1014]/92 via-[#0E1014]/65 to-transparent lg:w-[58%]"
        aria-hidden="true"
      />

      {/* Unboxed Foreground Editorial Cover Content */}
      <div className="relative z-10 mx-auto flex min-h-[640px] max-w-[1240px] flex-col justify-between px-6 pt-12 pb-10 lg:min-h-[700px] lg:px-8 lg:pt-16 lg:pb-12">
        {/* Top Cover Editorial Headline (subtly reacts to cursor) */}
        <div className="max-w-xl">
          <div className="flex items-center gap-3 text-xs text-white/60">
            <span>Ayush Gurjar</span>
            <span aria-hidden="true">·</span>
            <span>AI &amp; Data Science</span>
            <span aria-hidden="true">·</span>
            <span>Indore, India</span>
          </div>

          <h1
            style={{
              textWrap: 'balance',
              transform: `translate3d(${headlineOffset.x.toFixed(1)}px, ${headlineOffset.y.toFixed(1)}px, 0)`,
            }}
            className="mt-6 font-display text-[clamp(2.7rem,5vw,4.35rem)] font-normal leading-[1.03] tracking-tight text-white transition-transform duration-200 ease-out"
          >
            <span key={mode} className="animate-monograph-enter inline-block">
              {meta.titleTop}{' '}
              <span className="italic text-[#60A5FA]">{meta.titleAccent}</span>
            </span>
          </h1>

          <p className="mt-5 max-w-md text-[15px] leading-relaxed text-white/70">
            Move your cursor through the dots or switch stages below—watch raw noise turn into clear human foresight.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-6">
            <a
              href="#how-data-works"
              className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-medium text-[#0E1014] whitespace-nowrap shrink-0 transition-colors hover:bg-[#60A5FA] hover:text-[#0E1014] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#60A5FA]"
            >
              <span>Try It Yourself</span>
              <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
            </a>

            <a
              href="#stories"
              className="text-sm font-medium text-white/85 underline decoration-white/30 underline-offset-4 whitespace-nowrap shrink-0 transition-colors hover:text-white hover:decoration-[#60A5FA] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#60A5FA]"
            >
              5 Real-World Builds
            </a>
          </div>
        </div>

        {/* Bottom Unboxed Interactive Stage Dock + Live Visual Clarity Meter */}
        <div className="mt-12 flex flex-col gap-6 border-t border-white/15 pt-6 lg:flex-row lg:items-end lg:justify-between">
          {/* 3-Stage Mode Switcher */}
          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Interactive data transformation stages">
            {(['chaos', 'clusters', 'forecast'] as HeroStageMode[]).map((key) => {
              const active = mode === key;
              const item = STAGE_META[key];
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setMode(key)}
                  aria-pressed={active}
                  className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#60A5FA] ${
                    active
                      ? 'border-white bg-white text-[#0E1014]'
                      : 'border-white/20 bg-white/5 text-white/80 hover:border-white/45 hover:text-white'
                  }`}
                >
                  <span className={`font-mono text-[11px] ${active ? 'text-[#1D4ED8]' : 'text-white/50'}`}>
                    {item.step}
                  </span>
                  <span>{item.label}</span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={handleScatter}
              className="inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-medium text-white/65 whitespace-nowrap shrink-0 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#60A5FA]"
            >
              <Shuffle className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Scatter</span>
            </button>
          </div>

          {/* Live Visual Meter (no paragraphs — pure instant visual feedback!) */}
          <div className="flex flex-wrap items-center gap-6 text-xs">
            <div className="min-w-[215px]">
              <div className="flex items-center justify-between gap-4 text-white/60">
                <span data-testid="hero-stage-label" className="whitespace-nowrap">
                  {meta.label}
                </span>
                <span className="font-mono whitespace-nowrap tabular-nums text-white" data-testid="hero-clarity-pct">
                  {meta.clarityPct}% clarity
                </span>
              </div>
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                <div
                  style={{ width: `${meta.clarityPct}%` }}
                  className="h-full rounded-full bg-[#60A5FA] transition-all duration-300 ease-out"
                />
              </div>
            </div>

            {mode === 'forecast' ? (
              <div className="font-mono text-xs tabular-nums text-[#93C5FD]" data-testid="hero-probe-readout">
                {liveProbe.horizonLabel} · {liveProbe.changePct >= 0 ? `+${liveProbe.changePct}%` : `${liveProbe.changePct}%`} demand · {liveProbe.confidencePct}% sure
              </div>
            ) : (
              <div className="text-xs text-white/60">{meta.shortVisualTag}</div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
