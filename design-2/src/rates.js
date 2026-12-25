// The same arithmetic the app uses, so the demo gives the app's answers:
//   rate chart: lib/features/rate_chart/domain/rate_chart_generator.dart
//   lacto:      lib/features/milk_collection/domain/lacto_calculator.dart
// Everything is counted in tenths to keep clear of floating point drift.

// SAMPLE rates. Every dairy enters its own.
export const charts = {
  cow: {
    base: { fat: 35, snf: 85, rate: 38.5 },
    fat: { from: 25, to: 50, slabs: [[25, 50, 0.3]] },
    snf: { from: 78, to: 92, slabs: [[78, 84, 0.3], [85, 92, 0.1]] },
    start: { litres: 12.5, fat: 38, snf: 86 },
  },
  buffalo: {
    base: { fat: 60, snf: 90, rate: 52 },
    fat: { from: 50, to: 80, slabs: [[50, 80, 0.6]] },
    snf: { from: 84, to: 96, slabs: [[84, 89, 0.3], [90, 96, 0.1]] },
    start: { litres: 8, fat: 65, snf: 90 },
  },
}

const diffAt = (slabs, v) => slabs.find(([a, b]) => v >= a && v <= b)?.[2] ?? 0

function delta(slabs, base, target) {
  let total = 0
  if (target > base) for (let v = base + 1; v <= target; v++) total += diffAt(slabs, v)
  else for (let v = target; v < base; v++) total -= diffAt(slabs, v)
  return total
}

export function rateAt(chart, fat, snf) {
  const { base } = chart
  const rate = base.rate + delta(chart.fat.slabs, base.fat, fat) + delta(chart.snf.slabs, base.snf, snf)
  return Math.round(Math.max(0, rate) * 100) / 100
}

export function lacto(fat, snf) {
  const clr = 4 * (snf / 10 - 0.21 * (fat / 10) - 0.36)
  return clr > 0 ? Math.round(clr * 10) / 10 : null
}
