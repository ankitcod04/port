export type HeroStageMode = 'chaos' | 'clusters' | 'forecast';

export interface ParticleTarget {
  x: number; // normalized [0.06, 0.94]
  y: number; // normalized [0.1, 0.9]
  group: 0 | 1 | 2;
  radius: number;
}

export type WeatherOption = 'sunny' | 'cloudy' | 'rainy';
export type DayOption = 'tuesday' | 'friday' | 'weekend';

export interface CafeInputs {
  weather: WeatherOption;
  day: DayOption;
  concertNearby: boolean;
}

export interface CafeForecastResult {
  predictedCups: number;
  recommendedPastries: number;
  naiveGuessPastries: number;
  wastedWithoutData: number;
  missedWithoutData: number;
  dailySavingsUsd: number;
  staffNeeded: number;
  hourlyDemand: { hour: string; cups: number }[];
  headline: string;
  explanation: string;
}

export type StorySimMode = 'caution' | 'buffer';

export interface CautionSimResult {
  setting: number; // 0..100
  caughtPct: number;
  falseAlarmPct: number;
  impactScore: number;
  stanceLabel: string;
  plainNote: string;
}

export interface BufferSimResult {
  setting: number; // 0..100
  reliabilityPct: number;
  extraReservePct: number;
  surpriseRiskPct: number;
  bandHalfWidth: number;
  stanceLabel: string;
  plainNote: string;
}

export interface ContactFormInput {
  name: string;
  email: string;
  topic: string;
  message: string;
}

export interface ContactValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof ContactFormInput, string>>;
}

/**
 * Deterministic pseudo-random helper in [0, 1) so particle arrangements are rich yet reproducible.
 */
