// 把「剩余寿命超过 30 年的树占比」换成 A 到 E 的等级。
//
// 数据集里没有树冠覆盖率这个字段，所以指标改成用寿命算，
// 这样页面上每个数字都能追溯到 City of Melbourne 的公开数据。
export function getGrade(percent) {
  if (percent >= 80) {
    return {
      letter: 'A',
      colour: '--c-a',
      label: 'secure',
      text: 'Four in five public trees here should stand for another thirty years.',
    }
  }
  if (percent >= 70) {
    return {
      letter: 'B',
      colour: '--c-b',
      label: 'mostly secure',
      text: 'Most of the canopy is young or healthy enough to outlast the decade ahead.',
    }
  }
  if (percent >= 60) {
    return {
      letter: 'C',
      colour: '--c-c',
      label: 'in transition',
      text: 'A significant share of the canopy will need replacing within thirty years.',
    }
  }
  if (percent >= 50) {
    return {
      letter: 'D',
      colour: '--c-d',
      label: 'ageing',
      text: 'Close to half the canopy is approaching the end of its useful life.',
    }
  }
  return {
    letter: 'E',
    colour: '--c-e',
    label: 'at risk',
    text: 'More than half the public trees here reach the end of their useful life within thirty years.',
  }
}
