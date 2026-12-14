export const NIVARO_EASE = [0.16, 1, 0.3, 1] as const;

export const NIVARO_TRANSITION = {
  fast: { duration: 0.12, ease: NIVARO_EASE },
  normal: { duration: 0.18, ease: NIVARO_EASE },
  slow: { duration: 0.26, ease: NIVARO_EASE },
} as const;
