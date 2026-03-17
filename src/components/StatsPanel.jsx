function StatsPanel({
  autoInterval,
  pickaxeLevel,
  skillBonusYield,
  depthGoal,
  totalMined,
  manualClicks,
  eventsFound,
  autoDepthPerSecond,
  progressPerMine,
  pickaxeTier,
  pickaxeTierInfo,
  milestoneTier,
  milestoneYield,
  milestoneProgress,
  milestoneGemBoost,
  fmt,
}) {
  return (
    <section className="panel stats">
      <div className="panel-header">
        <h2>스탯</h2>
        <p>효율과 페이스.</p>
      </div>
      <div className="stat-grid">
        <div>
          <p className="label">자동 속도</p>
          <p className="value">{(autoInterval / 1000).toFixed(2)}초</p>
        </div>
        <div>
          <p className="label">보너스 수익</p>
          <p className="value">
            +{Math.floor(pickaxeLevel / 3) + skillBonusYield}
          </p>
        </div>
        <div>
          <p className="label">깊이 목표</p>
          <p className="value">{depthGoal}</p>
        </div>
        <div>
          <p className="label">총 채굴량</p>
          <p className="value">{fmt(totalMined)}</p>
        </div>
        <div>
          <p className="label">수동 클릭</p>
          <p className="value">{fmt(manualClicks)}</p>
        </div>
        <div>
          <p className="label">이벤트 횟수</p>
          <p className="value">{fmt(eventsFound)}</p>
        </div>
        <div>
          <p className="label">자동 채굴/초</p>
          <p className="value">{autoDepthPerSecond.toFixed(2)} 깊이</p>
        </div>
        <div>
          <p className="label">수동 클릭/회</p>
          <p className="value">{progressPerMine} 깊이</p>
        </div>
      </div>
      <div className="pickaxe-info">
        <div className="panel-header">
          <h2>곡괭이 등급</h2>
          <p>레벨별 생김새와 효과 안내.</p>
        </div>
        <div className="tier-grid">
          {pickaxeTierInfo.map((tier) => (
            <div
              key={tier.tier}
              className={
                pickaxeTier === tier.tier ? 'tier-card active' : 'tier-card'
              }
            >
              <p className="value">{tier.name}</p>
              <p className="muted">{tier.range}</p>
              <p className="muted">{tier.desc}</p>
            </div>
          ))}
        </div>
        <div className="tier-formula">
          현재 효과: 채굴 보너스 +{Math.floor(pickaxeLevel / 3)} · 진행도 +
          {1 + Math.floor(pickaxeLevel / 2)} / 채굴
          {milestoneTier > 0
            ? ` · 100레벨 보너스 +${milestoneYield} 수익, +${milestoneProgress} 진행, 희귀 +${Math.round(
                milestoneGemBoost * 100
              )}%`
            : ''}
        </div>
      </div>
    </section>
  )
}

export default StatsPanel
