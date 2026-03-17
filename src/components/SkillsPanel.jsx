function SkillsPanel({
  skills,
  resources,
  getSkillLevel,
  getSkillCost,
  onBuySkill,
}) {
  return (
    <section className="panel skills">
      <div className="panel-header">
        <h2>스킬 트리</h2>
        <p>영구 업그레이드를 해금합니다.</p>
      </div>
      <div className="skill-grid">
        {skills.map((skill) => {
          const level = getSkillLevel(skill.id)
          const nextLevel = Math.min(skill.maxLevel, level + 1)
          const cost = getSkillCost(skill, nextLevel)
          const maxed = level >= skill.maxLevel
          const canBuy =
            !maxed &&
            resources.stone >= cost.stone &&
            resources.iron >= cost.iron &&
            resources.gem >= cost.gem
          const effectText = (() => {
            if (skill.id === 'keenEdge')
              return `현재 수익 +${level} → 다음 +${nextLevel}`
            if (skill.id === 'turboRig')
              return `현재 속도 -${(level * 0.12).toFixed(2)}초 → 다음 -${(
                nextLevel * 0.12
              ).toFixed(2)}초`
            if (skill.id === 'deepScanner')
              return `현재 보석 +${level * 8}% → 다음 +${nextLevel * 8}%`
            if (skill.id === 'ironFocus')
              return `현재 철 +${level} → 다음 +${nextLevel}`
            if (skill.id === 'eventSense')
              return `현재 이벤트 +${level * 3}% → 다음 +${nextLevel * 3}%`
            return ''
          })()
          return (
            <button
              key={skill.id}
              className={
                maxed
                  ? 'skill-card owned'
                  : canBuy
                  ? 'skill-card'
                  : 'skill-card locked'
              }
              onClick={() => onBuySkill(skill)}
              disabled={!canBuy}
            >
              <div>
                <p className="value">{skill.name}</p>
                <p className="muted">{skill.desc}</p>
                <p className="muted">
                  Lv.{level} / {skill.maxLevel} · {effectText}
                </p>
              </div>
              <div className="cost-line">
                {maxed
                  ? '최대'
                  : `${cost.stone} 돌 · ${cost.iron} 철${
                      cost.gem > 0 ? ` · ${cost.gem} 보석` : ''
                    }`}
              </div>
            </button>
          )
        })}
      </div>
    </section>
  )
}

export default SkillsPanel
