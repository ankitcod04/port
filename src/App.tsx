import { useCallback, useEffect, useRef, useState } from 'react';
import { CaseStudyDossier } from './components/CaseStudyDossier';
import { ChaosToPatternStage } from './components/ChaosToPatternStage';
import { DataPatternStudio } from './components/DataPatternStudio';
import { DataStoryPlayground } from './components/DataStoryPlayground';
import { ExperienceAndContact } from './components/ExperienceAndContact';
import { FitTheCurveGame } from './components/FitTheCurveGame';
import { ProcessArchitecture } from './components/ProcessArchitecture';
import { SelectedWorks } from './components/SelectedWorks';
import { SignalOrNoiseGame } from './components/SignalOrNoiseGame';
import { DATA_STORIES, DataStory, IMPACT_HIGHLIGHTS } from './data/portfolioData';

const MARQUEE_PRIMARY = [
  '01 Raw Data',
  '02 Hidden Patterns',
  '03 Predict Tomorrow',
  '+20% Accuracy at Elevate Labs',
  '−60% Voice Agent Latency',
  'Raspberry Pi Pothole Vision',
  'LangChain Guardrails at Tutor-ology',
];

const MARQUEE_SECONDARY = [
  'Signal Over Noise',
  'Honest Uncertainty',
  'Harmonic Cycles',
  'Early Anomaly Radar',
  'Human-First Models',
  'Calm Everyday Foresight',
];

