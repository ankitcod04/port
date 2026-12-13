import test from 'node:test';
import assert from 'node:assert/strict';
import {
  FIT_DATASETS,
  computePatternStudioNodes,
  evaluateUserLineFit,
  generateAnomalyRound,
  generateSignalRound,
} from './dataGames.ts';

test('generateSignalRound produces bounded points for both real patterns and random noise', () => {
  const realRound = generateSignalRound(0);
  const noiseRound = generateSignalRound(1);

  assert.equal(realRound.isRealPattern, true);
  assert.equal(noiseRound.isRealPattern, false);
  assert.equal(realRound.points.length, 34);
  assert.equal(noiseRound.points.length, 34);

  for (const pt of [...realRound.points, ...noiseRound.points]) {
    assert.ok(pt.x >= 0 && pt.x <= 1);
    assert.ok(pt.y >= 0.05 && pt.y <= 0.95);
    assert.ok(pt.trueY >= 0.05 && pt.trueY <= 0.95);
  }
});

test('evaluateUserLineFit awards 100% to exact OLS fit and penalizes poor lines', () => {
  const pts = FIT_DATASETS[0].points;
  const baseline = evaluateUserLineFit(pts, 0, 0.5);
  const exact = evaluateUserLineFit(pts, baseline.optimalSlope, baseline.optimalIntercept);
  const inverted = evaluateUserLineFit(pts, -baseline.optimalSlope, 0.9);

  assert.equal(exact.accuracyPct, 100);
  assert.ok(exact.optimalMse <= baseline.userMse);
  assert.ok(inverted.accuracyPct < 45, `Expected poor inverted line < 45%, got ${inverted.accuracyPct}%`);
});

test('generateAnomalyRound creates exactly one anomaly tile with 24 bounded samples each', () => {
  for (let level = 1; level <= 3; level++) {
    const round = generateAnomalyRound(level, 2);
    assert.equal(round.tiles.length, 12);
    const anomalies = round.tiles.filter((t) => t.isAnomaly);
    assert.equal(anomalies.length, 1);
    assert.equal(anomalies[0].index, round.anomalyIndex);
    for (const tile of round.tiles) {
      assert.equal(tile.samples.length, 24);
      for (const s of tile.samples) {
        assert.ok(s >= 0 && s <= 1);
      }
    }
  }
});

test('computePatternStudioNodes returns bounded coordinates for all 4 universal data patterns', () => {
  for (const mode of ['wave', 'orbit', 'network', 'spiral'] as const) {
    const nodes = computePatternStudioNodes(mode, 140);
    assert.equal(nodes.length, 140);
    for (const n of nodes) {
      assert.ok(n.x >= 0 && n.x <= 1);
      assert.ok(n.y >= 0 && n.y <= 1);
    }
  }
});
