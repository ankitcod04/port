export interface SignalPoint {
  x: number; // 0..1
  y: number; // 0..1
  trueY: number; // 0..1 underlying ground truth
}

export interface SignalRound {
  id: number;
  isRealPattern: boolean;
  patternName: string;
  insight: string;
  points: SignalPoint[];
}

export interface FitPoint {
  x: number; // 0..1
  y: number; // 0..1
}

export interface FitDataset {
  id: string;
  label: string;
  xAxis: string;
  yAxis: string;
  points: FitPoint[];
}

export interface FitEvaluation {
  userMse: number;
  optimalSlope: number;
  optimalIntercept: number;
  optimalMse: number;
  accuracyPct: number; // 0..100 comparing user line against optimal OLS fit
}

export type AnomalyKind = 'spike' | 'drift' | 'flatline';

export interface SensorWaveTile {
  index: number;
  label: string;
  isAnomaly: boolean;
  anomalyKind: AnomalyKind | null;
  samples: number[]; // 24 normalized y samples in 0..1
}

export interface AnomalyRound {
  level: number;
  anomalyIndex: number;
  anomalyKind: AnomalyKind;
  hint: string;
  tiles: SensorWaveTile[];
}

export type LivingPatternMode = 'wave' | 'orbit' | 'network' | 'spiral';

export interface PatternNode {
  x: number; // 0..1
  y: number; // 0..1
  group: 0 | 1 | 2;
  radius: number;
}

