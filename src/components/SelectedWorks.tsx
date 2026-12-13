import React, { useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Compass, Rows3 } from 'lucide-react';
import { DATA_STORIES, DataStory, StoryTheme } from '../data/portfolioData';

type ThemeFilter = 'All Stories' | StoryTheme;
type ViewMode = 'index' | 'constellation';

const THEME_FILTERS: ThemeFilter[] = [
  'All Stories',
  'Smart Hardware',
  'AI Assistants',
  'Data & NLP',
  'Everyday Apps',
];

interface SelectedWorksProps {
  onSelectStory: (story: DataStory) => void;
}

const DarkCoverVisual: React.FC<{ story: DataStory }> = ({ story }) => {
  const accent = story.accentHex;

  return (
    <div className="flex h-36 w-full items-center justify-center bg-[#141821] px-5">
      {story.visualPattern === 'bars' && (
        <svg viewBox="0 0 220 76" className="h-20 w-full" aria-hidden="true">
          {[22, 34, 28, 48, 56, 44, 62, 68].map((h, i) => (
            <g key={i}>
              <rect
                x={14 + i * 25}
                y={72 - Math.round(h * 0.55)}
                width={7}
                height={Math.round(h * 0.55)}
                rx={1.5}
                fill="rgba(255,255,255,0.18)"
              />
              <rect
                x={23 + i * 25}
                y={72 - h}
                width={7}
                height={h}
                rx={1.5}
                fill={i >= 5 ? '#60A5FA' : '#FFFFFF'}
              />
            </g>
          ))}
        </svg>
      )}

      {story.visualPattern === 'wave' && (
        <svg viewBox="0 0 220 76" className="h-20 w-full" aria-hidden="true">
          <path
            d="M 8 44 Q 42 18, 76 34 T 144 26 T 212 18 L 212 56 Q 178 48, 144 56 T 76 58 T 8 60 Z"
            fill={accent}
            fillOpacity={0.28}
          />
          <path
            d="M 8 52 Q 42 28, 76 42 T 144 38 T 212 30"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={2.2}
            strokeLinecap="round"
          />
          {[36, 98, 156, 198].map((cx, idx) => (
            <circle
              key={cx}
              cx={cx}
              cy={[37, 41, 35, 31][idx]}
              r={4}
              fill="#0E1014"
              stroke="#34D399"
              strokeWidth={2}
            />
          ))}
        </svg>
      )}

      {story.visualPattern === 'pulse' && (
        <svg viewBox="0 0 220 76" className="h-20 w-full" aria-hidden="true">
          <line x1={10} y1={54} x2={210} y2={54} stroke="rgba(255,255,255,0.16)" strokeDasharray="3 3" />
          <path
            d="M 10 54 L 54 54 L 66 18 L 78 62 L 90 36 L 104 54 L 146 54 L 158 24 L 170 60 L 182 40 L 194 54 L 210 54"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={2.2}
            strokeLinejoin="round"
            strokeLinecap="round"
          />
          <circle cx={66} cy={18} r={4.5} fill="#FBBF24" />
          <circle cx={158} cy={24} r={4.5} fill="#FBBF24" />
        </svg>
      )}

      {story.visualPattern === 'clusters' && (
        <svg viewBox="0 0 220 76" className="h-20 w-full" aria-hidden="true">
          {[
            [42, 26], [54, 34], [36, 44], [58, 22], [46, 48],
            [110, 48], [122, 40], [104, 34], [116, 26], [128, 52],
            [176, 28], [186, 38], [168, 44], [182, 20], [192, 48],
          ].map(([cx, cy], idx) => (
            <circle
              key={idx}
              cx={cx}
              cy={cy}
              r={idx % 5 === 0 ? 4.5 : 3}
              fill={idx >= 10 ? '#60A5FA' : idx >= 5 ? '#FFFFFF' : '#94A3B8'}
            />
          ))}
        </svg>
      )}

      {story.visualPattern === 'nodes' && (
        <svg viewBox="0 0 220 76" className="h-20 w-full" aria-hidden="true">
          <line x1={38} y1={38} x2={92} y2={20} stroke="rgba(255,255,255,0.28)" strokeWidth={1.5} />
          <line x1={38} y1={38} x2={92} y2={56} stroke="rgba(255,255,255,0.2)" strokeWidth={1.5} strokeDasharray="3 3" />
          <line x1={92} y1={20} x2={152} y2={38} stroke="#A78BFA" strokeWidth={2.2} />
          <line x1={92} y1={56} x2={152} y2={38} stroke="rgba(255,255,255,0.28)" strokeWidth={1.5} />
          <line x1={152} y1={38} x2={192} y2={24} stroke="#FFFFFF" strokeWidth={1.8} />
          {[
            { x: 38, y: 38, dashed: false, active: false },
            { x: 92, y: 20, dashed: false, active: true },
            { x: 92, y: 56, dashed: true, active: false },
            { x: 152, y: 38, dashed: false, active: true },
            { x: 192, y: 24, dashed: false, active: false },
          ].map((n, idx) => (
            <circle
              key={idx}
              cx={n.x}
              cy={n.y}
              r={6}
              fill="#0E1014"
              stroke={n.active ? '#A78BFA' : '#FFFFFF'}
              strokeWidth={2}
              strokeDasharray={n.dashed ? '2 2' : undefined}
            />
          ))}
        </svg>
      )}

      {story.visualPattern === 'shield' && (
        <svg viewBox="0 0 220 76" className="h-20 w-full" aria-hidden="true">
          {[18, 42, 66, 90, 114, 138, 162, 186].map((x, idx) => {
            const y = [16, 18, 22, 28, 35, 44, 53, 62][idx];
            return (
              <g key={x}>
                <line
                  x1={x}
                  y1={64}
                  x2={x}
                  y2={y}
                  stroke={idx >= 5 ? '#34D399' : 'rgba(255,255,255,0.25)'}
                  strokeWidth={2}
                />
                <circle
                  cx={x}
                  cy={y}
                  r={4}
                  fill={idx >= 5 ? '#34D399' : '#0E1014'}
                  stroke={idx >= 5 ? '#34D399' : '#FFFFFF'}
                  strokeWidth={1.8}
                />
              </g>
            );
          })}
        </svg>
      )}
    </div>
  );
};

