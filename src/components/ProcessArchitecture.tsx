import React, { useState } from 'react';
import { useScrollReveal } from '../hooks/useScrollReveal';

interface ProcessStep {
  num: string;
  title: string;
  verb: string;
  caption: string;
}

const STEPS: ProcessStep[] = [
  {
    num: '01',
    title: 'Listen',
    verb: 'Raw real-world questions',
    caption: 'Start with the human decision—never with a flashy algorithm.',
  },
  {
    num: '02',
    title: 'Clean',
    verb: 'Filter noise & missing clues',
    caption: 'Separate broken sensors and quirks from what actually happened.',
  },
  {
    num: '03',
    title: 'Model',
    verb: 'Measure uncertainty honestly',
    caption: 'Build transparent curves that show confidence, not fake certainty.',
  },
  {
    num: '04',
    title: 'Decide',
    verb: 'Calm action in 2 seconds',
    caption: 'Ship simple dials teams actually trust when stakes are high.',
  },
];

export const ProcessArchitecture: React.FC = () => {
  const { ref, visible } = useScrollReveal<HTMLElement>();
  const [activeIdx, setActiveIdx] = useState(0);

  return (
    <section
      ref={ref}
      id="process"
      className="border-t border-[#E4E4E0] bg-[#EFEFE9]/65 py-20 lg:py-28"
    >
      <div
        className={`reveal-section mx-auto max-w-[1240px] px-6 lg:px-8 ${
          visible ? 'is-visible' : ''
        }`}
      >
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center">
          {/* Left: Interactive Architectural Blueprint List */}
          <div className="lg:col-span-6">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#69707D]">
              How It Actually Happens
            </p>
            <h2
              className="mt-3 font-display text-3xl font-normal tracking-tight text-[#111318] sm:text-5xl sm:leading-[1.06]"
              style={{ textWrap: 'balance' }}
            >
              From raw clutter to <span className="italic text-[#1D4ED8]">calm action.</span>
            </h2>

            <div className="mt-10 divide-y divide-[#D8D8D1] border-y border-[#D8D8D1]">
              {STEPS.map((step, idx) => {
                const active = activeIdx === idx;
                return (
                  <button
                    key={step.num}
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    onMouseEnter={() => setActiveIdx(idx)}
                    aria-pressed={active}
                    className="group flex w-full items-start gap-5 py-5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8]"
                  >
                    <span
                      className={`mt-1 font-mono text-xs transition-colors ${
                        active ? 'text-[#1D4ED8] font-medium' : 'text-[#69707D]'
                      }`}
                    >
                      {step.num}
                    </span>
                    <div className="flex-1">
                      <div className="flex items-baseline justify-between gap-3">
                        <h3
                          className={`font-display text-2xl font-normal transition-all duration-200 ${
                            active
                              ? 'translate-x-1 text-[#1D4ED8]'
                              : 'text-[#111318] group-hover:text-[#1D4ED8]'
                          }`}
                        >
                          {step.title}
                        </h3>
                        <span className="font-mono text-[11px] text-[#69707D]">{step.verb}</span>
                      </div>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#4B5262]">
                        {step.caption}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right: Morphing Architectural SVG Diagram */}
          <div className="lg:col-span-6 lg:pl-8">
            <div className="relative overflow-hidden border border-[#DFDFDA] bg-[#0E1014] p-7 text-white sm:p-10">
              <div className="flex items-center justify-between font-mono text-[11px] text-white/55">
                <span data-testid="process-active-step">
                  STAGE {STEPS[activeIdx].num} · {STEPS[activeIdx].title.toUpperCase()}
                </span>
                <span className="text-[#93C5FD]">{STEPS[activeIdx].verb}</span>
              </div>

              <svg
                key={activeIdx}
                viewBox="0 0 420 260"
                className="mt-6 h-auto w-full"
                role="img"
                aria-label={`Animated architectural schematic for stage ${STEPS[activeIdx].title}`}
              >
                {/* Faint blueprint grid */}
                {[70, 140, 210, 280, 350].map((gx) => (
                  <line key={gx} x1={gx} y1={16} x2={gx} y2={244} stroke="rgba(255,255,255,0.06)" />
                ))}
                {[65, 130, 195].map((gy) => (
                  <line key={gy} x1={16} y1={gy} x2={404} y2={gy} stroke="rgba(255,255,255,0.06)" />
                ))}

                {activeIdx === 0 && (
                  <g className="animate-monograph-enter">
                    {/* Converging real-world clues into a single central question */}
                    {[
                      [48, 52], [68, 196], [104, 108], [86, 224], [364, 60],
                      [342, 202], [320, 96], [372, 152],
                    ].map(([x, y], i) => (
                      <g key={i}>
                        <line
                          x1={x}
                          y1={y}
                          x2={210}
                          y2={130}
                          stroke="rgba(96,165,250,0.35)"
                          strokeWidth={1.25}
                          strokeDasharray="4 4"
                        />
                        <circle cx={x} cy={y} r={4.5} fill="#93C5FD" />
                      </g>
                    ))}
                    <circle cx={210} cy={130} r={34} fill="rgba(29,78,216,0.22)" stroke="#60A5FA" strokeWidth={1.5} />
                    <circle cx={210} cy={130} r={8} fill="#FFFFFF" />
                  </g>
                )}

                {activeIdx === 1 && (
                  <g className="animate-monograph-enter">
                    {/* Filtering messy noise dots through a crisp vertical lattice */}
                    <line x1={210} y1={28} x2={210} y2={232} stroke="#60A5FA" strokeWidth={2} strokeDasharray="6 4" />
                    {[
                      [52, 62], [74, 184], [110, 90], [92, 212], [142, 140], [156, 68], [134, 196],
                    ].map(([x, y], i) => (
                      <circle key={`raw-${i}`} cx={x} cy={y} r={4} fill="rgba(255,255,255,0.32)" />
                    ))}
                    {[72, 110, 148, 186].map((y, idx) => (
                      <g key={`clean-${idx}`}>
                        <line
                          x1={226}
                          y1={y}
                          x2={372}
                          y2={y}
                          stroke="#60A5FA"
                          strokeWidth={2}
                          className="animate-draw-stroke"
                        />
                        <circle cx={372} cy={y} r={4.5} fill="#FFFFFF" />
                      </g>
                    ))}
                  </g>
                )}

                {activeIdx === 2 && (
                  <g className="animate-monograph-enter">
                    {/* Honest confidence envelope + central smooth curve */}
                    <path
                      d="M 32 184 Q 130 68, 224 128 T 390 66 L 390 124 Q 294 176, 224 176 T 32 214 Z"
                      fill="rgba(96,165,250,0.2)"
                    />
                    <path
                      d="M 32 198 Q 130 94, 224 152 T 390 95"
                      fill="none"
                      stroke="#FFFFFF"
                      strokeWidth={2.5}
                      className="animate-draw-stroke"
                    />
                    {[62, 128, 198, 268, 336].map((cx, i) => (
                      <circle
                        key={cx}
                        cx={cx}
                        cy={[168, 126, 146, 134, 108][i]}
                        r={4.5}
                        fill="#0E1014"
                        stroke="#60A5FA"
                        strokeWidth={2}
                      />
                    ))}
                  </g>
                )}

                {activeIdx === 3 && (
                  <g className="animate-monograph-enter">
                    {/* Clean human decision gauges & clear green/cobalt signal */}
                    {[
                      { x: 84, pct: 0.86, label: 'CONFIDENCE', color: '#60A5FA' },
                      { x: 210, pct: 0.94, label: 'CLARITY', color: '#34D399' },
                      { x: 336, pct: 0.24, label: 'WASTE', color: '#FBBF24' },
                    ].map((bar) => {
                      const barH = Math.round(bar.pct * 140);
                      return (
                        <g key={bar.label}>
                          <rect
                            x={bar.x - 24}
                            y={200 - 140}
                            width={48}
                            height={140}
                            fill="rgba(255,255,255,0.06)"
                          />
                          <rect
                            x={bar.x - 24}
                            y={200 - barH}
                            width={48}
                            height={barH}
                            fill={bar.color}
                          />
                          <text
                            x={bar.x}
                            y={224}
                            textAnchor="middle"
                            className="fill-white/60 font-mono text-[10px]"
                          >
                            {bar.label}
                          </text>
                        </g>
                      );
                    })}
                  </g>
                )}
              </svg>

              <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4 font-mono text-[11px] text-white/50">
                <span>Interactive Schematic</span>
                <span>{activeIdx + 1} / 4</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
