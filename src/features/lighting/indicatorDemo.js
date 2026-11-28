const cycle=920;

export function indicatorLevel(mode,side,segment,elapsed,reducedMotion=false) {
  if (mode!=='hazards' && mode!==(side<0?'left':'right')) return 0;
  if (reducedMotion) return 1.3;
  const phase=Math.max(elapsed,0)%cycle;
  return phase>=(segment??0)*61 && phase<520 ? 2.15 : 0;
}
