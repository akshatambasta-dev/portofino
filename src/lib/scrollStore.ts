/**
 * Mutable scroll state updated by Lenis at 60fps without triggering React re-renders.
 * Consumed by Three.js useFrame loops and DOM telemetry bars.
 */
export interface LenisScrollState {
  scroll: number;
  limit: number;
  progress: number;
  velocity: number;
  direction: number;
  /** 0.0 inside Credentials (#proof) -> 1.0 once converged into Contact (#channel) */
  convergence: number;
}

export const scrollStore: LenisScrollState = {
  scroll: 0,
  limit: 1,
  progress: 0,
  velocity: 0,
  direction: 1,
  convergence: 0,
};
