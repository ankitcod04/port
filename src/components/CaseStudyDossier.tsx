import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { DataStory } from '../data/portfolioData';
import { simulateCautionDial, simulateSafetyBuffer } from '../utils/storySimulations';

interface CaseStudyDossierProps {
  story: DataStory | null;
  onClose: () => void;
  onNavigate: (direction: 'prev' | 'next') => void;
}

export const CaseStudyDossier: React.FC<CaseStudyDossierProps> = ({
  story,
  onClose,
  onNavigate,
}) => {
  const [dialValue, setDialValue] = useState<number>(52);

  useEffect(() => {
    if (!story) return;
    setDialValue(story.simDefault);
  }, [story]);

  useEffect(() => {
    if (!story) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [story, onClose]);

  const cautionSim = useMemo(() => simulateCautionDial(dialValue), [dialValue]);
  const bufferSim = useMemo(() => simulateSafetyBuffer(dialValue), [dialValue]);

  if (!story) return null;

  // Smooth visual wave for the Safety Buffer interactive graphic
  const forecastPoints = [0.44, 0.52, 0.61, 0.56, 0.48, 0.65, 0.72, 0.68];
  const svgW = 360;
  const svgH = 148;
  const pad = { top: 16, right: 16, bottom: 26, left: 16 };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-labelledby="story-drawer-title"
      data-testid="case-study-dossier"
    >
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="animate-backdrop-in fixed inset-0 bg-[#111318]/45 backdrop-blur-[2px]"
      />

      {/* Slide-over Story Drawer */}
      <aside className="animate-drawer-in relative z-10 flex h-full w-full max-w-[660px] flex-col border-l border-[#DFDFDA] bg-white shadow-[-20px_0_56px_rgba(17,19,24,0.14)]">
        {/* Sticky header */}
        <div className="flex items-center justify-between gap-4 border-b border-[#EFEFEB] px-6 py-4 sm:px-8">
          <div className="flex items-center gap-2 text-xs text-[#69707D]">
            <span className="font-mono font-medium" style={{ color: story.accentHex }}>
              Story {story.number}
            </span>
            <span aria-hidden="true">·</span>
            <span>{story.theme}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono">{story.year}</span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onNavigate('prev')}
              aria-label="Previous story"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#DFDFDA] text-[#4B5262] transition-colors hover:border-[#111318] hover:text-[#111318] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate('next')}
              aria-label="Next story"
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#DFDFDA] text-[#4B5262] transition-colors hover:border-[#111318] hover:text-[#111318] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close story drawer"
              className="ml-1 inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#DFDFDA] text-[#111318] transition-colors hover:bg-[#F3F3EE] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Scrollable Story Body */}
        <div className="flex-1 overflow-y-auto px-6 py-7 sm:px-8">
          <h2
            id="story-drawer-title"
            className="font-display text-2xl font-normal leading-snug tracking-tight text-[#111318] sm:text-3xl"
            style={{ textWrap: 'balance' }}
          >
            {story.title}
          </h2>

          {/* Impact Hero Banner */}
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 bg-[#0E1014] px-6 py-5 text-white">
            <div>
              <div className="font-mono text-3xl font-medium tracking-tight tabular-nums text-white">
                {story.headlineMetric}
              </div>
              <p className="mt-1 text-xs text-white/75">{story.metricCaption}</p>
            </div>
            <div className="max-w-xs text-xs leading-relaxed text-[#93C5FD]">
              {story.takeawayLesson}
            </div>
          </div>

          {/* Concise Before / After Story Split */}
          <div className="mt-7 grid grid-cols-1 gap-6 border-b border-[#E4E4E0] pb-7 sm:grid-cols-2">
            <div>
              <h3 className="font-mono text-[11px] uppercase tracking-wider text-[#69707D]">
                The Problem
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#4B5262]">{story.everydayProblem}</p>
            </div>
            <div>
              <h3 className="font-mono text-[11px] uppercase tracking-wider text-[#1D4ED8]">
                The Shift
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-[#4B5262]">
                {story.dataBreakthrough}
              </p>
            </div>
          </div>

          {/* Interactive "What-If" Dial */}
          <div className="mt-7 border-b border-[#E4E4E0] pb-7">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="font-sans text-sm font-semibold text-[#111318]">{story.simTitle}</h3>
              <span
                className="font-mono text-xs font-medium text-[#1D4ED8]"
                data-testid="dossier-stance-label"
              >
                {story.simMode === 'caution' ? cautionSim.stanceLabel : bufferSim.stanceLabel}
              </span>
            </div>

            <div className="mt-4">
              <label htmlFor="story-whatif-slider" className="sr-only">
                {story.simTitle}
              </label>
              <input
                id="story-whatif-slider"
                type="range"
                min={10}
                max={90}
                step={2}
                value={dialValue}
                onChange={(e) => setDialValue(Number(e.target.value))}
                className="precision-slider w-full"
              />
              <div className="mt-2 flex justify-between text-[11px] font-medium text-[#69707D]">
                <span>{story.simLeftLabel}</span>
                <span>{story.simRightLabel}</span>
              </div>
            </div>

            {story.simMode === 'caution' ? (
              <div className="mt-5 space-y-4">
                <div className="grid grid-cols-3 gap-3 rounded-xl border border-[#EFEFEB] bg-white p-4">
                  <div>
                    <div className="text-[11px] text-[#69707D]">Real Cases Caught</div>
                    <div
                      className="mt-1 font-mono text-xl font-medium tabular-nums text-[#111318]"
                      data-testid="dossier-primary-readout"
                    >
                      {cautionSim.caughtPct}%
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-[#69707D]">False Alarms</div>
                    <div className="mt-1 font-mono text-xl font-medium tabular-nums text-[#D97706]">
                      {cautionSim.falseAlarmPct}%
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-[#69707D]">Real-World Score</div>
                    <div className="mt-1 font-mono text-xl font-medium tabular-nums text-[#1D4ED8]">
                      {cautionSim.impactScore}/100
                    </div>
                  </div>
                </div>
                <p className="text-xs leading-relaxed text-[#4B5262]">{cautionSim.plainNote}</p>
              </div>
            ) : (
              <div className="mt-5 space-y-4">
                <svg
                  viewBox={`0 0 ${svgW} ${svgH}`}
                  className="h-auto w-full rounded-xl border border-[#EFEFEB] bg-white"
                  role="img"
                  aria-label="Interactive safety cushion band expanding or tightening around tomorrow's forecast"
                >
                  {(() => {
                    const xs = forecastPoints.map(
                      (_, i) =>
                        pad.left + (i / (forecastPoints.length - 1)) * (svgW - pad.left - pad.right)
                    );
                    const toY = (v: number) =>
                      pad.top +
                      (1 - Math.max(0.06, Math.min(0.94, v))) * (svgH - pad.top - pad.bottom);

                    const upper = forecastPoints.map(
                      (v, i) => `${xs[i].toFixed(1)},${toY(v + bufferSim.bandHalfWidth).toFixed(1)}`
                    );
                    const lower = forecastPoints
                      .map(
                        (v, i) =>
                          `${xs[i].toFixed(1)},${toY(v - bufferSim.bandHalfWidth).toFixed(1)}`
                      )
                      .reverse();
                    const centerPath = forecastPoints
                      .map((v, i) => `${i === 0 ? 'M' : 'L'} ${xs[i].toFixed(1)} ${toY(v).toFixed(1)}`)
                      .join(' ');

                    return (
                      <>
                        <polygon
                          points={[...upper, ...lower].join(' ')}
                          fill={story.accentHex}
                          fillOpacity={0.16}
                          stroke={story.accentHex}
                          strokeOpacity={0.4}
                          strokeWidth={1}
                        />
                        <path d={centerPath} fill="none" stroke="#111318" strokeWidth={2.2} />
                        {forecastPoints.map((v, i) => (
                          <circle
                            key={i}
                            cx={xs[i]}
                            cy={toY(v + (i % 2 === 0 ? 0.05 : -0.05))}
                            r={3.5}
                            fill="#FFFFFF"
                            stroke={story.accentHex}
                            strokeWidth={2}
                          />
                        ))}
                      </>
                    );
                  })()}
                  <text
                    x={svgW / 2}
                    y={svgH - 7}
                    textAnchor="middle"
                    className="fill-[#69707D] text-[10px]"
                  >
                    Shaded area = Safety cushion protecting tomorrow’s plan
                  </text>
                </svg>

                <div className="grid grid-cols-3 gap-3 rounded-xl border border-[#EFEFEB] bg-white p-4">
                  <div>
                    <div className="text-[11px] text-[#69707D]">Reliability</div>
                    <div
                      className="mt-1 font-mono text-xl font-medium tabular-nums text-[#111318]"
                      data-testid="dossier-primary-readout"
                    >
                      {bufferSim.reliabilityPct}%
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-[#69707D]">Backup Held</div>
                    <div className="mt-1 font-mono text-xl font-medium tabular-nums text-[#4B5262]">
                      {bufferSim.extraReservePct}%
                    </div>
                  </div>
                  <div>
                    <div className="text-[11px] text-[#69707D]">Surprise Risk</div>
                    <div className="mt-1 font-mono text-xl font-medium tabular-nums text-[#1D4ED8]">
                      {bufferSim.surpriseRiskPct}%
                    </div>
                  </div>
                </div>
                <p className="text-xs leading-relaxed text-[#4B5262]">{bufferSim.plainNote}</p>
              </div>
            )}
          </div>

          {/* Visual Before vs After Comparison */}
          <div className="mt-7">
            <h3 className="font-sans text-xs font-semibold text-[#111318]">
              Before vs. After Data Science
            </h3>
            <div className="mt-4 space-y-5">
              {story.comparisons.map((item) => (
                <div key={item.label} className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-[#111318]">{item.label}</span>
                    <span className="font-mono text-[#1D4ED8]">
                      {item.beforeText} → {item.afterText}
                    </span>
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-3">
                      <span className="w-12 text-[11px] text-[#69707D]">Before</span>
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#EFEFEB]">
                        <div
                          style={{ width: `${item.beforePct}%` }}
                          className="h-full rounded-full bg-[#B4B9C4]"
                        />
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="w-12 text-[11px] font-medium text-[#111318]">After</span>
                      <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#EFEFEB]">
                        <div
                          style={{ width: `${item.afterPct}%`, backgroundColor: story.accentHex }}
                          className="h-full rounded-full transition-all duration-300"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
};
