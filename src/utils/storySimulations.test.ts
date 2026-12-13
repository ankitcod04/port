import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeParticleTargets,
  sampleTimelineProbe,
  simulateCafeForecast,
  simulateCautionDial,
  simulateSafetyBuffer,
  validateContactForm,
} from './storySimulations';

test('sampleTimelineProbe distinguishes past history from future forecast with calibrated confidence', () => {
  const past = sampleTimelineProbe(0.25);
  const future = sampleTimelineProbe(0.88);
  assert.equal(past.isFuture, false);
  assert.equal(future.isFuture, true);
  assert.ok(past.confidencePct > future.confidencePct);
  assert.ok(future.confidencePct >= 80);
});

test('computeParticleTargets generates bounded coordinates across all 3 hero modes', () => {
  for (const mode of ['chaos', 'clusters', 'forecast'] as const) {
    const pts = computeParticleTargets(mode, 120);
    assert.equal(pts.length, 120);
    for (const p of pts) {
      assert.ok(p.x >= 0.05 && p.x <= 0.95);
      assert.ok(p.y >= 0.08 && p.y <= 0.92);
    }
  }

  // In forecast mode, x progresses smoothly from left to right
  const wave = computeParticleTargets('forecast', 50);
  assert.ok(wave[0].x < wave[25].x && wave[25].x < wave[49].x);
});

test('simulateCafeForecast increases demand for sunny weekend concerts and reduces waste on rainy Tuesdays', () => {
  const rainyQuiet = simulateCafeForecast({
    weather: 'rainy',
    day: 'tuesday',
    concertNearby: false,
  });
  const sunnyConcert = simulateCafeForecast({
    weather: 'sunny',
    day: 'weekend',
    concertNearby: true,
  });

  assert.ok(sunnyConcert.predictedCups > rainyQuiet.predictedCups * 2);
  assert.ok(rainyQuiet.wastedWithoutData > 0);
  assert.ok(sunnyConcert.missedWithoutData > 0);
  assert.equal(sunnyConcert.hourlyDemand.length, 7);
});

test('simulateCautionDial trades caught cases against false alarms cleanly', () => {
  const aggressive = simulateCautionDial(15);
  const cautious = simulateCautionDial(85);
  assert.ok(aggressive.caughtPct > cautious.caughtPct);
  assert.ok(aggressive.falseAlarmPct > cautious.falseAlarmPct);
});

test('simulateSafetyBuffer increases reliability and reserve width together', () => {
  const lean = simulateSafetyBuffer(20);
  const stormProof = simulateSafetyBuffer(90);
  assert.ok(stormProof.reliabilityPct > lean.reliabilityPct);
  assert.ok(stormProof.bandHalfWidth > lean.bandHalfWidth);
  assert.ok(stormProof.surpriseRiskPct < lean.surpriseRiskPct);
});

test('validateContactForm flags missing fields and accepts valid messages', () => {
  const invalid = validateContactForm({ name: '', email: 'bad', topic: 'Hi', message: 'short' });
  assert.equal(invalid.valid, false);
  assert.ok(invalid.errors.name && invalid.errors.email && invalid.errors.message);

  const valid = validateContactForm({
    name: 'Maya Patel',
    email: 'maya@studio.co',
    topic: 'Product & Data Strategy',
    message: 'Loved the interactive site! Would love to chat about our upcoming launch.',
  });
  assert.equal(valid.valid, true);
});
