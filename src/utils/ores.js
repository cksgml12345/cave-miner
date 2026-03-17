export const rollOre = (depth, gemBoost = 0) => {
  const weights = getOreWeights(depth, gemBoost)
  const total = weights.reduce((sum, item) => sum + item.weight, 0)
  let roll = Math.random() * total
  for (const item of weights) {
    roll -= item.weight
    if (roll <= 0) return item.key
  }
  return 'stone'
}

export const getOreWeights = (depth, gemBoost = 0) => {
  const stoneWeight = Math.max(0.2, 1.4 - depth * 0.07)
  const ironWeight = depth >= 3 ? Math.max(0.25, 1.0 - depth * 0.035) : 0.12
  const gemWeight = Math.min(0.65, 0.05 + depth * 0.035) + gemBoost
  const goldWeight = depth >= 8 ? Math.min(0.5, 0.12 + (depth - 8) * 0.025) : 0
  const crystalWeight =
    depth >= 12 ? Math.min(0.4, 0.08 + (depth - 12) * 0.02) : 0
  return [
    { key: 'stone', weight: stoneWeight },
    { key: 'iron', weight: ironWeight },
    { key: 'gem', weight: gemWeight },
    { key: 'gold', weight: goldWeight },
    { key: 'crystal', weight: crystalWeight },
  ]
}
