function MinePanel({
  shake,
  lastDrop,
  pickaxeTier,
  upgradePulse,
  pickaxeLabel,
  pickaxeLevel,
  floaters,
  particles,
  onMine,
  progressPct,
  depthProgress,
  depthGoal,
  canDescend,
  onDescend,
  canUpgrade,
  onUpgrade,
  upgradeCost,
}) {
  return (
    <section className="panel mine-panel">
      <div className={`cave ${shake ? 'shake' : ''}`}>
        <div className="cave-gradient" />
        <div className="cave-info">
          <p className="label">채굴 피드</p>
          <p className="value">{lastDrop}</p>
        </div>
        <div className="cave-art">
          <div className="miner idle">
            <div className="helmet" />
            <div className="body" />
          </div>
          <div
            className={`pickaxe tier-${pickaxeTier} ${
              upgradePulse ? 'pulse' : ''
            } swing`}
          >
            <div className="pickaxe-handle" />
            <div className="pickaxe-head" />
            <span className="pickaxe-label">{pickaxeLabel}</span>
            <span className="pickaxe-level">Lv.{pickaxeLevel}</span>
          </div>
        </div>
        <div className="floaters">
          {floaters.map((item) => (
            <span
              key={item.id}
              className="floater"
              style={{ background: item.color }}
            >
              {item.text}
            </span>
          ))}
          {particles.map((item) => (
            <span
              key={item.id}
              className="particle"
              style={{
                left: `${item.x}%`,
                top: `${item.y}%`,
                width: item.size,
                height: item.size,
              }}
            />
          ))}
        </div>
        <button className="mine-button" onClick={onMine}>
          채굴
        </button>
      </div>
      <div className="progress">
        <div className="progress-bar" style={{ width: `${progressPct}%` }} />
      </div>
      <div className="progress-meta">
        다음 깊이: {depthProgress}/{depthGoal} ({progressPct}%)
      </div>
      <div className="actions">
        <button className="ghost" onClick={onDescend} disabled={!canDescend}>
          내려가기
        </button>
        <button className="primary" onClick={onUpgrade} disabled={!canUpgrade}>
          곡괭이 강화
        </button>
      </div>
      <div className="costs">
        <span>비용</span>
        <span>
          {upgradeCost.stone} 돌 · {upgradeCost.iron} 철
          {upgradeCost.gem > 0 ? ` · ${upgradeCost.gem} 보석` : ''}
          {upgradeCost.gold > 0 ? ` · ${upgradeCost.gold} 금` : ''}
          {upgradeCost.crystal > 0 ? ` · ${upgradeCost.crystal} 결정` : ''}
        </span>
      </div>
    </section>
  )
}

export default MinePanel