function seededUnit(seed: number): number {
  const x = Math.sin(seed * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Normalized wave centerline for the Predict Tomorrow stage so both particle targets
 * and the interactive cursor scanner share the exact same curve.
 */
export function forecastWaveY(t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  return 0.54 - 0.22 * Math.sin(clamped * Math.PI * 1.65 - 0.45) - 0.1 * (clamped - 0.5);
}

/**
 * Computes live plain-English readout at normalized horizontal cursor position xNorm in [0, 1]
 * on the Predict Tomorrow timeline.
 */
export function sampleTimelineProbe(xNorm: number): {
  horizonLabel: string;
  changePct: number;
  confidencePct: number;
  isFuture: boolean;
} {
  const t = Math.max(0, Math.min(1, (xNorm - 0.08) / 0.84));
  const y = forecastWaveY(t);
  // Higher on canvas (smaller y) = stronger demand surge
  const changePct = Math.round((0.54 - y) * 145);
  const isFuture = xNorm >= 0.64;
  const confidencePct = isFuture ? Math.round(96 - ((xNorm - 0.64) / 0.36) * 14) : 99;
  const dayOffset = Math.round((t - 0.66) * 10);
  const horizonLabel =
    dayOffset < 0
      ? `${Math.abs(dayOffset)}d ago`
      : dayOffset === 0
        ? 'Today'
        : `In +${dayOffset}d`;

  return { horizonLabel, changePct, confidencePct, isFuture };
}

/**
 * Generates target positions for the interactive 3-stage Hero canvas:
 * 1) 'chaos': raw unorganized breadcrumbs scattered across the canvas
 * 2) 'clusters': 3 distinct behavioral groups discovered by a data scientist
 * 3) 'forecast': ordered temporal wave projecting tomorrow's trend
 */
export function computeParticleTargets(
  mode: HeroStageMode,
  count = 200,
  shuffleSalt = 0
): ParticleTarget[] {
  const targets: ParticleTarget[] = [];

  const clusterCenters: [number, number][] = [
    [0.24, 0.36],
    [0.52, 0.65],
    [0.78, 0.38],
  ];

  for (let i = 0; i < count; i++) {
    const group = (i % 3) as 0 | 1 | 2;
    const u1 = seededUnit(i * 1.73 + 11 + shuffleSalt * 37);
    const u2 = seededUnit(i * 2.91 + 29 + shuffleSalt * 53);
    const u3 = seededUnit(i * 4.17 + 7);
    const radius = 2.2 + u3 * 2.8;

    if (mode === 'chaos') {
      targets.push({
        x: 0.06 + u1 * 0.88,
        y: 0.14 + u2 * 0.72,
        group,
        radius,
      });
    } else if (mode === 'clusters') {
      const [cx, cy] = clusterCenters[group];
      const angle = u1 * Math.PI * 2;
      const dist = Math.sqrt(u2) * 0.125;
      targets.push({
        x: Math.max(0.08, Math.min(0.92, cx + Math.cos(angle) * dist * 1.2)),
        y: Math.max(0.16, Math.min(0.84, cy + Math.sin(angle) * dist * 1.15)),
        group,
        radius,
      });
    } else {
      const t = i / (count - 1);
      const x = 0.08 + t * 0.84;
      const waveY = forecastWaveY(t);
      const spread = (u2 - 0.5) * (0.04 + t * 0.1);
      targets.push({
        x,
        y: Math.max(0.14, Math.min(0.86, waveY + spread)),
        group,
        radius,
      });
    }
  }

  return targets;
}

/**
 * Interactive "What Is Data?" everyday café demand simulator.
 * Shows how simple everyday clues (weather, day of week, nearby concert) replace guesswork.
 */
export function simulateCafeForecast(inputs: CafeInputs): CafeForecastResult {
  const baseCups = 165;
  const weatherMultiplier: Record<WeatherOption, number> = {
    sunny: 1.18,
    cloudy: 1.0,
    rainy: 0.78,
  };
  const dayMultiplier: Record<DayOption, number> = {
    tuesday: 0.86,
    friday: 1.14,
    weekend: 1.34,
  };
  const concertBoost = inputs.concertNearby ? 1.32 : 1.0;

  const predictedCups = Math.round(
    baseCups * weatherMultiplier[inputs.weather] * dayMultiplier[inputs.day] * concertBoost
  );
  const recommendedPastries = Math.round(predictedCups * 0.68);

  // A shop owner without data typically bakes the same flat average every morning (135 pastries)
  const naiveGuessPastries = 135;
  const diff = recommendedPastries - naiveGuessPastries;
  const wastedWithoutData = diff < 0 ? Math.abs(diff) : 0;
  const missedWithoutData = diff > 0 ? diff : 0;

  // Each wasted pastry costs $3.20; each missed sale loses $5.50 in margin
  const dailySavingsUsd = Math.round(wastedWithoutData * 3.2 + missedWithoutData * 5.5 + 48);
  const staffNeeded = predictedCups >= 250 ? 5 : predictedCups >= 185 ? 4 : predictedCups >= 135 ? 3 : 2;

  const shapeWeights = [
    { hour: '7am', w: 0.11 },
    { hour: '9am', w: 0.22 },
    { hour: '11am', w: 0.17 },
    { hour: '1pm', w: 0.15 },
    { hour: '3pm', w: 0.14 },
    { hour: '5pm', w: inputs.concertNearby ? 0.21 : 0.12 },
    { hour: '7pm', w: inputs.concertNearby ? 0.16 : 0.09 },
  ];
  const weightSum = shapeWeights.reduce((acc, s) => acc + s.w, 0);
  const hourlyDemand = shapeWeights.map((s) => ({
    hour: s.hour,
    cups: Math.round((predictedCups * s.w) / weightSum),
  }));

  let headline = 'Right on target with zero guesswork.';
  let explanation =
    'By blending weather, day-of-week rhythm, and local events, the forecast tells you exactly how much to bake before sunrise.';

  if (missedWithoutData >= 45) {
    headline = `Big rush coming — guessing would sell out by noon.`;
    explanation = `Without data, you would miss ${missedWithoutData} hungry customers. Preparing ${recommendedPastries} pastries and ${staffNeeded} baristas captures the surge smoothly.`;
  } else if (wastedWithoutData >= 18) {
    headline = `Slower day ahead — data saves ${wastedWithoutData} pastries from the bin.`;
    explanation = `Baking the usual flat batch on a quiet rainy shift creates unnecessary food waste. Scaling down keeps margins healthy and shelves fresh.`;
  }

  return {
    predictedCups,
    recommendedPastries,
    naiveGuessPastries,
    wastedWithoutData,
    missedWithoutData,
    dailySavingsUsd,
    staffNeeded,
    hourlyDemand,
    headline,
    explanation,
  };
}

/**
 * Plain-English interactive "Caution Dial" simulator for case studies like
 * Hospital Triage, Smart Pricing, and Market Stress Warnings.
 */
export function simulateCautionDial(setting: number): CautionSimResult {
  const s = Math.max(5, Math.min(95, Math.round(setting)));
  // Higher setting = stricter / more cautious before triggering action
  const caughtPct = Math.round(97 - Math.pow(s / 100, 1.35) * 44);
  const falseAlarmPct = Math.max(2, Math.round(38 * Math.pow(1 - s / 100, 1.75)));
  // Peak balanced real-world value sits cleanly around setting 45..62
  const distFromSweetSpot = Math.abs(s - 52) / 50;
  const impactScore = Math.round(96 - distFromSweetSpot * distFromSweetSpot * 34);

  let stanceLabel = 'Balanced Sweet Spot';
  let plainNote =
    'Catches the vast majority of real opportunities while keeping false alarms low enough for teams to trust.';
  if (s < 32) {
    stanceLabel = 'Catch Everything';
    plainNote =
      'Almost nothing slips through, though teams spend extra time double-checking harmless alerts.';
  } else if (s > 70) {
    stanceLabel = 'Ultra-Selective';
    plainNote =
      'Nearly every alert is a guaranteed hit, at the cost of quietly passing over borderline cases.';
  }

  return {
    setting: s,
    caughtPct,
    falseAlarmPct,
    impactScore,
    stanceLabel,
    plainNote,
  };
}

/**
 * Plain-English interactive "Safety Buffer" simulator for case studies like
 * European Power Grid, Sensor Detective, and Solar Maintenance.
 */
export function simulateSafetyBuffer(setting: number): BufferSimResult {
  const s = Math.max(10, Math.min(95, Math.round(setting)));
  const reliabilityPct = Number((78 + (s / 95) * 20.4).toFixed(1));
  const extraReservePct = Math.round(6 + Math.pow(s / 100, 1.45) * 34);
  const surpriseRiskPct = Number(Math.max(1.2, 100 - reliabilityPct).toFixed(1));
  const bandHalfWidth = Number((0.08 + (s / 100) * 0.22).toFixed(3));

  let stanceLabel = 'Calm & Reliable';
  let plainNote =
    'Protects against sudden weather swings or surprise spikes without paying for unnecessary idle backup.';
  if (s < 38) {
    stanceLabel = 'Lean & Tight';
    plainNote =
      'Keeps daily operating costs minimal, but leaves less breathing room if an unexpected heatwave hits.';
  } else if (s > 78) {
    stanceLabel = 'Storm-Proof Cushion';
    plainNote =
      'Built for rare worst-case extremes—virtually eliminating surprises while holding a wider safety reserve.';
  }

  return {
    setting: s,
    reliabilityPct,
    extraReservePct,
    surpriseRiskPct,
    bandHalfWidth,
    stanceLabel,
    plainNote,
  };
}

export function validateContactForm(input: ContactFormInput): ContactValidationResult {
  const errors: Partial<Record<keyof ContactFormInput, string>> = {};

  if (!input.name.trim() || input.name.trim().length < 2) {
    errors.name = 'Please share your name (at least 2 characters).';
  }

  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!input.email.trim() || !emailPattern.test(input.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }

  if (!input.message.trim() || input.message.trim().length < 10) {
    errors.message = 'Write a quick note (at least 10 characters) so I know how to help.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