export const SelectedWorks: React.FC<SelectedWorksProps> = ({ onSelectStory }) => {
  const [themeFilter, setThemeFilter] = useState<ThemeFilter>('All Stories');
  const [viewMode, setViewMode] = useState<ViewMode>('index');
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [cursorPos, setCursorPos] = useState<{ x: number; y: number; tilt: number }>({
    x: 0,
    y: 0,
    tilt: 0,
  });
  const [constellationSpot, setConstellationSpot] = useState<{ x: number; y: number } | null>(null);
  const indexContainerRef = useRef<HTMLDivElement | null>(null);

  const filteredStories = useMemo(() => {
    if (themeFilter === 'All Stories') return DATA_STORIES;
    return DATA_STORIES.filter((s) => s.theme === themeFilter);
  }, [themeFilter]);

  const hoveredStory = useMemo(
    () => DATA_STORIES.find((s) => s.id === hoveredId) ?? null,
    [hoveredId]
  );

  const visibleLinks = useMemo(() => {
    const visibleSet = new Set(filteredStories.map((s) => s.id));
    const seen = new Set<string>();
    const links: { from: DataStory; to: DataStory; key: string }[] = [];

    for (const story of filteredStories) {
      for (const targetId of story.connectedIds) {
        if (!visibleSet.has(targetId)) continue;
        const pairKey = [story.id, targetId].sort().join('--');
        if (seen.has(pairKey)) continue;
        const target = filteredStories.find((s) => s.id === targetId);
        if (target) {
          seen.add(pairKey);
          links.push({ from: story, to: target, key: pairKey });
        }
      }
    }
    return links;
  }, [filteredStories]);

  const handleIndexMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = indexContainerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const relX = e.clientX - rect.left;
    const relY = e.clientY - rect.top;
    // Keep floating cover plate gracefully in the open center-right lane so titles stay legible
    const minLaneX = Math.min(rect.width - 330, Math.max(420, rect.width * 0.46));
    const clampedX = Math.max(minLaneX, Math.min(rect.width - 320, relX + 56));
    const clampedY = Math.max(12, Math.min(rect.height - 230, relY - 105));
    const tilt = ((relX / rect.width) - 0.5) * 4;
    setCursorPos({ x: clampedX, y: clampedY, tilt });
  };

  return (
    <section id="stories" className="border-t border-[#E4E4E0] pt-20 pb-20 lg:pt-28 lg:pb-28">
      <div className="mx-auto max-w-[1240px] px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#69707D]">
              Real-World Proof
            </p>
            <h2
              className="mt-3 font-display text-3xl font-normal tracking-tight text-[#111318] sm:text-5xl sm:leading-[1.06]"
              style={{ textWrap: 'balance' }}
            >
              Five builds where data <span className="italic text-[#1D4ED8]">made the difference.</span>
            </h2>
          </div>

          {/* Unboxed minimal view mode switcher */}
          <div
            className="inline-flex items-center gap-1 self-start rounded-full border border-[#DFDFDA] bg-white/70 p-1 lg:self-auto"
            role="group"
            aria-label="Choose how to explore real-world data stories"
          >
            <button
              type="button"
              onClick={() => setViewMode('index')}
              aria-pressed={viewMode === 'index'}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] ${
                viewMode === 'index'
                  ? 'bg-[#111318] text-white'
                  : 'text-[#4B5262] hover:text-[#111318]'
              }`}
            >
              <Rows3 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Story Index</span>
            </button>

            <button
              type="button"
              onClick={() => setViewMode('constellation')}
              aria-pressed={viewMode === 'constellation'}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] ${
                viewMode === 'constellation'
                  ? 'bg-[#111318] text-white'
                  : 'text-[#4B5262] hover:text-[#111318]'
              }`}
            >
              <Compass className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Impact Constellation</span>
            </button>
          </div>
        </div>

        {/* Hairline Theme Filter Strip */}
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 pb-5">
          <div
            className="flex flex-wrap items-center gap-2"
            role="tablist"
            aria-label="Filter stories by real-world theme"
          >
            {THEME_FILTERS.map((theme) => {
              const active = themeFilter === theme;
              return (
                <button
                  key={theme}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setThemeFilter(theme)}
                  className={`rounded-full border px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] ${
                    active
                      ? 'border-[#111318] bg-[#111318] text-white'
                      : 'border-transparent text-[#4B5262] hover:border-[#DFDFDA] hover:text-[#111318]'
                  }`}
                >
                  {theme}
                </button>
              );
            })}
          </div>

          <p className="font-mono text-xs tabular-nums text-[#69707D]" data-testid="works-count">
            {filteredStories.length} of {DATA_STORIES.length} · Hover to preview · Click to test
          </p>
        </div>
      </div>

      {/* Mode 1: Unboxed Cursor-Reactive Editorial Index (Zero Boxed Cards!) */}
      {viewMode === 'index' ? (
        <div className="mx-auto max-w-[1240px] px-6 lg:px-8">
          <div
            ref={indexContainerRef}
            key={`index-${themeFilter}`}
            onMouseMove={handleIndexMouseMove}
            onMouseLeave={() => setHoveredId(null)}
            className="animate-monograph-enter relative divide-y divide-[#DFDFDA] border-y border-[#DFDFDA]"
            data-testid="story-gallery"
          >
            {filteredStories.map((story) => {
              const isHovered = hoveredId === story.id;
              return (
                <button
                  key={story.id}
                  type="button"
                  onClick={() => onSelectStory(story)}
                  onMouseEnter={() => setHoveredId(story.id)}
                  onFocus={() => setHoveredId(story.id)}
                  onBlur={() => setHoveredId(null)}
                  className="group relative grid w-full grid-cols-12 items-center gap-4 py-7 text-left transition-colors duration-200 hover:bg-[#EFEFE9]/65 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] sm:py-8"
                >
                  {/* Number */}
                  <span className="col-span-2 font-mono text-xs text-[#69707D] sm:col-span-1">
                    {story.number}
                  </span>

                  {/* Sculptural Shifting Title */}
                  <div className="col-span-10 sm:col-span-6 lg:col-span-6">
                    <h3 className="font-display text-2xl font-normal tracking-tight text-[#111318] transition-all duration-200 ease-out group-hover:translate-x-2 group-hover:text-[#1D4ED8] sm:text-3xl">
                      {story.title}
                    </h3>
                    <p className="mt-1.5 text-xs text-[#69707D] lg:hidden">
                      {story.metricCaption}
                    </p>
                  </div>

                  {/* Theme + Year */}
                  <div className="hidden text-xs text-[#69707D] sm:col-span-2 sm:block lg:col-span-2">
                    <div>{story.theme}</div>
                    <div className="mt-0.5 font-mono text-[11px]">{story.year}</div>
                  </div>

                  {/* Big Impact Metric + Arrow */}
                  <div className="col-span-12 flex items-center justify-between gap-4 pl-0 sm:col-span-3 sm:justify-end sm:pl-0 lg:col-span-3">
                    <div className="text-left sm:text-right">
                      <div
                        className={`font-mono text-2xl font-medium tracking-tight tabular-nums transition-colors sm:text-3xl ${
                          isHovered ? 'text-[#1D4ED8]' : 'text-[#111318]'
                        }`}
                      >
                        {story.headlineMetric}
                      </div>
                      <div className="hidden text-[11px] text-[#69707D] xl:block">
                        {story.shortTitle}
                      </div>
                    </div>

                    <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#DFDFDA] text-[#111318] transition-all duration-200 group-hover:border-[#1D4ED8] group-hover:bg-[#1D4ED8] group-hover:text-white">
                      <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" aria-hidden="true" />
                    </span>
                  </div>
                </button>
              );
            })}

            {/* Cursor-Following Floating Visual Cover Plate (Desktop Over-Cover Transition) */}
            <div
              aria-hidden="true"
              data-testid="cursor-cover-preview"
              style={{
                transform: `translate3d(${cursorPos.x}px, ${cursorPos.y}px, 0) rotate(${cursorPos.tilt.toFixed(2)}deg)`,
                opacity: hoveredStory ? 1 : 0,
              }}
              className="pointer-events-none absolute top-0 left-0 z-20 hidden w-[300px] overflow-hidden rounded-xl border border-white/15 bg-[#0E1014] text-white shadow-[0_28px_70px_rgba(14,16,20,0.34)] transition-[opacity,transform] duration-150 ease-out lg:block"
            >
              {hoveredStory && (
                <>
                  <DarkCoverVisual story={hoveredStory} />
                  <div className="border-t border-white/10 px-4 py-3.5">
                    <div className="flex items-center justify-between font-mono text-[11px] text-[#93C5FD]">
                      <span>{hoveredStory.theme}</span>
                      <span>{hoveredStory.headlineMetric}</span>
                    </div>
                    <p className="mt-1.5 text-xs leading-snug text-white/80">
                      {hoveredStory.metricCaption}
                    </p>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      ) : (
        /* Mode 2: Full-Bleed Edge-to-Edge Obsidian Constellation Band (Unboxed!) */
        <div
          key={`constellation-${themeFilter}`}
          onMouseMove={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            setConstellationSpot({ x: e.clientX - rect.left, y: e.clientY - rect.top });
          }}
          onMouseLeave={() => {
            setConstellationSpot(null);
            setHoveredId(null);
          }}
          className="animate-monograph-enter relative mt-2 w-full overflow-hidden border-y border-white/10 bg-[#0E1014] text-white"
          data-testid="impact-constellation"
        >
          {/* Cursor-following studio spotlight */}
          {constellationSpot && (
            <div
              aria-hidden="true"
              style={{
                background: `radial-gradient(320px circle at ${constellationSpot.x}px ${constellationSpot.y}px, rgba(59,130,246,0.14), transparent 72%)`,
              }}
              className="pointer-events-none absolute inset-0"
            />
          )}

          {/* Top status line */}
          <div className="relative z-10 mx-auto flex max-w-[1240px] flex-wrap items-center justify-between gap-3 border-b border-white/10 px-6 py-4 lg:px-8">
            <div className="flex items-center gap-2 font-mono text-xs text-white/70">
              <span className="text-white">Impact Constellation</span>
              <span aria-hidden="true">·</span>
              <span>Hover any node to reveal connections</span>
            </div>
            <div className="text-xs text-[#93C5FD]">
              {hoveredStory ? (
                <span>“{hoveredStory.takeawayLesson}”</span>
              ) : (
                <span className="text-white/50">Click a node to open its live dial</span>
              )}
            </div>
          </div>

          {/* Open Constellation Field */}
          <div className="relative mx-auto h-[500px] max-w-[1240px] px-6 lg:px-8">
            <svg
              viewBox="0 0 1000 500"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-0 h-full w-full"
              aria-hidden="true"
            >
              {[250, 500, 750].map((gx) => (
                <line key={`gx-${gx}`} x1={gx} y1={0} x2={gx} y2={500} stroke="rgba(255,255,255,0.06)" />
              ))}
              {[125, 250, 375].map((gy) => (
                <line key={`gy-${gy}`} x1={0} y1={gy} x2={1000} y2={gy} stroke="rgba(255,255,255,0.06)" />
              ))}

              {visibleLinks.map(({ from, to, key }) => {
                const x1 = 100 + from.constellation.x * 800;
                const y1 = 435 - from.constellation.y * 370;
                const x2 = 100 + to.constellation.x * 800;
                const y2 = 435 - to.constellation.y * 370;
                const connected = hoveredId === from.id || hoveredId === to.id;
                return (
                  <line
                    key={key}
                    x1={x1}
                    y1={y1}
                    x2={x2}
                    y2={y2}
                    stroke={connected ? '#60A5FA' : 'rgba(255,255,255,0.22)'}
                    strokeWidth={connected ? 2 : 1}
                    strokeDasharray={connected ? undefined : '4 4'}
                    strokeOpacity={hoveredId && !connected ? 0.2 : 0.95}
                  />
                );
              })}
            </svg>

            <span className="pointer-events-none absolute top-4 left-1/2 -translate-x-1/2 font-mono text-[11px] text-white/45">
              ↑ Faster Decisions
            </span>
            <span className="pointer-events-none absolute bottom-4 left-1/2 -translate-x-1/2 font-mono text-[11px] text-white/45">
              ↓ Early Warnings
            </span>
            <span className="pointer-events-none absolute top-1/2 left-6 -translate-y-1/2 font-mono text-[11px] text-white/45">
              ← Detective Work
            </span>
            <span className="pointer-events-none absolute top-1/2 right-6 -translate-y-1/2 font-mono text-[11px] text-white/45">
              Global Scale →
            </span>

            {filteredStories.map((story) => {
              const leftPct = 10 + story.constellation.x * 80;
              const topPct = 87 - story.constellation.y * 74;
              const isActive = hoveredId === story.id;
              const isConnected =
                hoveredStory !== null &&
                (hoveredStory.connectedIds.includes(story.id) ||
                  story.connectedIds.includes(hoveredStory.id));
              const isDimmed = hoveredId !== null && !isActive && !isConnected;

              return (
                <button
                  key={story.id}
                  type="button"
                  onClick={() => onSelectStory(story)}
                  onMouseEnter={() => setHoveredId(story.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onFocus={() => setHoveredId(story.id)}
                  onBlur={() => setHoveredId(null)}
                  style={{ left: `${leftPct}%`, top: `${topPct}%` }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 rounded-full border px-4 py-2.5 text-left transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#60A5FA] ${
                    isDimmed ? 'opacity-30' : 'opacity-100'
                  } ${
                    isActive
                      ? 'z-20 scale-[1.08] border-white bg-white text-[#0E1014]'
                      : isConnected
                        ? 'z-10 border-[#60A5FA] bg-[#161B26] text-white'
                        : 'z-10 border-white/20 bg-[#141720]/90 text-white hover:border-white/55'
                  }`}
                >
                  <div className="flex items-center gap-2 font-mono text-[11px] whitespace-nowrap">
                    <span className={isActive ? 'text-[#1D4ED8]' : 'text-[#93C5FD]'}>
                      {story.headlineMetric}
                    </span>
                    <span aria-hidden="true" className="opacity-40">
                      ·
                    </span>
                    <span className="font-sans font-medium">{story.shortTitle}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </section>
  );
};
