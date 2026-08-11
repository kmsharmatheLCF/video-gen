export const PLAYBACK_SPEEDS = [
  0.25,
  0.5,
  1,
  1.5,
  2,
  4,
  8,
];

const BASE_DELAY = 500;

export function getLineDelay(speed: number): number {
  return BASE_DELAY / speed;
}

export function wait(ms: number): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}