export default function App() {
  const [selectedStory, setSelectedStory] = useState<DataStory | null>(null);
  const nameInputRef = useRef<HTMLInputElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const updateProgress = () => {
      const bar = progressBarRef.current;
      if (!bar) return;
      const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
      const ratio = scrollHeight > 0 ? Math.min(1, Math.max(0, window.scrollY / scrollHeight)) : 0;
      bar.style.transform = `scaleX(${ratio})`;
    };
    updateProgress();
    window.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
    };
  }, []);

  const handleNavigateStory = useCallback((direction: 'prev' | 'next') => {
    setSelectedStory((curr) => {
      if (!curr) return null;
      const idx = DATA_STORIES.findIndex((s) => s.id === curr.id);
      if (idx === -1) return curr;
      const nextIdx =
        direction === 'next'
          ? (idx + 1) % DATA_STORIES.length
          : (idx - 1 + DATA_STORIES.length) % DATA_STORIES.length;
      return DATA_STORIES[nextIdx];
    });
  }, []);

  const handleJumpToContact = () => {
    const el = document.getElementById('contact');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
      window.setTimeout(() => nameInputRef.current?.focus(), 420);
    }
  };

  return (
    <div id="top" className="min-h-screen overflow-x-clip bg-[#F7F6F2] text-[#111318]">
      {/* Strict 3-Zone Top Bar Contract matching full-bleed Obsidian Hero Cover */}
      <header className="sticky top-0 z-40 border-b border-white/10 bg-[#0E1014]/95 text-white backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-[1240px] items-center justify-between gap-8 px-6 lg:px-8">
          {/* Zone 1: Brand Wordmark */}
          <a
            href="#top"
            className="font-display text-lg font-medium tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#60A5FA]"
          >
            Ayush Gurjar
          </a>

          {/* Zone 2: 4 clean single-line navigation links */}
          <nav
            aria-label="Primary"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-white/70"
          >
            {[
              { href: '#how-data-works', label: 'Play' },
              { href: '#patterns', label: 'Patterns' },
              { href: '#stories', label: 'Stories' },
              { href: '#about', label: 'About' },
            ].map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="relative py-1 whitespace-nowrap shrink-0 transition-colors hover:text-white after:absolute after:bottom-0 after:left-0 after:h-[1.5px] after:w-0 after:bg-[#60A5FA] after:transition-all after:duration-200 hover:after:w-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#60A5FA]"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={handleJumpToContact}
              className="rounded-full bg-white px-4 py-1.5 text-xs font-medium text-[#0E1014] whitespace-nowrap shrink-0 transition-colors hover:bg-[#60A5FA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#60A5FA]"
            >
              Say Hello
            </button>
          </div>
        </div>

        {/* Hairline scroll-linked reading progress indicator */}
        <div
          ref={progressBarRef}
          style={{ transform: 'scaleX(0)', transformOrigin: '0% 50%' }}
          className="h-[2px] w-full bg-[#60A5FA] transition-transform duration-75 ease-out"
          aria-hidden="true"
        />
      </header>

      <main>
        {/* Chapter 0: Full-Bleed Cursor-Reactive Dark Cover */}
        <ChaosToPatternStage />

        {/* Infinite Architectural Kinetic Ribbon #1 */}
        <div
          className="w-full overflow-hidden border-y border-white/10 bg-[#151922] py-4 text-white"
          aria-label="Key real-world data impact highlights"
          data-testid="infinite-marquee"
        >
          <div className="animate-marquee flex items-center">
            {[0, 1].map((trackIdx) => (
              <div
                key={trackIdx}
                aria-hidden={trackIdx === 1}
                className="flex shrink-0 items-center gap-10 pr-10"
              >
                {MARQUEE_PRIMARY.map((label) => (
                  <span
                    key={`${trackIdx}-${label}`}
                    className="inline-flex items-center gap-10 whitespace-nowrap font-mono text-xs tracking-wider uppercase text-white/80"
                  >
                    <span>{label}</span>
                    <span className="h-1 w-1 rounded-full bg-[#60A5FA]" aria-hidden="true" />
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Open Architectural Impact Numbers Strip */}
        <section className="mx-auto max-w-[1240px] px-6 py-14 lg:px-8 lg:py-16">
          <div className="grid grid-cols-2 gap-x-8 gap-y-8 lg:grid-cols-4">
            {IMPACT_HIGHLIGHTS.map((item) => (
              <div key={item.label} className="border-l border-[#DFDFDA] pl-5">
                <div className="font-mono text-3xl font-medium tracking-tight tabular-nums text-[#111318] sm:text-4xl">
                  {item.value}
                </div>
                <div className="mt-1.5 text-sm font-medium text-[#111318]">{item.label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Chapter 1: Unboxed Corner Café Interactive Sandbox */}
        <DataStoryPlayground />

        {/* Chapter 2: Full-Bleed Obsidian Game 01 — Signal or Noise? */}
        <SignalOrNoiseGame />

        {/* Chapter 3: Open Alabaster Game 02 — Draw the Best Trend Line */}
        <FitTheCurveGame />

        {/* Chapter 4: Full-Bleed Obsidian Game 03 — Anomaly Radar + Living Data Patterns */}
        <DataPatternStudio />

        {/* Dual-Direction Counter-Scrolling Infinite Pattern Band #2 */}
        <div
          className="w-full overflow-hidden border-b border-[#DFDFDA] bg-[#F7F6F2] py-5"
          aria-hidden="true"
        >
          <div className="animate-marquee-reverse flex items-center">
            {[0, 1].map((trackIdx) => (
              <div key={trackIdx} className="flex shrink-0 items-center gap-12 pr-12">
                {MARQUEE_SECONDARY.map((label) => (
                  <span
                    key={`${trackIdx}-${label}`}
                    className="inline-flex items-center gap-12 whitespace-nowrap font-display text-xl italic text-[#111318]/75 sm:text-2xl"
                  >
                    <span>{label}</span>
                    <span className="font-mono text-xs not-italic text-[#1D4ED8]">✦</span>
                  </span>
                ))}
              </div>
            ))}
          </div>
        </div>

        {/* Chapter 5: Real-World Proof — Unboxed Cursor-Hover Story Index & Constellation */}
        <SelectedWorks onSelectStory={setSelectedStory} />

        {/* Chapter 6: Interactive Architectural Process Blueprint */}
        <ProcessArchitecture />

        {/* Chapter 7: Cursor-Reactive Portrait, Minimal Bio & Unboxed Hairline Contact */}
        <ExperienceAndContact nameInputRef={nameInputRef} />
      </main>

      {/* Clean Minimalist Footer */}
      <footer className="border-t border-[#E4E4E0] bg-[#F7F6F2] py-10">
        <div className="mx-auto flex max-w-[1240px] flex-col items-start justify-between gap-4 px-6 text-xs text-[#69707D] md:flex-row md:items-center lg:px-8">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-medium text-[#111318]">Ayush Gurjar</span>
            <span aria-hidden="true">·</span>
            <span>Indore, Madhya Pradesh</span>
            <span aria-hidden="true">·</span>
            <span>© 2026</span>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <a href="#how-data-works" className="transition-colors hover:text-[#111318]">
              Play
            </a>
            <a href="#patterns" className="transition-colors hover:text-[#111318]">
              Patterns
            </a>
            <a href="#stories" className="transition-colors hover:text-[#111318]">
              Stories
            </a>
            <a href="#about" className="transition-colors hover:text-[#111318]">
              About
            </a>
            <a href="#contact" className="transition-colors hover:text-[#111318]">
              Contact
            </a>
          </div>

          <div className="text-xs text-[#69707D]">
            Crafted by{' '}
            <a
              href="mailto:ankitsoni76104@gmail.com"
              className="font-medium text-[#111318] underline decoration-[#C8C8C0] underline-offset-4 transition-colors hover:text-[#1D4ED8] hover:decoration-[#1D4ED8] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1D4ED8]"
            >
              Ankit Soni
            </a>
          </div>
        </div>
      </footer>

      {/* Interactive Story Slide-Over Drawer */}
      <CaseStudyDossier
        story={selectedStory}
        onClose={() => setSelectedStory(null)}
        onNavigate={handleNavigateStory}
      />
    </div>
  );
}
