export function createHeadlightController() {
  let goal = 0;
  let from = 0;
  let started = 0;
  let duration = 0;

  function at(now) {
    if (!duration) return goal;
    const t = Math.max(0, Math.min(1, (now - started) / duration));
    return from + (goal - from) * t * t * (3 - 2 * t);
  }

  return {
    at,
    set(enabled, now) {
      const target = Number(enabled);
      if (target === goal) return;
      from = at(now);
      goal = target;
      duration = enabled ? 300 : 220;
      started = now;
    },
    transitioning(now) { return now < started + duration; }
  };
}