function seededRand(seed: number): () => number {
  let s = (seed * 1664525 + 1013904223) >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function clamp01(v: number): number {
  return Math.max(0.06, Math.min(0.94, v));
}

/**
 * Generates a deterministic round for the "Signal or Noise?" game.
 * Alternates thoughtfully across genuine patterns (wave, lift, step) and pure random noise.
 */
export function generateSignalRound(roundIndex: number): SignalRound {
  const rand = seededRand(roundIndex * 97 + 41);
  const presets: { isReal: boolean; kind: 'wave' | 'trend' | 'step' | 'noise'; name: string; insight: string }[] = [
    {
      isReal: true,
      kind: 'wave',
      name: 'Seasonal Rhythm',
      insight: 'A repeating cycle hides under daily jitter—just like morning traffic or energy load.',
    },
    {
      isReal: false,
      kind: 'noise',
      name: 'Pure Random Static',
      insight: 'Human eyes love inventing streaks in coin flips. Real statistics checks before acting.',
    },
    {
      isReal: true,
      kind: 'trend',
      name: 'Steady Upward Shift',
      insight: 'Small daily gains look messy up close, yet compound into an unmistakable climb.',
    },
    {
      isReal: false,
      kind: 'noise',
      name: 'Coincidental Wiggle',
      insight: 'Random fluctuations can briefly mimic a peak—without a real signal underneath.',
    },
    {
      isReal: true,
      kind: 'step',
      name: 'Regime Change',
      insight: 'Midway through, behavior permanently jumped—like launching a faster checkout flow.',
    },
  ];

  const spec = presets[Math.abs(roundIndex) % presets.length];
  const count = 34;
  const points: SignalPoint[] = [];

  for (let i = 0; i < count; i++) {
    const x = i / (count - 1);
    let trueY = 0.5;
    if (spec.kind === 'wave') {
      trueY = 0.5 + Math.sin(x * Math.PI * 2.4 + 0.4) * 0.25;
    } else if (spec.kind === 'trend') {
      trueY = 0.24 + x * 0.52;
    } else if (spec.kind === 'step') {
      trueY = x < 0.52 ? 0.33 : 0.7;
    }

    const noiseAmp = spec.isReal ? 0.13 : 0.3;
    const jitter = (rand() - 0.5) * 2 * noiseAmp;
    points.push({
      x,
      trueY: clamp01(trueY),
      y: clamp01(trueY + jitter),
    });
  }

  return {
    id: roundIndex,
    isRealPattern: spec.isReal,
    patternName: spec.name,
    insight: spec.insight,
    points,
  };
}

/**
 * Curated everyday datasets for the "Draw the Line" interactive regression game.
 */
export const FIT_DATASETS: FitDataset[] = [
  {
    id: 'cafe-heat',
    label: 'Warmth vs. Iced Coffee',
    xAxis: 'Afternoon Temperature →',
    yAxis: '↑ Iced Coffees Sold',
    points: [
      { x: 0.08, y: 0.18 }, { x: 0.14, y: 0.27 }, { x: 0.2, y: 0.22 },
      { x: 0.26, y: 0.34 }, { x: 0.31, y: 0.29 }, { x: 0.38, y: 0.42 },
      { x: 0.43, y: 0.39 }, { x: 0.49, y: 0.51 }, { x: 0.55, y: 0.46 },
      { x: 0.61, y: 0.59 }, { x: 0.66, y: 0.54 }, { x: 0.72, y: 0.68 },
      { x: 0.78, y: 0.63 }, { x: 0.84, y: 0.76 }, { x: 0.9, y: 0.79 },
      { x: 0.94, y: 0.85 },
    ],
  },
  {
    id: 'wait-time',
    label: 'Extra Nurses vs. Wait Time',
    xAxis: 'On-Duty Triage Nurses →',
    yAxis: '↑ Waiting Room Minutes',
    points: [
      { x: 0.08, y: 0.84 }, { x: 0.15, y: 0.77 }, { x: 0.21, y: 0.81 },
      { x: 0.28, y: 0.68 }, { x: 0.34, y: 0.71 }, { x: 0.4, y: 0.59 },
      { x: 0.47, y: 0.62 }, { x: 0.53, y: 0.51 }, { x: 0.6, y: 0.48 },
      { x: 0.66, y: 0.41 }, { x: 0.72, y: 0.45 }, { x: 0.78, y: 0.33 },
      { x: 0.84, y: 0.29 }, { x: 0.9, y: 0.22 }, { x: 0.94, y: 0.26 },
    ],
  },
  {
    id: 'solar-clouds',
    label: 'Clear Sky vs. Solar Output',
    xAxis: 'Sunshine Clarity →',
    yAxis: '↑ Clean Power Generated',
    points: [
      { x: 0.08, y: 0.24 }, { x: 0.14, y: 0.19 }, { x: 0.21, y: 0.32 },
      { x: 0.27, y: 0.28 }, { x: 0.33, y: 0.4 }, { x: 0.4, y: 0.36 },
      { x: 0.46, y: 0.48 }, { x: 0.52, y: 0.53 }, { x: 0.59, y: 0.49 },
      { x: 0.65, y: 0.62 }, { x: 0.71, y: 0.67 }, { x: 0.77, y: 0.64 },
      { x: 0.83, y: 0.75 }, { x: 0.89, y: 0.81 }, { x: 0.94, y: 0.78 },
    ],
  },
];

/**
 * Computes Ordinary Least Squares optimal slope & intercept and scores a user's line.
 */
export function evaluateUserLineFit(
  points: FitPoint[],
  userSlope: number,
  userIntercept: number
): FitEvaluation {
  const n = points.length;
  if (n === 0) {
    return {
      userMse: 0,
      optimalSlope: 0,
      optimalIntercept: 0.5,
      optimalMse: 0,
      accuracyPct: 100,
    };
  }

  let sumX = 0;
  let sumY = 0;
  for (const p of points) {
    sumX += p.x;
    sumY += p.y;
  }
  const meanX = sumX / n;
  const meanY = sumY / n;

  let cov = 0;
  let varX = 0;
  let totalVarY = 0;
  for (const p of points) {
    cov += (p.x - meanX) * (p.y - meanY);
    varX += (p.x - meanX) * (p.x - meanX);
    totalVarY += (p.y - meanY) * (p.y - meanY);
  }

  const optimalSlope = varX > 1e-8 ? cov / varX : 0;
  const optimalIntercept = meanY - optimalSlope * meanX;

  let optimalErrSum = 0;
  let userErrSum = 0;
  for (const p of points) {
    const optPred = optimalSlope * p.x + optimalIntercept;
    const userPred = userSlope * p.x + userIntercept;
    optimalErrSum += (p.y - optPred) * (p.y - optPred);
    userErrSum += (p.y - userPred) * (p.y - userPred);
  }

  const optimalMse = optimalErrSum / n;
  const userMse = userErrSum / n;
  const baselineMse = Math.max(0.025, totalVarY / n);

  const excessError = Math.max(0, userMse - optimalMse);
  const rawScore = 100 * Math.exp(-excessError / (baselineMse * 0.52));
  const accuracyPct = Math.max(0, Math.min(100, Math.round(rawScore)));

  return {
    userMse,
    optimalSlope,
    optimalIntercept,
    optimalMse,
    accuracyPct,
  };
}

/**
 * Generates a 12-tile sensor wall for the "Spot the Impostor" anomaly detection game.
 * 11 sensors beat in normal rhythm; exactly 1 hides a spike, drift, or flatline anomaly.
 */
export function generateAnomalyRound(level: number, seedOffset = 0): AnomalyRound {
  const rand = seededRand(level * 131 + seedOffset * 37 + 19);
  const tileCount = 12;
  const anomalyIndex = Math.floor(rand() * tileCount);
  const kinds: AnomalyKind[] = ['spike', 'drift', 'flatline'];
  const anomalyKind = kinds[(level + seedOffset) % kinds.length];

  // Higher levels make the anomaly slightly subtler (still 100% visually readable)
  const subtlety = Math.max(0.58, 1 - (level - 1) * 0.12);
  const tiles: SensorWaveTile[] = [];

  for (let idx = 0; idx < tileCount; idx++) {
    const isAnomaly = idx === anomalyIndex;
    const phase = rand() * Math.PI * 2;
    const samples: number[] = [];

    for (let s = 0; s < 24; s++) {
      const t = s / 23;
      let val = 0.5 + Math.sin(t * Math.PI * 3 + phase) * 0.22 + (rand() - 0.5) * 0.04;

      if (isAnomaly) {
        if (anomalyKind === 'spike' && (s === 11 || s === 12)) {
          val = s === 11 ? 0.5 + 0.42 * subtlety : 0.5 - 0.36 * subtlety;
        } else if (anomalyKind === 'drift') {
          val = 0.22 + t * 0.56 * subtlety + Math.sin(t * Math.PI * 3 + phase) * 0.12;
        } else if (anomalyKind === 'flatline' && s >= 8 && s <= 17) {
          val = 0.5 + (rand() - 0.5) * 0.025;
        }
      }

      samples.push(clamp01(val));
    }

    tiles.push({
      index: idx,
      label: `S-${String(idx + 1).padStart(2, '0')}`,
      isAnomaly,
      anomalyKind: isAnomaly ? anomalyKind : null,
      samples,
    });
  }

  const hint =
    anomalyKind === 'spike'
      ? 'One sensor shows a sudden sharp jolt.'
      : anomalyKind === 'drift'
        ? 'One sensor is quietly creeping upward out of rhythm.'
        : 'One sensor briefly flatlined mid-cycle.';

  return {
    level,
    anomalyIndex,
    anomalyKind,
    hint,
    tiles,
  };
}

/**
 * Generates coordinates for the 4 universal data patterns in the Pattern Studio.
 */
export function computePatternStudioNodes(mode: LivingPatternMode, count = 160): PatternNode[] {
  const nodes: PatternNode[] = [];

  for (let i = 0; i < count; i++) {
    const u = i / count;
    const group = (i % 3) as 0 | 1 | 2;
    const radius = i % 7 === 0 ? 3.8 : 2.5;

    if (mode === 'wave') {
      const lane = group - 1; // -1, 0, 1
      const x = 0.06 + u * 0.88;
      const y = 0.5 + Math.sin(u * Math.PI * 3.5 + lane * 0.9) * 0.22 + lane * 0.11;
      nodes.push({ x: clamp01(x), y: clamp01(y), group, radius });
    } else if (mode === 'orbit') {
      const ringRadius = group === 0 ? 0.14 : group === 1 ? 0.26 : 0.38;
      const angle = u * Math.PI * 2 * (group + 1.5);
      const x = 0.5 + Math.cos(angle) * ringRadius * 1.15;
      const y = 0.5 + Math.sin(angle) * ringRadius * 0.95;
      nodes.push({ x: clamp01(x), y: clamp01(y), group, radius });
    } else if (mode === 'network') {
      const hubs = [
        { cx: 0.22, cy: 0.34 },
        { cx: 0.52, cy: 0.66 },
        { cx: 0.78, cy: 0.36 },
      ];
      const hub = hubs[group];
      const angle = (i * 2.39996) % (Math.PI * 2);
      const dist = 0.03 + ((i % 19) / 19) * 0.14;
      const x = hub.cx + Math.cos(angle) * dist * 1.1;
      const y = hub.cy + Math.sin(angle) * dist * 1.1;
      nodes.push({ x: clamp01(x), y: clamp01(y), group, radius });
    } else {
      // Golden Fibonacci spiral growth pattern
      const angle = i * 2.3999632;
      const r = Math.sqrt(u) * 0.42;
      const x = 0.5 + Math.cos(angle) * r * 1.1;
      const y = 0.5 + Math.sin(angle) * r * 0.98;
      nodes.push({ x: clamp01(x), y: clamp01(y), group, radius });
    }
  }

  return nodes;
}
