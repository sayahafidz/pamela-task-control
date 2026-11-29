import { ref, watch } from 'vue';

/**
 * Smoothly tween numeric values for KPI counters when metrics or POV change.
 */
export function useAnimatedNumber(sourceGetter, duration = 420, decimals = 0) {
  const initial = sourceGetter();
  const display = ref(initial);
  let rafId = null;

  watch(sourceGetter, (nextVal) => {
    if (rafId !== null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(rafId);
      rafId = null;
    }

    if (nextVal === null || nextVal === undefined || Number.isNaN(Number(nextVal))) {
      display.value = nextVal;
      return;
    }

    const startVal =
      display.value === null || display.value === undefined || Number.isNaN(Number(display.value))
        ? 0
        : Number(display.value);
    const targetVal = Number(nextVal);

    if (startVal === targetVal || typeof requestAnimationFrame !== 'function') {
      display.value = targetVal;
      return;
    }

    const startTime = performance.now();
    const factor = 10 ** decimals;

    const tick = (now) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      // easeOutCubic
      const eased = 1 - (1 - t) ** 3;
      const current = startVal + (targetVal - startVal) * eased;
      display.value = Math.round(current * factor) / factor;
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        display.value = targetVal;
        rafId = null;
      }
    };

    rafId = requestAnimationFrame(tick);
  });

  return display;
}
