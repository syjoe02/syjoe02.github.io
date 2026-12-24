// A case's score is the share of its runs that passed, so score x runs is a whole number of runs.
export function tally(score, runs) {
  const passed = Math.round(score * runs);
  const tone = passed === runs ? 'pass' : passed === 0 ? 'fail' : 'mixed';
  return { passed, runs, tone };
}
