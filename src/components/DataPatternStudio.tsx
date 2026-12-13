import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Check, Radar } from 'lucide-react';
import {
  LivingPatternMode,
  computePatternStudioNodes,
  generateAnomalyRound,
} from '../utils/dataGames';
import { useScrollReveal } from '../hooks/useScrollReveal';

const PATTERN_MODES: { id: LivingPatternMode; step: string; label: string; caption: string }[] = [
  { id: 'wave', step: 'A', label: 'Harmonic Cycles', caption: 'Seasons, tides, and daily rushes.' },
  { id: 'orbit', step: 'B', label: 'Layered Cohorts', caption: 'Core loyalists vs. outer explorers.' },
  { id: 'network', step: 'C', label: 'Cluster Hubs', caption: 'Communities linked by shared habits.' },
  { id: 'spiral', step: 'D', label: 'Organic Growth', caption: 'Compounding reach across markets.' },
];

const GROUP_COLORS = ['#60A5FA', '#FBBF24', '#34D399'];

interface LiveNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
  group: 0 | 1 | 2;
  radius: number;
}

export const DataPatternStudio: React.FC = () => {
  const { ref, visible } = useScrollReveal<HTMLElement>();

  // Part A: Spot the Impostor Sensor Anomaly Game
  const [level, setLevel] = useState(1);
  const [seedOffset, setSeedOffset] = useState(0);
  const [pickedIndex, setPickedIndex] = useState<number | null>(null);
  const [caughtCount, setCaughtCount] = useState(0);

  const anomalyRound = useMemo(
    () => generateAnomalyRound(level, seedOffset),
    [level, seedOffset]
  );

  const foundAnomaly = pickedIndex === anomalyRound.anomalyIndex;

  const handleTileClick = (index: number) => {
    if (foundAnomaly) return;
    setPickedIndex(index);
    if (index === anomalyRound.anomalyIndex) {
      setCaughtCount((c) => c + 1);
    }
  };

  const handleNextAnomaly = () => {
    setPickedIndex(null);
    setLevel((lv) => (lv >= 3 ? 1 : lv + 1));
    setSeedOffset((s) => s + 1);
  };

  // Part B: Living Pattern Morphing Canvas (settles to 0% idle CPU when still)
  const [patternMode, setPatternMode] = useState<LivingPatternMode>('wave');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const canvasWrapRef = useRef<HTMLDivElement | null>(null);

  const targetNodes = useMemo(() => computePatternStudioNodes(patternMode, 150), [patternMode]);
  const initialNodes = useMemo(() => computePatternStudioNodes('wave', 150), []);

  const nodesRef = useRef<LiveNode[]>(
    initialNodes.map((n) => ({ ...n, vx: 0, vy: 0 }))
  );
  const targetsRef = useRef(targetNodes);
  const modeRef = useRef<LivingPatternMode>(patternMode);
  const pointerRef = useRef<{ x: number; y: number } | null>(null);
  const sizeRef = useRef({ width: 1120, height: 300 });
  const rafRef = useRef<number | null>(null);

  const drawCanvas = () => {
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

    ctx.fillStyle = '#0B0D12';
    ctx.fillRect(0, 0, w, h);

    const ptr = pointerRef.current;
    if (ptr) {
      const grad = ctx.createRadialGradient(ptr.x, ptr.y, 6, ptr.x, ptr.y, 200);
      grad.addColorStop(0, 'rgba(96, 165, 250, 0.16)');
      grad.addColorStop(1, 'rgba(11, 13, 18, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }

    // Subtle precision grid dots
    ctx.fillStyle = 'rgba(255,255,255,0.05)';
    for (let gx = 28; gx < w; gx += 40) {
      for (let gy = 28; gy < h; gy += 40) {
        ctx.fillRect(gx, gy, 1.2, 1.2);
      }
    }

    const pts = nodesRef.current;
    const currMode = modeRef.current;

    // Connect neighbor filaments depending on geometric pattern
    ctx.lineWidth = 0.8;
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i];
      const b = pts[(i + (currMode === 'wave' ? 3 : 1)) % pts.length];
      if (a.group === b.group || currMode === 'spiral') {
        const ax = a.x * w;
        const ay = a.y * h;
        const bx = b.x * w;
        const by = b.y * h;
        const distSq = (ax - bx) * (ax - bx) + (ay - by) * (ay - by);
        if (distSq < 5600) {
          ctx.strokeStyle = 'rgba(147, 197, 253, 0.18)';
          ctx.beginPath();
          ctx.moveTo(ax, ay);
          ctx.lineTo(bx, by);
          ctx.stroke();
        }
      }
    }

    // Cursor magnetic lines
    if (ptr) {
      for (const p of pts) {
        const px = p.x * w;
        const py = p.y * h;
        const dSq = (px - ptr.x) * (px - ptr.x) + (py - ptr.y) * (py - ptr.y);
        if (dSq < 11000) {
          const alpha = (1 - Math.sqrt(dSq) / 105) * 0.42;
          ctx.strokeStyle = `rgba(96, 165, 250, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.moveTo(ptr.x, ptr.y);
          ctx.lineTo(px, py);
          ctx.stroke();
        }
      }
    }

    for (const p of pts) {
      ctx.fillStyle = GROUP_COLORS[p.group];
      ctx.beginPath();
      ctx.arc(p.x * w, p.y * h, p.radius, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  };

  const kickLoop = () => {
    if (rafRef.current !== null) return;
    const tick = () => {
      const pts = nodesRef.current;
      const targ = targetsRef.current;
      const ptr = pointerRef.current;
      const { width: w, height: h } = sizeRef.current;

      let energy = 0;
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        const t = targ[i];

        let ax = (t.x - p.x) * 0.14;
        let ay = (t.y - p.y) * 0.14;

        if (ptr) {
          const px = p.x * w;
          const py = p.y * h;
          const dx = px - ptr.x;
          const dy = py - ptr.y;
          const dist = Math.hypot(dx, dy);
          if (dist > 1 && dist < 96) {
            const push = ((96 - dist) / 96) * 0.005;
            ax += (dx / dist) * push;
            ay += (dy / dist) * push;
          }
        }

        p.vx = (p.vx + ax) * 0.72;
        p.vy = (p.vy + ay) * 0.72;
        p.x += p.vx;
        p.y += p.vy;

        energy += Math.abs(p.vx) + Math.abs(p.vy) + Math.abs(t.x - p.x) + Math.abs(t.y - p.y);
      }

      drawCanvas();

      if (energy > 0.08 || ptr !== null) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        for (let i = 0; i < pts.length; i++) {
          pts[i].x = targ[i].x;
          pts[i].y = targ[i].y;
          pts[i].vx = 0;
          pts[i].vy = 0;
        }
        drawCanvas();
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(tick);
  };

  useEffect(() => {
    targetsRef.current = targetNodes;
    modeRef.current = patternMode;
    kickLoop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targetNodes, patternMode]);

  useEffect(() => {
    const el = canvasWrapRef.current;
    if (!el) return;
    const sync = () => {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        sizeRef.current = { width: Math.floor(rect.width), height: Math.floor(rect.height) };
        drawCanvas();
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

  const activePatternMeta = PATTERN_MODES.find((m) => m.id === patternMode) ?? PATTERN_MODES[0];

  return (
    <section
      ref={ref}
      id="patterns"
      className="w-full overflow-hidden border-y border-white/10 bg-[#0E1014] py-20 text-white lg:py-28"
    >
      <div
        className={`reveal-section mx-auto max-w-[1240px] px-6 lg:px-8 ${
          visible ? 'is-visible' : ''
        }`}
      >
        {/* Part A: Game 03 — Spot the Impostor (Anomaly Detection Wall) */}
        <div className="flex flex-col gap-6 border-b border-white/12 pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#93C5FD]">
              Game 03 · Anomaly Radar
            </p>
            <h2
              className="mt-3 font-display text-3xl font-normal tracking-tight text-white sm:text-5xl sm:leading-[1.06]"
              style={{ textWrap: 'balance' }}
            >
              Find the one <span className="italic text-[#60A5FA]">impostor signal.</span>
            </h2>
          </div>

          <div className="flex items-center gap-6 font-mono text-xs">
            <div>
              <div className="text-white/45">LEVEL</div>
              <div className="mt-1 text-lg tabular-nums text-white" data-testid="anomaly-level">
                0{level}
              </div>
            </div>
            <div className="h-7 w-px bg-white/15" aria-hidden="true" />
            <div>
              <div className="text-white/45">CAUGHT</div>
              <div className="mt-1 text-lg tabular-nums text-[#34D399]" data-testid="anomaly-caught">
                {caughtCount}
              </div>
            </div>
          </div>
        </div>

        {/* 12-Sensor Live Wave Matrix */}
        <div
          className="mt-8 grid grid-cols-2 gap-px bg-white/10 sm:grid-cols-3 lg:grid-cols-4"
          data-testid="anomaly-grid"
        >
          {anomalyRound.tiles.map((tile) => {
            const isPicked = pickedIndex === tile.index;
            const isRightTile = isPicked && tile.isAnomaly;
            const isWrongPick = isPicked && !tile.isAnomaly;

            const pathD = tile.samples
              .map((val, sIdx) => {
                const x = 8 + (sIdx / (tile.samples.length - 1)) * 184;
                const y = 58 - val * 46;
                return `${sIdx === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
              })
              .join(' ');

            return (
              <button
                key={`${level}-${seedOffset}-${tile.index}`}
                type="button"
                onClick={() => handleTileClick(tile.index)}
                data-anomaly={tile.isAnomaly ? 'true' : 'false'}
                className={`group flex flex-col justify-between p-4 text-left transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#60A5FA] ${
                  isRightTile
                    ? 'bg-[#064E3B]/55'
                    : isWrongPick
                      ? 'bg-[#78350F]/45'
                      : 'bg-[#0E1014] hover:bg-[#151A24]'
                }`}
              >
                <div className="flex items-center justify-between font-mono text-[11px]">
                  <span
                    className={
                      isRightTile
                        ? 'text-[#34D399]'
                        : isWrongPick
                          ? 'text-[#FBBF24]'
                          : 'text-white/45 group-hover:text-white/80'
                    }
                  >
                    {tile.label}
                  </span>
                  {isRightTile && (
                    <span className="inline-flex items-center gap-1 text-[#34D399]">
                      <Check className="h-3 w-3" aria-hidden="true" />
                      <span>{tile.anomalyKind}</span>
                    </span>
                  )}
                  {isWrongPick && <span className="text-[#FBBF24]">normal</span>}
                </div>

                <svg viewBox="0 0 200 68" className="mt-2 h-14 w-full" aria-hidden="true">
                  <line x1={8} y1={35} x2={192} y2={35} stroke="rgba(255,255,255,0.08)" />
                  <path
                    d={pathD}
                    fill="none"
                    stroke={
                      isRightTile
                        ? '#34D399'
                        : isWrongPick
                          ? '#FBBF24'
                          : 'rgba(255,255,255,0.82)'
                    }
                    strokeWidth={isRightTile ? 2.4 : 1.75}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="transition-colors duration-200 group-hover:stroke-[#60A5FA]"
                  />
                </svg>
              </button>
            );
          })}
        </div>

        {/* Anomaly Status Strip */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-2 text-white/65" data-testid="anomaly-status">
            <Radar className="h-4 w-4 text-[#60A5FA]" aria-hidden="true" />
            {foundAnomaly ? (
              <span className="text-[#34D399]">
                Caught! Sensor {anomalyRound.tiles[anomalyRound.anomalyIndex].label} had a{' '}
                {anomalyRound.anomalyKind}—just like spotting solar wear weeks early.
              </span>
            ) : (
              <span>{anomalyRound.hint} Click the odd wave out.</span>
            )}
          </div>

          {foundAnomaly && (
            <button
              type="button"
              onClick={handleNextAnomaly}
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-semibold text-[#0E1014] whitespace-nowrap transition-colors hover:bg-[#60A5FA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#60A5FA]"
            >
              <span>Next Sensor Sweep</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Part B: Living Universal Data Patterns Studio */}
        <div className="mt-20 border-t border-white/12 pt-14">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#93C5FD]">
                Universal Geometry
              </p>
              <h3 className="mt-2.5 font-display text-2xl font-normal tracking-tight text-white sm:text-4xl">
                Four shapes data hides inside.
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Morph living data patterns">
              {PATTERN_MODES.map((m) => {
                const active = patternMode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setPatternMode(m.id)}
                    aria-pressed={active}
                    className={`inline-flex items-center gap-2 rounded-full border px-4 py-1.5 text-xs font-medium whitespace-nowrap transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#60A5FA] ${
                      active
                        ? 'border-white bg-white text-[#0E1014]'
                        : 'border-white/20 text-white/75 hover:border-white/50 hover:text-white'
                    }`}
                  >
                    <span className={`font-mono text-[10px] ${active ? 'text-[#1D4ED8]' : 'text-white/45'}`}>
                      {m.step}
                    </span>
                    <span>{m.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div
            ref={canvasWrapRef}
            onMouseMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              pointerRef.current = { x: e.clientX - rect.left, y: e.clientY - rect.top };
              kickLoop();
            }}
            onMouseLeave={() => {
              pointerRef.current = null;
              kickLoop();
            }}
            className="relative mt-7 h-[290px] w-full overflow-hidden border border-white/10 bg-[#0B0D12] sm:h-[320px]"
          >
            <canvas
              ref={canvasRef}
              className="h-full w-full"
              aria-label={`Interactive generative data pattern: ${activePatternMeta.label}`}
            />
            <div className="pointer-events-none absolute right-5 bottom-4 left-5 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-white/60">
              <span data-testid="pattern-studio-label">
                {activePatternMeta.label} — {activePatternMeta.caption}
              </span>
              <span>Glide cursor to bend field</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
