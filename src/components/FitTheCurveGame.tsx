import React, { useMemo, useRef, useState } from 'react';
import { Eye, RotateCcw } from 'lucide-react';
import { FIT_DATASETS, evaluateUserLineFit } from '../utils/dataGames';
import { useScrollReveal } from '../hooks/useScrollReveal';

export const FitTheCurveGame: React.FC = () => {
  const { ref, visible } = useScrollReveal<HTMLElement>();
  const [datasetIdx, setDatasetIdx] = useState(0);
  // Line controlled by left endpoint y0 (at x=0) and right endpoint y1 (at x=1)
  const [yLeft, setYLeft] = useState(0.45);
  const [yRight, setYRight] = useState(0.55);
  const [revealed, setRevealed] = useState(false);
  const [draggingHandle, setDraggingHandle] = useState<'left' | 'right' | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const dataset = FIT_DATASETS[datasetIdx];

  const userSlope = yRight - yLeft;
  const userIntercept = yLeft;

  const evaluation = useMemo(
    () => evaluateUserLineFit(dataset.points, userSlope, userIntercept),
    [dataset.points, userSlope, userIntercept]
  );

  const svgW = 760;
  const svgH = 340;
  const pad = { top: 28, right: 34, bottom: 38, left: 42 };
  const plotW = svgW - pad.left - pad.right;
  const plotH = svgH - pad.top - pad.bottom;

  const toX = (x: number) => pad.left + x * plotW;
  const toY = (y: number) => pad.top + (1 - y) * plotH;

  const clampY = (val: number) => Math.max(0.06, Math.min(0.94, val));

  const handleSvgPointerMove = (e: React.PointerEvent<SVGSVGElement>) => {
    if (!draggingHandle || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const relY = (e.clientY - rect.top) / rect.height;
    const svgY = relY * svgH;
    const normY = clampY(1 - (svgY - pad.top) / plotH);
    if (draggingHandle === 'left') {
      setYLeft(Number(normY.toFixed(2)));
    } else {
      setYRight(Number(normY.toFixed(2)));
    }
  };

  const handleSelectDataset = (idx: number) => {
    setDatasetIdx(idx);
    setYLeft(0.5);
    setYRight(0.5);
    setRevealed(false);
  };

  const handleReset = () => {
    setYLeft(0.45);
    setYRight(0.55);
    setRevealed(false);
  };

  const optY0 = clampY(evaluation.optimalIntercept);
  const optY1 = clampY(evaluation.optimalSlope + evaluation.optimalIntercept);

  return (
    <section
      ref={ref}
      id="fit-game"
      className="border-t border-[#E4E4E0] py-20 lg:py-28"
    >
      <div
        className={`reveal-section mx-auto max-w-[1240px] px-6 lg:px-8 ${
          visible ? 'is-visible' : ''
        }`}
      >
        {/* Header & Dataset Switcher */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#69707D]">
              Game 02 · Human Eye vs. Algorithm
            </p>
            <h2
              className="mt-3 font-display text-3xl font-normal tracking-tight text-[#111318] sm:text-5xl sm:leading-[1.06]"
              style={{ textWrap: 'balance' }}
            >
              Draw the best <span className="italic text-[#1D4ED8]">trend line.</span>
            </h2>
          </div>

          <div
            className="inline-flex flex-wrap items-center gap-1 rounded-2xl border border-[#DFDFDA] bg-white/75 p-1.5 self-start sm:rounded-full sm:p-1 lg:self-auto"
            role="tablist"
            aria-label="Choose dataset for Draw the Line game"
          >
            {FIT_DATASETS.map((ds, idx) => {
              const active = idx === datasetIdx;
              return (
                <button
                  key={ds.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => handleSelectDataset(idx)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] ${
                    active
                      ? 'bg-[#111318] text-white'
                      : 'text-[#4B5262] hover:text-[#111318]'
                  }`}
                >
                  {ds.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Unboxed 2-Column Stage: Interactive SVG Plot + Precision Controls */}
        <div className="mt-12 grid grid-cols-1 gap-10 border-t border-[#DFDFDA] pt-10 lg:grid-cols-12 lg:items-center">
          {/* Interactive Plot */}
          <div className="lg:col-span-8">
            <svg
              ref={svgRef}
              viewBox={`0 0 ${svgW} ${svgH}`}
              onPointerMove={handleSvgPointerMove}
              onPointerUp={() => setDraggingHandle(null)}
              onPointerLeave={() => setDraggingHandle(null)}
              className="h-auto w-full touch-none select-none overflow-visible"
              role="img"
              aria-label={`Interactive scatter plot for ${dataset.label}. Drag either cobalt handle or use the sliders to fit a prediction line.`}
            >
              {/* Subtle architectural axes & grid */}
              {[0.25, 0.5, 0.75].map((g) => (
                <line
                  key={`gy-${g}`}
                  x1={pad.left}
                  y1={toY(g)}
                  x2={svgW - pad.right}
                  y2={toY(g)}
                  stroke="#E4E4E0"
                />
              ))}
              <line
                x1={pad.left}
                y1={svgH - pad.bottom}
                x2={svgW - pad.right}
                y2={svgH - pad.bottom}
                stroke="#B8B8B0"
              />
              <line
                x1={pad.left}
                y1={pad.top}
                x2={pad.left}
                y2={svgH - pad.bottom}
                stroke="#B8B8B0"
              />

              {/* Axis captions */}
              <text
                x={svgW - pad.right}
                y={svgH - 10}
                textAnchor="end"
                className="fill-[#69707D] font-mono text-[11px]"
              >
                {dataset.xAxis}
              </text>
              <text
                x={pad.left + 8}
                y={pad.top - 8}
                textAnchor="start"
                className="fill-[#69707D] font-mono text-[11px]"
              >
                {dataset.yAxis}
              </text>

              {/* Live Error Rubber-Bands (Residuals from every dot to user's line) */}
              {dataset.points.map((pt, i) => {
                const lineY = userSlope * pt.x + userIntercept;
                return (
                  <line
                    key={`band-${i}`}
                    x1={toX(pt.x)}
                    y1={toY(pt.y)}
                    x2={toX(pt.x)}
                    y2={toY(clampY(lineY))}
                    stroke="#1D4ED8"
                    strokeOpacity={0.28}
                    strokeWidth={1.5}
                    strokeDasharray="3 3"
                  />
                );
              })}

              {/* Optimal Mathematical Fit Line (revealed on click) */}
              {revealed && (
                <line
                  x1={toX(0)}
                  y1={toY(optY0)}
                  x2={toX(1)}
                  y2={toY(optY1)}
                  stroke="#059669"
                  strokeWidth={2.5}
                  strokeDasharray="7 5"
                  className="animate-draw-stroke"
                />
              )}

              {/* User's Interactive Prediction Line */}
              <line
                x1={toX(0)}
                y1={toY(yLeft)}
                x2={toX(1)}
                y2={toY(yRight)}
                stroke="#1D4ED8"
                strokeWidth={3}
                strokeLinecap="round"
              />

              {/* Data Points */}
              {dataset.points.map((pt, i) => (
                <circle
                  key={`pt-${i}`}
                  cx={toX(pt.x)}
                  cy={toY(pt.y)}
                  r={5}
                  fill="#111318"
                  stroke="#F7F6F2"
                  strokeWidth={1.5}
                />
              ))}

              {/* Draggable Left & Right Endpoints */}
              <g
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  setDraggingHandle('left');
                }}
                className="cursor-ns-resize"
              >
                <circle cx={toX(0)} cy={toY(yLeft)} r={16} fill="#1D4ED8" fillOpacity={0.12} />
                <circle
                  cx={toX(0)}
                  cy={toY(yLeft)}
                  r={7}
                  fill="#FFFFFF"
                  stroke="#1D4ED8"
                  strokeWidth={2.5}
                />
              </g>

              <g
                onPointerDown={(e) => {
                  e.currentTarget.setPointerCapture(e.pointerId);
                  setDraggingHandle('right');
                }}
                className="cursor-ns-resize"
              >
                <circle cx={toX(1)} cy={toY(yRight)} r={16} fill="#1D4ED8" fillOpacity={0.12} />
                <circle
                  cx={toX(1)}
                  cy={toY(yRight)}
                  r={7}
                  fill="#FFFFFF"
                  stroke="#1D4ED8"
                  strokeWidth={2.5}
                />
              </g>
            </svg>
          </div>

          {/* Right Column: Live Accuracy Meter + Tactile Dials */}
          <div className="flex flex-col gap-7 lg:col-span-4 lg:border-l lg:border-[#DFDFDA] lg:pl-8">
            <div>
              <div className="font-mono text-[11px] uppercase tracking-wider text-[#69707D]">
                Your Line Accuracy
              </div>
              <div className="mt-2 flex items-baseline gap-3">
                <span
                  className="font-mono text-5xl font-medium tracking-tight tabular-nums text-[#111318]"
                  data-testid="fit-accuracy-pct"
                >
                  {evaluation.accuracyPct}%
                </span>
                <span className="text-xs font-medium text-[#1D4ED8]">
                  {evaluation.accuracyPct >= 95
                    ? 'Data-scientist eye!'
                    : evaluation.accuracyPct >= 80
                      ? 'Getting close'
                      : 'Shrink the dashed gaps'}
                </span>
              </div>
              <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-[#E4E4E0]">
                <div
                  style={{ width: `${evaluation.accuracyPct}%` }}
                  className="h-full rounded-full bg-[#1D4ED8] transition-all duration-150"
                />
              </div>
            </div>

            {/* Keyboard & Touch Accessible Endpoint Sliders */}
            <div className="space-y-5 border-t border-[#DFDFDA] pt-6">
              <div>
                <div className="flex justify-between text-xs">
                  <label htmlFor="fit-left-slider" className="font-medium text-[#111318]">
                    Left Anchor Height
                  </label>
                  <span className="font-mono tabular-nums text-[#69707D]">
                    {Math.round(yLeft * 100)}%
                  </span>
                </div>
                <input
                  id="fit-left-slider"
                  type="range"
                  min={0.08}
                  max={0.92}
                  step={0.02}
                  value={yLeft}
                  onChange={(e) => setYLeft(Number(e.target.value))}
                  className="precision-slider mt-2 w-full"
                />
              </div>

              <div>
                <div className="flex justify-between text-xs">
                  <label htmlFor="fit-right-slider" className="font-medium text-[#111318]">
                    Right Anchor Height
                  </label>
                  <span className="font-mono tabular-nums text-[#69707D]">
                    {Math.round(yRight * 100)}%
                  </span>
                </div>
                <input
                  id="fit-right-slider"
                  type="range"
                  min={0.08}
                  max={0.92}
                  step={0.02}
                  value={yRight}
                  onChange={(e) => setYRight(Number(e.target.value))}
                  className="precision-slider mt-2 w-full"
                />
              </div>
            </div>

            {/* Reveal Optimal Mathematical Line */}
            <div className="flex flex-wrap items-center gap-3 border-t border-[#DFDFDA] pt-6">
              <button
                type="button"
                onClick={() => setRevealed((r) => !r)}
                className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-xs font-semibold whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] ${
                  revealed
                    ? 'bg-[#059669] text-white'
                    : 'bg-[#111318] text-white hover:bg-[#1D4ED8]'
                }`}
              >
                <Eye className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{revealed ? 'Optimal Fit Shown' : 'Reveal True Fit'}</span>
              </button>

              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#DFDFDA] px-4 py-2.5 text-xs font-medium text-[#4B5262] whitespace-nowrap transition-colors hover:border-[#111318] hover:text-[#111318] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset</span>
              </button>
            </div>

            {revealed && (
              <p className="text-xs leading-relaxed text-[#4B5262]" data-testid="fit-reveal-note">
                The emerald dashed line minimizes every squared gap at once—how machines learn trends in milliseconds.
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
