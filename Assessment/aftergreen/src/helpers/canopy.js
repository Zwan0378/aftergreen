export function getGrade(percent) {
  if (percent >= 80) {
    return {
      letter: 'A',
      colour: '--c-a',
      ink: '--paper',
      label: 'secure',
      text: 'Four in five public trees here should stand for another thirty years.',
    }
  }
  if (percent >= 70) {
    return {
      letter: 'B',
      colour: '--c-b',
      ink: '--ink',
      label: 'mostly secure',
      text: 'Most of the canopy is young or healthy enough to outlast the decade ahead.',
    }
  }
  if (percent >= 60) {
    return {
      letter: 'C',
      colour: '--c-c',
      ink: '--ink',
      label: 'in transition',
      text: 'A significant share of the canopy will need replacing within thirty years.',
    }
  }
  if (percent >= 50) {
    return {
      letter: 'D',
      colour: '--c-d',
      ink: '--ink',
      label: 'ageing',
      text: 'Close to half the canopy is approaching the end of its useful life.',
    }
  }
  return {
    letter: 'E',
    colour: '--c-e',
    ink: '--paper',
    label: 'at risk',
    text: 'More than half the public trees here reach the end of their useful life within thirty years.',
  }
}

