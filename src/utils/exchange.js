import { GEM_EXCHANGE } from '../data/gameData'

export const applyGemExchange = (resources, cost) => {
  const result = { ...resources }
  let availableGems = result.gem - cost.gem
  if (availableGems <= 0) return { resources: result, gemsUsed: 0 }

  if (cost.gold > result.gold) {
    const neededGold = cost.gold - result.gold
    const maxGold = Math.floor(availableGems / GEM_EXCHANGE.gold.cost)
    const buyGold = Math.min(neededGold, maxGold)
    result.gold += buyGold
    availableGems -= buyGold * GEM_EXCHANGE.gold.cost
  }

  if (cost.crystal > result.crystal) {
    const neededCrystal = cost.crystal - result.crystal
    const maxCrystal = Math.floor(availableGems / GEM_EXCHANGE.crystal.cost)
    const buyCrystal = Math.min(neededCrystal, maxCrystal)
    result.crystal += buyCrystal
    availableGems -= buyCrystal * GEM_EXCHANGE.crystal.cost
  }

  while (
    availableGems > 0 &&
    (result.stone < cost.stone || result.iron < cost.iron)
  ) {
    result.stone += GEM_EXCHANGE.pack.stone
    result.iron += GEM_EXCHANGE.pack.iron
    availableGems -= GEM_EXCHANGE.pack.cost
  }

  result.gem = cost.gem + availableGems
  return { resources: result, gemsUsed: resources.gem - result.gem }
}
