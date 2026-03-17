export const RESOURCE_DEFS = {
  stone: {
    label: '돌',
    color: 'var(--stone)',
    min: 1,
    max: 3,
  },
  iron: {
    label: '철',
    color: 'var(--iron)',
    min: 1,
    max: 2,
  },
  gem: {
    label: '보석',
    color: 'var(--gem)',
    min: 1,
    max: 1,
  },
  gold: {
    label: '금',
    color: 'var(--gold)',
    min: 1,
    max: 1,
  },
  crystal: {
    label: '결정',
    color: 'var(--crystal)',
    min: 1,
    max: 1,
  },
}

export const GEM_EXCHANGE = {
  pack: { cost: 1, stone: 70, iron: 22 },
  gold: { cost: 2, gold: 1 },
  crystal: { cost: 3, crystal: 1 },
}

export const SKILL_DEFS = [
  {
    id: 'keenEdge',
    name: '날카로운 곡괭이',
    desc: '채굴당 수익 증가.',
    maxLevel: 3,
    baseCost: { stone: 50, iron: 18, gem: 0 },
  },
  {
    id: 'turboRig',
    name: '터보 리그',
    desc: '자동 채굴 속도 증가.',
    maxLevel: 3,
    baseCost: { stone: 45, iron: 26, gem: 0 },
  },
  {
    id: 'deepScanner',
    name: '심층 스캐너',
    desc: '보석 발견 확률 증가.',
    maxLevel: 3,
    baseCost: { stone: 35, iron: 20, gem: 1 },
  },
  {
    id: 'ironFocus',
    name: '철 집중',
    desc: '철 광맥 추가 수익.',
    maxLevel: 3,
    baseCost: { stone: 30, iron: 24, gem: 0 },
  },
  {
    id: 'eventSense',
    name: '이벤트 감지',
    desc: '랜덤 이벤트 확률 증가.',
    maxLevel: 3,
    baseCost: { stone: 60, iron: 22, gem: 1 },
  },
]

export const ITEM_DEFS = [
  {
    id: 'bomb',
    name: '화약 폭탄',
    desc: '즉시 깊이 진행 +30.',
    cost: { stone: 45, iron: 20, gem: 0 },
    effect: 'progress',
    value: 30,
  },
  {
    id: 'drillOil',
    name: '드릴 오일',
    desc: '35초 동안 자동 채굴 속도 증가.',
    cost: { stone: 18, iron: 28, gem: 0 },
    effect: 'auto',
    duration: 35000,
  },
  {
    id: 'luckyCharm',
    name: '행운의 부적',
    desc: '55초 동안 보석 확률 증가.',
    cost: { stone: 16, iron: 18, gem: 1 },
    effect: 'gem',
    duration: 55000,
  },
  {
    id: 'focusBrew',
    name: '집중 포션',
    desc: '30초 동안 수동 채굴 수익 +2.',
    cost: { stone: 22, iron: 14, gem: 0 },
    effect: 'manual',
    duration: 30000,
  },
  {
    id: 'relicCore',
    name: '유물 코어',
    desc: '즉시 돌 +80, 철 +20.',
    cost: { stone: 0, iron: 22, gem: 2 },
    effect: 'bundle',
    value: { stone: 80, iron: 20 },
  },
  {
    id: 'abyssBomb',
    name: '심연 폭탄',
    desc: '즉시 깊이 진행 +60.',
    cost: { stone: 20, iron: 20, gem: 1, gold: 1, crystal: 1 },
    effect: 'progress',
    value: 60,
  },
  {
    id: 'alchemistSeal',
    name: '연금 봉인',
    desc: '금/결정으로 보석을 연성.',
    cost: { stone: 0, iron: 8, gem: 0, gold: 1, crystal: 1 },
    effect: 'bundle',
    value: { gem: 4, stone: 0, iron: 0 },
  },
  {
    id: 'goldForge',
    name: '황금 제련',
    desc: '금 1개를 돌/철로 제련.',
    cost: { stone: 0, iron: 0, gem: 0, gold: 1 },
    effect: 'bundle',
    value: { stone: 70, iron: 25 },
  },
  {
    id: 'crystalCatalyst',
    name: '결정 촉매',
    desc: '결정 1개로 보석 획득.',
    cost: { stone: 0, iron: 10, gem: 0, crystal: 1 },
    effect: 'bundle',
    value: { gem: 2, stone: 20, iron: 10 },
  },
]

export const ACHIEVEMENTS = [
  { id: 'firstClick', name: '첫 삽질', desc: '수동 채굴 1회.' },
  { id: 'stoneHoarder', name: '돌 수집가', desc: '돌 100개 보유.' },
  { id: 'ironResolve', name: '철 의지', desc: '철 50개 보유.' },
  { id: 'gemHunter', name: '보석 사냥꾼', desc: '보석 총 10개 획득.' },
  { id: 'depth5', name: '어둠으로', desc: '깊이 5 도달.' },
  { id: 'depth10', name: '심연의 걸음', desc: '깊이 10 도달.' },
  { id: 'veteran', name: '베테랑 광부', desc: '총 1,000개 채굴.' },
  { id: 'eventful', name: '파란만장', desc: '이벤트 5회 발생.' },
]

export const RELIC_DEFS = [
  {
    id: 'forgeHeart',
    name: '대장간의 심장',
    desc: '돌/철 채굴 수익 +1.',
    cost: { stone: 120, iron: 60, gem: 2, gold: 3, crystal: 0 },
  },
  {
    id: 'abyssPrism',
    name: '심연 프리즘',
    desc: '보석 확률 상승, 보석 수익 +1.',
    cost: { stone: 60, iron: 30, gem: 5, gold: 2, crystal: 3 },
  },
  {
    id: 'subterraneanEngine',
    name: '지하 엔진',
    desc: '자동 채굴 속도 상승, 진행도 +1.',
    cost: { stone: 90, iron: 50, gem: 2, gold: 4, crystal: 2 },
  },
]
