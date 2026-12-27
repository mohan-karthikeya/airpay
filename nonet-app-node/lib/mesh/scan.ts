/**
 * Decides when to restart the Bluetooth scan.
 *
 * Android can stop delivering results without any error. After about 30 minutes
 * of continuous scanning it downgrades the scan, and a scan that starts while
 * Location is off fails and does not recover. Restarting fixes both. Android also
 * ignores apps that start more than 5 scans in 30 seconds, so do not restart often.
 */

/** How often to call shouldRestartScan. This also limits how often we restart. */
export const SCAN_CHECK_MS = 15_000;
/** Restart when no packet has been heard for this long. */
export const SCAN_QUIET_MS = 30_000;
/** Restart even a working scan after this long, before Android downgrades it. */
export const SCAN_MAX_AGE_MS = 10 * 60_000;

export interface ScanState {
  startedAt: number;
  /** When the last mesh packet arrived, or null if none has. */
  heardAt: number | null;
  failed: boolean;
}

export function shouldRestartScan({ startedAt, heardAt, failed }: ScanState, now: number): boolean {
  if (failed) return true;
  if (now - startedAt >= SCAN_MAX_AGE_MS) return true;
  return now - Math.max(startedAt, heardAt ?? 0) >= SCAN_QUIET_MS;
}
