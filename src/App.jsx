import { useMemo, useState, useEffect, useCallback, useRef } from 'react'
import './App.css'
import {
  RESOURCE_DEFS,
  SKILL_DEFS,
  ITEM_DEFS,
  ACHIEVEMENTS,
  RELIC_DEFS,
} from './data/gameData'
import { fmt } from './utils/format'
import { randomInt } from './utils/random'
import { rollOre, getOreWeights } from './utils/ores'
import { applyGemExchange } from './utils/exchange'
import TransitionOverlay from './components/TransitionOverlay'
import TopBar from './components/TopBar'
import MinePanel from './components/MinePanel'
import InventoryPanel from './components/InventoryPanel'
import StatsPanel from './components/StatsPanel'
import ShopPanel from './components/ShopPanel'
import SkillsPanel from './components/SkillsPanel'
import RelicsPanel from './components/RelicsPanel'
import AchievementsPanel from './components/AchievementsPanel'
import LogPanel from './components/LogPanel'

const STORAGE_KEY = 'cave-miner-save-v1'

function App() {
  const [depth, setDepth] = useState(1)
  const [pickaxeLevel, setPickaxeLevel] = useState(1)
  const [resources, setResources] = useState({
    stone: 0,
    iron: 0,
    gem: 0,
    gold: 0,
    crystal: 0,
  })
  const [depthProgress, setDepthProgress] = useState(0)
  const [lastDrop, setLastDrop] = useState('채굴을 시작하려면 버튼을 눌러주세요.')
  const [logs, setLogs] = useState([
    '동굴에 들어왔다. 공기는 차갑고, 횃불은 따뜻하다.',
  ])
  const [totalMined, setTotalMined] = useState(0)
  const [manualClicks, setManualClicks] = useState(0)
  const [eventsFound, setEventsFound] = useState(0)
  const [totalGems, setTotalGems] = useState(0)
  const [skills, setSkills] = useState({})
  const [relics, setRelics] = useState({})
  const [boosts, setBoosts] = useState({
    auto: 0,
    gem: 0,
    manual: 0,
  })
  const [floaters, setFloaters] = useState([])
  const [unlocked, setUnlocked] = useState([])
  const [soundOn, setSoundOn] = useState(true)
  const [shakeOn, setShakeOn] = useState(true)
  const [autoBoostBuyOn, setAutoBoostBuyOn] = useState(false)
  const [now, setNow] = useState(Date.now())
  const audioRef = useRef(null)
  const ambientRef = useRef(null)
  const [upgradePulse, setUpgradePulse] = useState(false)
  const [shake, setShake] = useState(false)
  const [particles, setParticles] = useState([])
  const [transitionText, setTransitionText] = useState('')

  const depthGoal = useMemo(() => 20 + depth * 12, [depth])
  const progressPct = Math.min(
    100,
    Math.round((depthProgress / depthGoal) * 100)
  )

  const upgradeCost = useMemo(() => {
    const base = pickaxeLevel
    return {
      stone: Math.ceil(8 * base + base ** 1.2),
      iron: Math.ceil(5 * base + base ** 1.15),
      gem: pickaxeLevel >= 3 ? Math.ceil((pickaxeLevel - 2) * 1.3) : 0,
      gold: pickaxeLevel >= 4 ? Math.ceil((pickaxeLevel - 3) * 1.8) : 0,
      crystal: pickaxeLevel >= 6 ? Math.ceil((pickaxeLevel - 5) * 1.4) : 0,
    }
  }, [pickaxeLevel])

  const canUpgrade = useMemo(() => {
    const { resources: afterExchange } = applyGemExchange(
      resources,
      upgradeCost
    )
    return (
      afterExchange.stone >= upgradeCost.stone &&
      afterExchange.iron >= upgradeCost.iron &&
      afterExchange.gem >= upgradeCost.gem &&
      afterExchange.gold >= upgradeCost.gold &&
      afterExchange.crystal >= upgradeCost.crystal
    )
  }, [resources, upgradeCost])

  const boostItems = useMemo(
    () => ({
      auto: ITEM_DEFS.find((item) => item.effect === 'auto'),
      gem: ITEM_DEFS.find((item) => item.effect === 'gem'),
      manual: ITEM_DEFS.find((item) => item.effect === 'manual'),
    }),
    []
  )

  const getSkillLevel = useCallback(
    (id) => (typeof skills[id] === 'number' ? skills[id] : skills[id] ? 1 : 0),
    [skills]
  )
  const keenEdgeLevel = getSkillLevel('keenEdge')
  const turboRigLevel = getSkillLevel('turboRig')
  const deepScannerLevel = getSkillLevel('deepScanner')
  const ironFocusLevel = getSkillLevel('ironFocus')
  const eventSenseLevel = getSkillLevel('eventSense')

  const skillBonusYield = keenEdgeLevel
  const skillAutoBoost = turboRigLevel * 120
  const skillGemBoost = deepScannerLevel * 0.08
  const skillEventBoost = eventSenseLevel * 0.03

  const relicStoneBonus = relics.forgeHeart ? 1 : 0
  const relicIronBonus = relics.forgeHeart ? 1 : 0
  const relicGemBoost = relics.abyssPrism ? 0.12 : 0
  const relicGemYield = relics.abyssPrism ? 1 : 0
  const relicAutoBoost = relics.subterraneanEngine ? 200 : 0
  const relicProgressBonus = relics.subterraneanEngine ? 1 : 0

  const milestoneTier = Math.floor(pickaxeLevel / 100)
  const milestoneYield = milestoneTier
  const milestoneProgress = milestoneTier
  const milestoneGemBoost = milestoneTier * 0.02
  const milestoneAutoBoost = milestoneTier * 80

  const autoBoostActive = boosts.auto > now
  const gemBoostActive = boosts.gem > now
  const manualBoostActive = boosts.manual > now
  const autoInterval = Math.max(
    450,
    1100 -
      skillAutoBoost -
      relicAutoBoost -
      milestoneAutoBoost -
      (autoBoostActive ? 260 : 0)
  )
  const extraManualYield = manualBoostActive ? 2 : 0
  const gemBoost =
    (gemBoostActive ? 0.2 : 0) +
    skillGemBoost +
    relicGemBoost +
    milestoneGemBoost

  const oreChances = useMemo(() => {
    const weights = getOreWeights(depth, gemBoost)
    const total = weights.reduce((sum, item) => sum + item.weight, 0)
    return weights.map((item) => ({
      key: item.key,
      pct: Math.round((item.weight / total) * 100),
    }))
  }, [depth, gemBoost])

  const progressPerMine =
    1 + Math.floor(pickaxeLevel / 2) + relicProgressBonus + milestoneProgress
  const autoDepthPerSecond = progressPerMine / (autoInterval / 1000)

  const pickaxeTier = useMemo(() => {
    if (pickaxeLevel >= 7) return 'mythic'
    if (pickaxeLevel >= 5) return 'steel'
    if (pickaxeLevel >= 3) return 'iron'
    return 'stone'
  }, [pickaxeLevel])

  const pickaxeTierInfo = useMemo(
    () => [
      {
        tier: 'stone',
        name: '돌 곡괭이',
        range: 'Lv.1-2',
        desc: '기본 채굴. 안정적인 시작.',
      },
      {
        tier: 'iron',
        name: '철 곡괭이',
        range: 'Lv.3-4',
        desc: '단단한 철로 채굴 수익 증가.',
      },
      {
        tier: 'steel',
        name: '강철 곡괭이',
        range: 'Lv.5-6',
        desc: '깊은 층에서 효율 강화.',
      },
      {
        tier: 'mythic',
        name: '심연의 곡괭이',
        range: 'Lv.7+',
        desc: '희귀 광물 수급에 유리.',
      },
    ],
    []
  )

  const pickaxeLabel = useMemo(() => {
    if (pickaxeLevel >= 7) return '심연의 곡괭이'
    if (pickaxeLevel >= 5) return '강철 곡괭이'
    if (pickaxeLevel >= 3) return '철 곡괭이'
    return '돌 곡괭이'
  }, [pickaxeLevel])

  const getAudioCtx = useCallback(() => {
    const AudioCtx = window.AudioContext || window.webkitAudioContext
    if (!AudioCtx) return null
    if (!audioRef.current) audioRef.current = new AudioCtx()
    const ctx = audioRef.current
    if (ctx.state === 'suspended') ctx.resume()
    return ctx
  }, [])

  const playTone = useCallback(
    (frequency, duration = 0.08) => {
      if (!soundOn) return
      const ctx = getAudioCtx()
      if (!ctx) return
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.frequency.value = frequency
      osc.type = 'triangle'
      gain.gain.value = 0.08
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start()
      osc.stop(ctx.currentTime + duration)
    },
    [soundOn, getAudioCtx]
  )

  const playSweep = useCallback(
    (start, end, duration = 0.45) => {
      if (!soundOn) return
      const ctx = getAudioCtx()
      if (!ctx) return
      const osc = ctx.createOscillator()
      const gain = ctx.createGain()
      osc.type = 'sawtooth'
      osc.frequency.setValueAtTime(start, ctx.currentTime)
      osc.frequency.exponentialRampToValueAtTime(end, ctx.currentTime + duration)
      gain.gain.setValueAtTime(0.06, ctx.currentTime)
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration)
      osc.connect(gain)
      gain.connect(ctx.destination)
      osc.start()
      osc.stop(ctx.currentTime + duration)
    },
    [soundOn, getAudioCtx]
  )

  const startAmbience = useCallback(() => {
    if (!soundOn) return
    if (ambientRef.current) return
    const ctx = getAudioCtx()
    if (!ctx) return
    const osc1 = ctx.createOscillator()
    const osc2 = ctx.createOscillator()
    const gain = ctx.createGain()
    const lowpass = ctx.createBiquadFilter()
    lowpass.type = 'lowpass'
    lowpass.frequency.value = 320
    osc1.type = 'sine'
    osc2.type = 'triangle'
    osc1.frequency.value = 55
    osc2.frequency.value = 110
    gain.gain.value = 0.035
    osc1.connect(lowpass)
    osc2.connect(lowpass)
    lowpass.connect(gain)
    gain.connect(ctx.destination)
    osc1.start()
    osc2.start()
    ambientRef.current = { osc1, osc2, gain, lowpass }
  }, [soundOn, getAudioCtx])

  const stopAmbience = useCallback(() => {
    const current = ambientRef.current
    if (!current) return
    current.osc1.stop()
    current.osc2.stop()
    ambientRef.current = null
  }, [])

  const pushLog = useCallback((message) => {
    setLogs((prev) => [message, ...prev].slice(0, 6))
  }, [])

  const addFloater = useCallback((text, color = 'var(--stone)') => {
    const id = `${Date.now()}-${Math.random()}`
    setFloaters((prev) => [...prev, { id, text, color }])
    setTimeout(() => {
      setFloaters((prev) => prev.filter((item) => item.id !== id))
    }, 900)
  }, [])

  const triggerShake = useCallback(() => {
    if (!shakeOn) return
    setShake(true)
    setTimeout(() => setShake(false), 180)
  }, [shakeOn])

  const spawnParticles = useCallback(() => {
    const created = Array.from({ length: 8 }, () => {
      const id = `${Date.now()}-${Math.random()}`
      return {
        id,
        x: 20 + Math.random() * 60,
        y: 40 + Math.random() * 25,
        size: 4 + Math.random() * 6,
      }
    })
    setParticles((prev) => [...prev, ...created].slice(-40))
    created.forEach((particle) => {
      setTimeout(() => {
        setParticles((prev) => prev.filter((item) => item.id !== particle.id))
      }, 700)
    })
  }, [])

  const triggerTransition = useCallback((nextDepth) => {
    setTransitionText(`깊이 ${nextDepth}...`)
    setTimeout(() => setTransitionText(''), 700)
  }, [])

  const maybeTriggerEvent = useCallback(() => {
    const chance = (depth >= 5 ? 0.1 : 0.06) + skillEventBoost
    if (Math.random() > chance) return
    const events = []
    events.push({
      name: '풍부한 광맥',
      action: () => {
        const bonus = 4 + Math.floor(depth / 2)
        setResources((prev) => ({
          ...prev,
          iron: prev.iron + bonus,
        }))
        setTotalMined((prev) => prev + bonus)
        pushLog(`이벤트: 풍부한 광맥! 철 +${bonus}`)
      },
    })
    if (depth >= 4) {
      events.push({
        name: '붕괴',
        action: () => {
          const loss = Math.max(2, Math.floor(depthGoal * 0.08))
          setDepthProgress((prev) => Math.max(0, prev - loss))
          pushLog(`이벤트: 붕괴... 진행도 -${loss}`)
        },
      })
    }
    if (depth >= 6) {
      events.push({
        name: '보석 주머니',
        action: () => {
          const bonus = 1 + Math.floor(depth / 4)
          setResources((prev) => ({
            ...prev,
            gem: prev.gem + bonus,
          }))
          setTotalMined((prev) => prev + bonus)
          setTotalGems((prev) => prev + bonus)
          pushLog(`이벤트: 보석 주머니! 보석 +${bonus}`)
        },
      })
    }
    const pick = events[randomInt(0, events.length - 1)]
    pick.action()
    setEventsFound((prev) => prev + 1)
  }, [depth, depthGoal, pushLog, skillEventBoost, playTone])

  const mine = useCallback(
    (isAuto = false) => {
      const oreKey = rollOre(depth, gemBoost)
      const ore = RESOURCE_DEFS[oreKey]
      const bonus = Math.floor(pickaxeLevel / 3)
      const skillYield = keenEdgeLevel
      const baseAmount =
        randomInt(ore.min, ore.max) + bonus + skillYield + extraManualYield
      const amount =
        baseAmount +
        milestoneYield +
        (oreKey === 'stone' ? relicStoneBonus : 0) +
        (oreKey === 'iron' ? relicIronBonus : 0) +
        (oreKey === 'gem' ? relicGemYield : 0)
      setResources((prev) => ({
        ...prev,
        [oreKey]: prev[oreKey] + amount,
      }))
      setDepthProgress(
        (prev) =>
          prev +
          1 +
          Math.floor(pickaxeLevel / 2) +
          relicProgressBonus +
          milestoneProgress
      )
      setTotalMined((prev) => prev + amount)
      if (!isAuto) setManualClicks((prev) => prev + 1)
      const tag = isAuto ? '자동' : '수동'
      const line = `${tag} 채굴: ${ore.label} +${amount}`
      setLastDrop(line)
      pushLog(line)
      triggerShake()
      spawnParticles()
      if (oreKey === 'gem') {
        pushLog('반짝이는 광맥을 발견했다. 희귀 보석 확보.')
        setTotalGems((prev) => prev + amount)
        addFloater(`보석 +${amount}`, 'var(--gem)')
      } else if (oreKey === 'iron') {
        if (ironFocusLevel > 0) {
          const extra = ironFocusLevel
          setResources((prev) => ({
            ...prev,
            iron: prev.iron + extra,
          }))
          setTotalMined((prev) => prev + extra)
          pushLog(`철 집중: 철 +${extra}`)
        }
        addFloater(`철 +${amount}`, 'var(--iron)')
      } else if (oreKey === 'gold') {
        addFloater(`금 +${amount}`, 'var(--gold)')
        pushLog(`황금 광맥 발견! 금 +${amount}`)
      } else if (oreKey === 'crystal') {
        addFloater(`결정 +${amount}`, 'var(--crystal)')
        pushLog(`결정 광맥 발견! 결정 +${amount}`)
      } else {
        addFloater(`돌 +${amount}`, 'var(--stone)')
      }
      maybeTriggerEvent()
    },
    [
      depth,
      pickaxeLevel,
      pushLog,
      maybeTriggerEvent,
      keenEdgeLevel,
      ironFocusLevel,
      relicStoneBonus,
      relicIronBonus,
      relicGemYield,
      milestoneYield,
      extraManualYield,
      gemBoost,
      addFloater,
      playTone,
      triggerShake,
      spawnParticles,
      relicProgressBonus,
      milestoneProgress,
    ]
  )

  const upgradePickaxe = () => {
    if (!canUpgrade) return
    const { resources: afterExchange, gemsUsed } = applyGemExchange(
      resources,
      upgradeCost
    )
    if (
      afterExchange.stone < upgradeCost.stone ||
      afterExchange.iron < upgradeCost.iron ||
      afterExchange.gem < upgradeCost.gem ||
      afterExchange.gold < upgradeCost.gold ||
      afterExchange.crystal < upgradeCost.crystal
    ) {
      pushLog('재료가 부족해 강화에 실패했다.')
      return
    }
    if (gemsUsed > 0) {
      pushLog(`보석 교환 상점 이용: 보석 -${gemsUsed}`)
    }
    setResources({
      stone: afterExchange.stone - upgradeCost.stone,
      iron: afterExchange.iron - upgradeCost.iron,
      gem: afterExchange.gem - upgradeCost.gem,
      gold: afterExchange.gold - upgradeCost.gold,
      crystal: afterExchange.crystal - upgradeCost.crystal,
    })
    setPickaxeLevel((prev) => prev + 1)
    pushLog(`곡괭이 강화: Lv.${pickaxeLevel + 1}`)
  }

  const canDescend = depthProgress >= depthGoal
  const descend = () => {
    if (!canDescend) return
    const nextDepth = depth + 1
    triggerTransition(nextDepth)
    setDepth((prev) => prev + 1)
    setDepthProgress(0)
    pushLog(`깊이 ${nextDepth}로 내려왔다. 공기가 더 차갑다.`)
    playSweep(220, 70, 0.5)
  }

  useEffect(() => {
    if (!canDescend) return
    descend()
  }, [canDescend])

  useEffect(() => {
    const interval = setInterval(() => {
      mine(true)
    }, autoInterval)
    return () => clearInterval(interval)
  }, [mine, autoInterval])

  useEffect(() => {
    stopAmbience()
    return () => stopAmbience()
  }, [stopAmbience])

  useEffect(() => {
    setUpgradePulse(true)
    const id = setTimeout(() => setUpgradePulse(false), 500)
    return () => clearTimeout(id)
  }, [pickaxeLevel])

  useEffect(() => {
    const tick = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(tick)
  }, [])

  useEffect(() => {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return
    try {
      const saved = JSON.parse(raw)
      if (!saved || saved.version !== 1) return
      const loadedSkills = saved.skills ?? {}
      const normalizedSkills = {}
      SKILL_DEFS.forEach((skill) => {
        const value = loadedSkills[skill.id]
        if (typeof value === 'number') {
          normalizedSkills[skill.id] = value
        } else if (value === true) {
          normalizedSkills[skill.id] = 1
        } else {
          normalizedSkills[skill.id] = 0
        }
      })
      setDepth(saved.depth ?? 1)
      setPickaxeLevel(saved.pickaxeLevel ?? 1)
      setResources({
        stone: 0,
        iron: 0,
        gem: 0,
        gold: 0,
        crystal: 0,
        ...(saved.resources ?? {}),
      })
      setDepthProgress(saved.depthProgress ?? 0)
      setLastDrop(saved.lastDrop ?? '동굴로 복귀했다.')
      setLogs(saved.logs ?? ['다시 채굴을 시작한다.'])
      setTotalMined(saved.totalMined ?? 0)
      setManualClicks(saved.manualClicks ?? 0)
      setEventsFound(saved.eventsFound ?? 0)
      setTotalGems(saved.totalGems ?? 0)
      setSkills(normalizedSkills)
      setRelics(saved.relics ?? {})
      setBoosts(saved.boosts ?? { auto: 0, gem: 0, manual: 0 })
      setUnlocked(saved.unlocked ?? [])
      setSoundOn(saved.soundOn ?? true)
      setShakeOn(saved.shakeOn ?? true)
      setAutoBoostBuyOn(saved.autoBoostBuyOn ?? false)
    } catch {
      // Ignore corrupt save data
    }
  }, [])

  useEffect(() => {
    const payload = {
      version: 1,
      depth,
      pickaxeLevel,
      resources,
      depthProgress,
      lastDrop,
      logs,
      totalMined,
      manualClicks,
      eventsFound,
      totalGems,
      skills,
      relics,
      boosts,
      unlocked,
      soundOn,
      shakeOn,
      autoBoostBuyOn,
    }
    const id = setTimeout(() => {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload))
    }, 250)
    return () => clearTimeout(id)
  }, [
    depth,
    pickaxeLevel,
    resources,
    depthProgress,
    lastDrop,
    logs,
    totalMined,
    manualClicks,
    eventsFound,
    totalGems,
    skills,
    relics,
    boosts,
    unlocked,
    soundOn,
    shakeOn,
    autoBoostBuyOn,
  ])

  const resetRun = () => {
    if (!window.confirm('진행을 초기화할까요? 되돌릴 수 없습니다.')) return
    setDepth(1)
    setPickaxeLevel(1)
    setResources({ stone: 0, iron: 0, gem: 0, gold: 0, crystal: 0 })
    setDepthProgress(0)
    setLastDrop('새 출발. 동굴이 기다린다.')
    setLogs(['새로운 러닝을 시작했다.'])
    setTotalMined(0)
    setManualClicks(0)
    setEventsFound(0)
    setTotalGems(0)
    setSkills({})
    setRelics({})
    setBoosts({ auto: 0, gem: 0, manual: 0 })
    setUnlocked([])
    setShakeOn(true)
    setAutoBoostBuyOn(false)
    localStorage.removeItem(STORAGE_KEY)
  }

  const getSkillCost = useCallback((skill, nextLevel) => {
    const scale = 1 + (nextLevel - 1) * 0.6
    return {
      stone: Math.ceil(skill.baseCost.stone * scale),
      iron: Math.ceil(skill.baseCost.iron * scale),
      gem: Math.ceil((skill.baseCost.gem || 0) * Math.max(0, nextLevel - 1)),
    }
  }, [])

  const buySkill = (skill) => {
    const currentLevel = getSkillLevel(skill.id)
    if (currentLevel >= skill.maxLevel) return
    const nextLevel = currentLevel + 1
    const cost = getSkillCost(skill, nextLevel)
    if (
      resources.stone < cost.stone ||
      resources.iron < cost.iron ||
      resources.gem < cost.gem
    )
      return
    setResources((prev) => ({
      stone: prev.stone - cost.stone,
      iron: prev.iron - cost.iron,
      gem: prev.gem - cost.gem,
    }))
    setSkills((prev) => ({ ...prev, [skill.id]: nextLevel }))
    pushLog(`스킬 강화: ${skill.name} Lv.${nextLevel}`)
  }

  const getItemEffect = useCallback(
    (item) => {
      const scale = 1 + Math.min(1, pickaxeLevel * 0.01)
      if (item.effect === 'progress') {
        const percent = item.id === 'bomb' ? 0.2 : item.id === 'abyssBomb' ? 0.35 : 0.25
        return { value: Math.ceil(depthGoal * percent) }
      }
      if (item.effect === 'auto' || item.effect === 'gem' || item.effect === 'manual') {
        return { duration: Math.ceil(item.duration * scale) }
      }
      return {}
    },
    [pickaxeLevel, depthGoal]
  )

  const getItemPreview = useCallback(
    (item) => {
      const effect = getItemEffect(item)
      if (item.effect === 'progress') {
        const value = effect.value ?? item.value
        const percent = Math.round((value / depthGoal) * 100)
        return `효과: 진행도 +${value}칸 (약 ${percent}%)`
      }
      if (
        item.effect === 'auto' ||
        item.effect === 'gem' ||
        item.effect === 'manual'
      ) {
        const seconds = Math.ceil(effect.duration / 1000)
        return `효과: ${seconds}초`
      }
      return ''
    },
    [getItemEffect, depthGoal]
  )

  const buyItem = (item) => {
    const effect = getItemEffect(item)
    if (
      resources.stone < item.cost.stone ||
      resources.iron < item.cost.iron ||
      resources.gem < item.cost.gem ||
      (item.cost.gold ? resources.gold < item.cost.gold : false) ||
      (item.cost.crystal ? resources.crystal < item.cost.crystal : false)
    )
      return
    setResources((prev) => ({
      stone: prev.stone - item.cost.stone,
      iron: prev.iron - item.cost.iron,
      gem: prev.gem - item.cost.gem,
      gold: prev.gold - (item.cost.gold || 0),
      crystal: prev.crystal - (item.cost.crystal || 0),
    }))
    if (item.effect === 'progress') {
      const value = effect.value ?? item.value
      setDepthProgress((prev) => prev + value)
      pushLog(`${item.name} 사용. 진행도 +${value}`)
      addFloater(`진행도 +${value}`, 'var(--iron)')
    } else if (item.effect === 'bundle') {
      setResources((prev) => ({
        ...prev,
        stone: prev.stone + item.value.stone,
        iron: prev.iron + item.value.iron,
        gem: prev.gem + (item.value.gem || 0),
        gold: prev.gold + (item.value.gold || 0),
        crystal: prev.crystal + (item.value.crystal || 0),
      }))
      if (item.value.gem) {
        setTotalGems((prev) => prev + item.value.gem)
      }
      setTotalMined(
        (prev) =>
          prev +
          item.value.stone +
          item.value.iron +
          (item.value.gem || 0) +
          (item.value.gold || 0) +
          (item.value.crystal || 0)
      )
      pushLog(
        `${item.name} 사용. 돌 +${item.value.stone}, 철 +${item.value.iron}${
          item.value.gem ? `, 보석 +${item.value.gem}` : ''
        }${item.value.gold ? `, 금 +${item.value.gold}` : ''}${
          item.value.crystal ? `, 결정 +${item.value.crystal}` : ''
        }`
      )
      addFloater(`돌 +${item.value.stone}`, 'var(--stone)')
      addFloater(`철 +${item.value.iron}`, 'var(--iron)')
      if (item.value.gem) addFloater(`보석 +${item.value.gem}`, 'var(--gem)')
      if (item.value.gold) addFloater(`금 +${item.value.gold}`, 'var(--gold)')
      if (item.value.crystal)
        addFloater(`결정 +${item.value.crystal}`, 'var(--crystal)')
    } else {
      setBoosts((prev) => ({
        ...prev,
        [item.effect]: Date.now() + (effect.duration ?? item.duration),
      }))
      pushLog(`${item.name} 활성화.`)
    }
    playTone(520, 0.1)
  }

  const buyItemAuto = (item) => {
    const effect = getItemEffect(item)
    const { resources: afterExchange, gemsUsed } = applyGemExchange(
      resources,
      item.cost
    )
    if (
      afterExchange.stone < item.cost.stone ||
      afterExchange.iron < item.cost.iron ||
      afterExchange.gem < item.cost.gem ||
      (item.cost.gold ? afterExchange.gold < item.cost.gold : false) ||
      (item.cost.crystal ? afterExchange.crystal < item.cost.crystal : false)
    )
      return false

    if (gemsUsed > 0) {
      pushLog(`자동 구매: 보석 -${gemsUsed}`)
    }

    setResources({
      stone: afterExchange.stone - item.cost.stone,
      iron: afterExchange.iron - item.cost.iron,
      gem: afterExchange.gem - item.cost.gem,
      gold: afterExchange.gold - (item.cost.gold || 0),
      crystal: afterExchange.crystal - (item.cost.crystal || 0),
    })

    if (item.effect === 'progress') {
      const value = effect.value ?? item.value
      setDepthProgress((prev) => prev + value)
      pushLog(`${item.name} 사용. 진행도 +${value}`)
      addFloater(`진행도 +${value}`, 'var(--iron)')
    } else if (item.effect === 'bundle') {
      setResources((prev) => ({
        ...prev,
        stone: prev.stone + item.value.stone,
        iron: prev.iron + item.value.iron,
        gem: prev.gem + (item.value.gem || 0),
        gold: prev.gold + (item.value.gold || 0),
        crystal: prev.crystal + (item.value.crystal || 0),
      }))
      if (item.value.gem) {
        setTotalGems((prev) => prev + item.value.gem)
      }
      setTotalMined(
        (prev) =>
          prev +
          item.value.stone +
          item.value.iron +
          (item.value.gem || 0) +
          (item.value.gold || 0) +
          (item.value.crystal || 0)
      )
      pushLog(
        `${item.name} 사용. 돌 +${item.value.stone}, 철 +${item.value.iron}${
          item.value.gem ? `, 보석 +${item.value.gem}` : ''
        }${item.value.gold ? `, 금 +${item.value.gold}` : ''}${
          item.value.crystal ? `, 결정 +${item.value.crystal}` : ''
        }`
      )
      addFloater(`돌 +${item.value.stone}`, 'var(--stone)')
      addFloater(`철 +${item.value.iron}`, 'var(--iron)')
      if (item.value.gem) addFloater(`보석 +${item.value.gem}`, 'var(--gem)')
      if (item.value.gold) addFloater(`금 +${item.value.gold}`, 'var(--gold)')
      if (item.value.crystal)
        addFloater(`결정 +${item.value.crystal}`, 'var(--crystal)')
    } else {
      setBoosts((prev) => ({
        ...prev,
        [item.effect]: Date.now() + (effect.duration ?? item.duration),
      }))
      pushLog(`${item.name} 활성화.`)
    }
    playTone(520, 0.1)
    return true
  }

  useEffect(() => {
    if (!autoBoostBuyOn) return
    ;(['auto', 'gem', 'manual']).forEach((key) => {
      const item = boostItems[key]
      if (!item) return
      if (boosts[key] > now) return
      buyItemAuto(item)
    })
  }, [autoBoostBuyOn, boosts, buyItemAuto, boostItems, now])

  const buyRelic = (relic) => {
    if (relics[relic.id]) return
    if (
      resources.stone < relic.cost.stone ||
      resources.iron < relic.cost.iron ||
      resources.gem < relic.cost.gem ||
      resources.gold < relic.cost.gold ||
      resources.crystal < relic.cost.crystal
    )
      return
    setResources((prev) => ({
      stone: prev.stone - relic.cost.stone,
      iron: prev.iron - relic.cost.iron,
      gem: prev.gem - relic.cost.gem,
      gold: prev.gold - relic.cost.gold,
      crystal: prev.crystal - relic.cost.crystal,
    }))
    setRelics((prev) => ({ ...prev, [relic.id]: true }))
    pushLog(`유물 획득: ${relic.name}`)
  }

  useEffect(() => {
    const newlyUnlocked = []
    const has = (id) => unlocked.includes(id)
    if (!has('firstClick') && manualClicks >= 1) newlyUnlocked.push('firstClick')
    if (!has('stoneHoarder') && resources.stone >= 100)
      newlyUnlocked.push('stoneHoarder')
    if (!has('ironResolve') && resources.iron >= 50)
      newlyUnlocked.push('ironResolve')
    if (!has('gemHunter') && totalGems >= 10) newlyUnlocked.push('gemHunter')
    if (!has('depth5') && depth >= 5) newlyUnlocked.push('depth5')
    if (!has('depth10') && depth >= 10) newlyUnlocked.push('depth10')
    if (!has('veteran') && totalMined >= 1000) newlyUnlocked.push('veteran')
    if (!has('eventful') && eventsFound >= 5) newlyUnlocked.push('eventful')
    if (newlyUnlocked.length === 0) return
    setUnlocked((prev) => [...prev, ...newlyUnlocked])
    newlyUnlocked.forEach((id) => {
      const achievement = ACHIEVEMENTS.find((a) => a.id === id)
      if (achievement) pushLog(`업적 달성: ${achievement.name}`)
    })
    playTone(720, 0.14)
  }, [
    manualClicks,
    resources,
    depth,
    totalMined,
    eventsFound,
    totalGems,
    unlocked,
    pushLog,
    playTone,
  ])

  return (
    <div className="app">
      <TransitionOverlay text={transitionText} />
      <TopBar
        depth={depth}
        pickaxeLevel={pickaxeLevel}
        soundOn={soundOn}
        shakeOn={shakeOn}
        autoBoostBuyOn={autoBoostBuyOn}
        onToggleSound={() => setSoundOn((prev) => !prev)}
        onToggleShake={() => setShakeOn((prev) => !prev)}
        onToggleAutoBoost={() => setAutoBoostBuyOn((prev) => !prev)}
      />

      <main className="layout">
        <MinePanel
          shake={shake}
          lastDrop={lastDrop}
          pickaxeTier={pickaxeTier}
          upgradePulse={upgradePulse}
          pickaxeLabel={pickaxeLabel}
          pickaxeLevel={pickaxeLevel}
          floaters={floaters}
          particles={particles}
          onMine={() => mine(false)}
          progressPct={progressPct}
          depthProgress={depthProgress}
          depthGoal={depthGoal}
          canDescend={canDescend}
          onDescend={descend}
          canUpgrade={canUpgrade}
          onUpgrade={upgradePickaxe}
          upgradeCost={upgradeCost}
        />

        <InventoryPanel
          resourceDefs={RESOURCE_DEFS}
          resources={resources}
          autoBoostActive={autoBoostActive}
          gemBoostActive={gemBoostActive}
          manualBoostActive={manualBoostActive}
          fmt={fmt}
          oreChances={oreChances}
        />

        <StatsPanel
          autoInterval={autoInterval}
          pickaxeLevel={pickaxeLevel}
          skillBonusYield={skillBonusYield}
          depthGoal={depthGoal}
          totalMined={totalMined}
          manualClicks={manualClicks}
          eventsFound={eventsFound}
          autoDepthPerSecond={autoDepthPerSecond}
          progressPerMine={progressPerMine}
          pickaxeTier={pickaxeTier}
          pickaxeTierInfo={pickaxeTierInfo}
          milestoneTier={milestoneTier}
          milestoneYield={milestoneYield}
          milestoneProgress={milestoneProgress}
          milestoneGemBoost={milestoneGemBoost}
          fmt={fmt}
        />

        <ShopPanel
          items={ITEM_DEFS}
          resources={resources}
          onBuyItem={buyItem}
          getItemPreview={getItemPreview}
        />

        <SkillsPanel
          skills={SKILL_DEFS}
          resources={resources}
          getSkillLevel={getSkillLevel}
          getSkillCost={getSkillCost}
          onBuySkill={buySkill}
        />

        <RelicsPanel
          relics={relics}
          resources={resources}
          relicDefs={RELIC_DEFS}
          onBuyRelic={buyRelic}
        />

        <AchievementsPanel achievements={ACHIEVEMENTS} unlocked={unlocked} />

        <LogPanel logs={logs} onReset={resetRun} />
      </main>
    </div>
  )
}

export default App
