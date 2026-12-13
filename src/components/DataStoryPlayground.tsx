import React, { useMemo, useState } from 'react';
import { Cloud, CloudRain, Music, Sun } from 'lucide-react';
import {
  DayOption,
  WeatherOption,
  simulateCafeForecast,
} from '../utils/storySimulations';

const FORMULA_STEPS = [
  {
    num: '01',
    title: 'Everyday Clues',
    short: 'Weather, weekday, and foot traffic.',
  },
  {
    num: '02',
    title: 'Hidden Rhythm',
    short: 'Past mornings expose the real curve.',
  },
  {
    num: '03',
    title: 'Calm Foresight',
    short: 'Bake right. Zero waste, zero lines.',
  },
];

export const DataStoryPlayground: React.FC = () => {
  const [weather, setWeather] = useState<WeatherOption>('sunny');
  const [day, setDay] = useState<DayOption>('friday');
  const [concertNearby, setConcertNearby] = useState<boolean>(false);
  const [hoveredHour, setHoveredHour] = useState<string | null>(null);

  const forecast = useMemo(
    () => simulateCafeForecast({ weather, day, concertNearby }),
    [weather, day, concertNearby]
  );

  const maxHourly = Math.max(44, ...forecast.hourlyDemand.map((h) => h.cups));
  const peakCups = Math.max(...forecast.hourlyDemand.map((d) => d.cups));

  // Smooth SVG spline passing across the 7 hourly peaks
  const trendPath = useMemo(() => {
    const pts = forecast.hourlyDemand.map((slot, idx) => {
      const x = ((idx + 0.5) / forecast.hourlyDemand.length) * 700;
      const pct = Math.max(14, (slot.cups / maxHourly) * 100);
      const y = 172 - (pct / 100) * 144;
      return { x, y };
    });
    if (pts.length === 0) return '';
    return pts.reduce((acc, pt, i) => {
      if (i === 0) return `M ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
      const prev = pts[i - 1];
      const cx = (prev.x + pt.x) / 2;
      return `${acc} C ${cx.toFixed(1)} ${prev.y.toFixed(1)}, ${cx.toFixed(1)} ${pt.y.toFixed(1)}, ${pt.x.toFixed(1)} ${pt.y.toFixed(1)}`;
    }, '');
  }, [forecast.hourlyDemand, maxHourly]);

  const activeSlot =
    forecast.hourlyDemand.find((h) => h.hour === hoveredHour) ??
    forecast.hourlyDemand.find((h) => h.cups === peakCups) ??
    forecast.hourlyDemand[0];

  const missOrWasteCount = Math.max(forecast.missedWithoutData, forecast.wastedWithoutData);
  const guessAccuracyPct = Math.max(22, Math.min(94, 100 - missOrWasteCount * 2));

  return (
    <section id="how-data-works" className="border-t border-[#E4E4E0] py-20 lg:py-28">
      <div className="mx-auto max-w-[1240px] px-6 lg:px-8">
        {/* Minimalist Unboxed Header + 3-Step Visual Formula */}
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-5">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[#69707D]">
              Why Data Matters
            </p>
            <h2
              className="mt-3 font-display text-3xl font-normal tracking-tight text-[#111318] sm:text-5xl sm:leading-[1.06]"
              style={{ textWrap: 'balance' }}
            >
              Guessing vs. <span className="italic text-[#1D4ED8]">knowing.</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6 border-t border-[#DFDFDA] pt-5 sm:grid-cols-3 lg:col-span-7 lg:border-t-0 lg:pt-0">
            {FORMULA_STEPS.map((step) => (
              <div key={step.num} className="border-l border-[#DFDFDA] pl-4">
                <div className="font-mono text-xs text-[#1D4ED8]">{step.num}</div>
                <div className="mt-1 text-sm font-semibold text-[#111318]">{step.title}</div>
                <div className="mt-0.5 text-xs leading-relaxed text-[#4B5262]">{step.short}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Unboxed Interactive Café Forecast Controls */}
        <div className="mt-14 flex flex-col gap-6 border-y border-[#DFDFDA] py-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-6">
            {/* Weather toggle */}
            <div className="flex items-center gap-2.5">
              <span className="font-mono text-[11px] uppercase tracking-wider text-[#69707D]">
                Weather
              </span>
              <div
                className="inline-flex items-center gap-1 rounded-full border border-[#DFDFDA] bg-white/70 p-1"
                role="group"
                aria-label="Outside weather"
              >
                {(
                  [
                    { id: 'sunny', label: 'Sunny', icon: Sun },
                    { id: 'cloudy', label: 'Cloudy', icon: Cloud },
                    { id: 'rainy', label: 'Rain', icon: CloudRain },
                  ] as const
                ).map(({ id, label, icon: Icon }) => {
                  const active = weather === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setWeather(id)}
                      aria-pressed={active}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] ${
                        active
                          ? 'bg-[#111318] text-white'
                          : 'text-[#4B5262] hover:text-[#111318]'
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Day toggle */}
            <div className="flex items-center gap-2.5">
              <span className="font-mono text-[11px] uppercase tracking-wider text-[#69707D]">
                Day
              </span>
              <div
                className="inline-flex items-center gap-1 rounded-full border border-[#DFDFDA] bg-white/70 p-1"
                role="group"
                aria-label="Day of week"
              >
                {(
                  [
                    { id: 'tuesday', label: 'Tue' },
                    { id: 'friday', label: 'Fri' },
                    { id: 'weekend', label: 'Sat' },
                  ] as const
                ).map(({ id, label }) => {
                  const active = day === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setDay(id)}
                      aria-pressed={active}
                      className={`rounded-full px-3 py-1.5 text-xs font-medium whitespace-nowrap transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] ${
                        active
                          ? 'bg-[#111318] text-white'
                          : 'text-[#4B5262] hover:text-[#111318]'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Street event toggle */}
            <button
              type="button"
              onClick={() => setConcertNearby((c) => !c)}
              aria-pressed={concertNearby}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium whitespace-nowrap transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1D4ED8] ${
                concertNearby
                  ? 'border-[#1D4ED8] bg-[#1D4ED8] text-white'
                  : 'border-[#DFDFDA] bg-transparent text-[#111318] hover:border-[#111318]'
              }`}
            >
              <Music className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>{concertNearby ? 'Concert Tonight: On' : 'Concert Tonight: Off'}</span>
            </button>
          </div>

          <div className="flex items-baseline gap-3">
            <span
              className="font-mono text-3xl font-medium tracking-tight tabular-nums text-[#111318] sm:text-4xl"
              data-testid="cafe-predicted-cups"
            >
              {forecast.predictedCups}
            </span>
            <span className="text-xs text-[#69707D]">
              cups ·{' '}
              <span className="font-medium text-[#1D4ED8]" data-testid="cafe-staff-plan">
                {forecast.staffNeeded} baristas
              </span>
            </span>
          </div>
        </div>

        {/* Open Sculptural Demand Curve + Bars (zero enclosing card box) */}
        <div className="mt-10 grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-8">
            <div className="flex items-baseline justify-between text-xs text-[#69707D]">
              <span>Corner Café · Hourly Demand Wave</span>
              <span className="font-mono tabular-nums text-[#111318]">
                {activeSlot.hour} · {activeSlot.cups} cups
              </span>
            </div>

            <div className="relative mt-5 pt-4">
              {/* Smooth peak curve overlay */}
              <svg
                viewBox="0 0 700 180"
                preserveAspectRatio="none"
                className="pointer-events-none absolute inset-x-0 top-0 h-44 w-full"
                aria-hidden="true"
              >
                <path
                  d={trendPath}
                  fill="none"
                  stroke="#1D4ED8"
                  strokeWidth={2}
                  strokeOpacity={0.55}
                  className="transition-all duration-300"
                />
              </svg>

              {/* Interactive sculptural bars */}
              <div
                className="relative grid h-48 grid-cols-7 items-end gap-3 border-b border-[#CFCFC9] pb-3 sm:gap-5"
                role="img"
                aria-label={`Hourly coffee order forecast peaking around ${peakCups} cups`}
              >
                {forecast.hourlyDemand.map((slot) => {
                  const pct = Math.max(14, Math.round((slot.cups / maxHourly) * 100));
                  const isPeak = slot.cups === peakCups;
                  const isHovered = hoveredHour === slot.hour;
                  return (
                    <div
                      key={slot.hour}
                      onMouseEnter={() => setHoveredHour(slot.hour)}
                      onMouseLeave={() => setHoveredHour(null)}
                      className="flex h-full flex-col items-center justify-end gap-2"
                    >
                      <span
                        className={`font-mono text-xs tabular-nums transition-colors ${
                          isHovered || isPeak ? 'font-medium text-[#1D4ED8]' : 'text-[#69707D]'
                        }`}
                      >
                        {slot.cups}
                      </span>
                      <div className="flex h-32 w-full items-end">
                        <div
                          style={{ height: `${pct}%` }}
                          className={`w-full rounded-t-sm transition-all duration-300 ease-out ${
                            isHovered
                              ? 'bg-[#1D4ED8]'
                              : isPeak
                                ? 'bg-[#1D4ED8]/90'
                                : 'bg-[#111318]/80'
                          }`}
                        />
                      </div>
                      <span className="font-mono text-[11px] text-[#69707D]">{slot.hour}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* High-Contrast Unboxed Visual Comparison: Guessing vs Data */}
          <div className="flex flex-col justify-between gap-7 lg:col-span-4 lg:border-l lg:border-[#DFDFDA] lg:pl-8">
            {/* Guessing meter */}
            <div>
              <div className="flex items-baseline justify-between text-xs">
                <span className="font-medium text-[#69707D]">
                  Blind Habit ({forecast.naiveGuessPastries} baked)
                </span>
                <span className="font-mono tabular-nums text-[#69707D]">{guessAccuracyPct}% fit</span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#E5E5DF]">
                <div
                  style={{ width: `${guessAccuracyPct}%` }}
                  className="h-full rounded-full bg-[#9CA3AF] transition-all duration-300"
                />
              </div>
              <div className="mt-2 text-sm font-medium text-[#111318]">
                {forecast.missedWithoutData > 0
                  ? `${forecast.missedWithoutData} empty-handed walkouts`
                  : forecast.wastedWithoutData > 0
                    ? `${forecast.wastedWithoutData} leftover croissants wasted`
                    : 'Rare lucky guess'}
              </div>
            </div>

            {/* Data Science meter */}
            <div className="border-t border-[#DFDFDA] pt-6">
              <div className="flex items-baseline justify-between text-xs">
                <span className="font-semibold text-[#1D4ED8]">
                  With Data ({forecast.recommendedPastries} baked)
                </span>
                <span className="font-mono tabular-nums text-[#1D4ED8]">97% fit</span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#E5E5DF]">
                <div className="h-full w-[97%] rounded-full bg-[#1D4ED8]" />
              </div>

              <div className="mt-4 flex items-baseline gap-2.5">
                <span
                  className="font-mono text-3xl font-medium tracking-tight tabular-nums text-[#111318]"
                  data-testid="cafe-savings"
                >
                  +${forecast.dailySavingsUsd}
                </span>
                <span className="text-xs text-[#69707D]">saved today</span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-[#4B5262]" data-testid="cafe-headline">
                {forecast.headline}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
