// Bar colour for the share of trees with 30+ years left
export function gradeColour(percent) {
  if (percent >= 80) return '--c-a'
  if (percent >= 70) return '--c-b'
  if (percent >= 60) return '--c-c'
  if (percent >= 50) return '--c-d'
  return '--c-e'
}
