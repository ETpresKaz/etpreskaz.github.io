/** Shared animation settings for Motion components. Keep durations within 150–500ms. */
export const motionConfig = {
  duration: { fast: 0.15, base: 0.25, slow: 0.45 },
  ease: { out: [0.22, 1, 0.36, 1] as const, inOut: [0.65, 0, 0.35, 1] as const },
};

export const loadMotionFeatures = () => import('./motion-features').then((mod) => mod.default);
