import React, { useMemo, useState } from 'react';
import { ArrowRight, Check, RotateCcw, Sparkles, X } from 'lucide-react';
import { generateSignalRound } from '../utils/dataGames';
import { useScrollReveal } from '../hooks/useScrollReveal';

const TOTAL_ROUNDS = 5;

export const SignalOrNoiseGame: React.FC = () => {
  const { ref, visible } = useScrollReveal<HTMLElement>();
  const [roundIdx, setRoundIdx] = useState(0);
  const [guess, setGuess] = useState<'signal' | 'noise' | null>(null);
  const [score, setScore] = useState(0);
  const [played, setPlayed] = useState(0);
  const [streak, setStreak] = useState(0);
  const [spotlight, setSpotlight] = useState<{ x: number; y: number } | null>(null);

  const round = useMemo(() => generateSignalRound(roundIdx), [roundIdx]);

  const isCorrect =
    guess !== null &&
    ((guess === 'signal' && round.isRealPattern) || (guess === 'noise' && !round.isRealPattern));

  const handleGuess = (choice: 'signal' | 'noise') => {
    if (guess !== null) return;
    setGuess(choice);
    const right =
      (choice === 'signal' && round.isRealPattern) || (choice === 'noise' && !round.isRealPattern);
    setPlayed((p) => p + 1);
    if (right) {
      setScore((s) => s + 1);
      setStreak((st) => st + 1);
    } else {
      setStreak(0);
    }
  };

  const handleNext = () => {
    setGuess(null);
    setRoundIdx((r) => r + 1);
  };

  const handleReset = () => {
    setGuess(null);
    setRoundIdx(0);
    setScore(0);
    setPlayed(0);
    setStreak(0);
  };

  const svgW = 860;
  const svgH = 290;
  const pad = { top: 28, right: 28, bottom: 28, left: 28 };
  const plotW = svgW - pad.left - pad.right;
  const plotH = svgH - pad.top - pad.bottom;

  const toX = (x: number) => pad.left + x * plotW;
  const toY = (y: number) => pad.top + (1 - y) * plotH;

  const truthPath = useMemo(() => {
    return round.points
      .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${toX(pt.x).toFixed(1)} ${toY(pt.trueY).toFixed(1)}`)
      .join(' ');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round]);

  const seriesPath = useMemo(() => {
    return round.points
      .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${toX(pt.x).toFixed(1)} ${toY(pt.y).toFixed(1)}`)
      .join(' ');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round]);

  const displayRound = (roundIdx % TOTAL_ROUNDS) + 1;

  return (
    <section
      ref={ref}
      id="signal-game"
      onMouseMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        setSpotlight({ x: e.clientX - rect.left, y: e.clientY - rect.top });
      }}
      onMouseLeave={() => setSpotlight(null)}
      className="relative w-full overflow-hidden border-y border-white/10 bg-[#0E1014] py-20 text-white lg:py-28"
    >
      {/* Restrained cursor studio spotlight */}
      {spotlight && (
        <div
          aria-hidden="true"
          style={{
            background: `radial-gradient(360px circle at ${spotlight.x}px ${spotlight.y}px, rgba(59,130,246,0.13), transparent 72%)`,
          }}
          className="pointer-events-none absolute inset-0"
        />
      )}

      <div
        className={`reveal-section relative z-10 mx-auto max-w-[1240px] px-6 lg:px-8 ${
          visible ? 'is-visible' : ''
        }`}
      >
        {/* Top editorial row */}
        <div className="flex flex-col gap-6 border-b border-white/12 pb-8 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#93C5FD]">
              Game 01 · Signal vs. Noise
            </p>
            <h2
              className="mt-3 font-display text-3xl font-normal tracking-tight text-white sm:text-5xl sm:leading-[1.06]"
              style={{ textWrap: 'balance' }}
            >
              Can your eye beat <span className="italic text-[#60A5FA]">random luck?</span>
            </h2>
          </div>

          {/* Crisp unboxed scoreboard */}
          <div className="flex flex-wrap items-center gap-7 font-mono text-xs">
            <div>
              <div className="text-white/45">ROUND</div>
              <div className="mt-1 text-lg tabular-nums text-white" data-testid="signal-round">
                {String(displayRound).padStart(2, '0')} / {String(TOTAL_ROUNDS).padStart(2, '0')}
              </div>
            </div>
            <div className="h-7 w-px bg-white/15" aria-hidden="true" />
            <div>
              <div className="text-white/45">SCORE</div>
              <div className="mt-1 text-lg tabular-nums text-[#60A5FA]" data-testid="signal-score">
                {score} / {played}
              </div>
            </div>
            <div className="h-7 w-px bg-white/15" aria-hidden="true" />
            <div>
              <div className="text-white/45">STREAK</div>
              <div className="mt-1 text-lg tabular-nums text-white">{streak}×</div>
            </div>
          </div>
        </div>

        {/* Full-Width Unboxed Live Data Plot */}
        <div className="mt-10">
          <svg
            viewBox={`0 0 ${svgW} ${svgH}`}
            className="h-auto w-full overflow-visible"
            role="img"
            aria-label="Interactive scatter and line series for deciding whether the points contain a real pattern or random noise"
          >
            {/* Architectural grid hairlines */}
            {[0.2, 0.5, 0.8].map((gy) => (
              <line
                key={gy}
                x1={pad.left}
                y1={toY(gy)}
                x2={svgW - pad.right}
                y2={toY(gy)}
                stroke="rgba(255,255,255,0.08)"
                strokeDasharray="3 5"
              />
            ))}

            {/* Subtle connecting thread */}
            <path
              d={seriesPath}
              fill="none"
              stroke="rgba(255,255,255,0.18)"
              strokeWidth={1.25}
            />

            {/* Animated Ground-Truth Reveal Line */}
            {guess !== null && (
              <>
                {round.points.map((pt, idx) => (
                  <line
                    key={`res-${idx}`}
                    x1={toX(pt.x)}
                    y1={toY(pt.y)}
                    x2={toX(pt.x)}
                    y2={toY(pt.trueY)}
                    stroke={round.isRealPattern ? 'rgba(96,165,250,0.34)' : 'rgba(251,191,36,0.24)'}
                    strokeWidth={1}
                  />
                ))}
                <path
                  key={`truth-${round.id}`}
                  d={truthPath}
                  fill="none"
                  stroke={round.isRealPattern ? '#60A5FA' : '#FBBF24'}
                  strokeWidth={3}
                  strokeLinecap="round"
                  strokeDasharray={round.isRealPattern ? undefined : '7 7'}
                  className="animate-draw-stroke"
                />
              </>
            )}

            {/* 34 Data Points */}
            {round.points.map((pt, idx) => (
              <circle
                key={`${round.id}-${idx}`}
                cx={toX(pt.x)}
                cy={toY(pt.y)}
                r={4.2}
                fill={
                  guess === null
                    ? '#F8FAFC'
                    : round.isRealPattern
                      ? '#93C5FD'
                      : '#FCD34D'
                }
                className="transition-colors duration-300"
              />
            ))}
          </svg>
        </div>

        {/* Bottom Interactive Controls & Instant Visual Reveal */}
        <div className="mt-8 flex flex-col gap-6 border-t border-white/12 pt-7 lg:flex-row lg:items-center lg:justify-between">
          {guess === null ? (
            <>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleGuess('signal')}
                  className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-2.5 text-xs font-semibold text-[#0E1014] whitespace-nowrap transition-colors hover:bg-[#60A5FA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#60A5FA]"
                >
                  <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Real Pattern</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleGuess('noise')}
                  className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-transparent px-6 py-2.5 text-xs font-semibold text-white whitespace-nowrap transition-colors hover:border-white hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#60A5FA]"
                >
                  <span>Pure Random</span>
                </button>
              </div>

              <p className="text-xs text-white/60">
                Real signal hiding inside—or just coin-flip noise? Make your call.
              </p>
            </>
          ) : (
            <>
              <div className="animate-monograph-enter flex flex-wrap items-center gap-4" data-testid="signal-verdict">
                <span
                  className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                    isCorrect ? 'bg-[#34D399]/20 text-[#34D399]' : 'bg-[#FBBF24]/20 text-[#FBBF24]'
                  }`}
                >
                  {isCorrect ? (
                    <Check className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <X className="h-4 w-4" aria-hidden="true" />
                  )}
                </span>
                <div>
                  <div className="flex flex-wrap items-baseline gap-2.5 text-sm font-semibold text-white">
                    <span>{isCorrect ? 'Spot on.' : 'Tricky one.'}</span>
                    <span className="font-mono text-xs font-normal text-[#93C5FD]">
                      {round.patternName}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-white/65">{round.insight}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-xs font-semibold text-[#0E1014] whitespace-nowrap transition-colors hover:bg-[#60A5FA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#60A5FA]"
                >
                  <span>Next Chart</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>

                {played >= TOTAL_ROUNDS && (
                  <button
                    type="button"
                    onClick={handleReset}
                    className="inline-flex items-center gap-1.5 rounded-full border border-white/25 px-4 py-2.5 text-xs font-medium text-white/80 whitespace-nowrap transition-colors hover:border-white hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#60A5FA]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Reset</span>
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </section>
  );
};
