// Bar colour for the share of trees with 30+ years left
export function gradeColour(percent) {
  if (percent >= 80) return 'bg-success'
  if (percent >= 60) return 'bg-warning'
  return 'bg-danger'
}
