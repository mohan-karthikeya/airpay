import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  SCAN_CHECK_MS, SCAN_MAX_AGE_MS, SCAN_QUIET_MS, shouldRestartScan,
} from '../../lib/mesh/scan.ts';

const START = 1_000_000;

test('a scan that hears packets is left alone', () => {
  const now = START + 5 * 60_000;
  assert.equal(shouldRestartScan({ startedAt: START, heardAt: now - 1000, failed: false }, now), false);
});

test('a scan that goes quiet is restarted, and then given time to work', () => {
  const now = START + SCAN_QUIET_MS;
  assert.equal(shouldRestartScan({ startedAt: START, heardAt: null, failed: false }, now), true);
  assert.equal(shouldRestartScan({ startedAt: now, heardAt: null, failed: false }, now + 1000), false);
});

test('a failed scan is restarted at the next check', () => {
  assert.equal(shouldRestartScan({ startedAt: START, heardAt: START, failed: true }, START + 1), true);
});

test('a working scan is still restarted before Android downgrades it', () => {
  const now = START + SCAN_MAX_AGE_MS;
  assert.equal(shouldRestartScan({ startedAt: START, heardAt: now, failed: false }, now), true);
  assert.ok(SCAN_MAX_AGE_MS < 30 * 60_000);
});

test('restarts stay under the limit of 5 scans in 30 seconds', () => {
  assert.ok(30_000 / SCAN_CHECK_MS + 1 < 5);
});
