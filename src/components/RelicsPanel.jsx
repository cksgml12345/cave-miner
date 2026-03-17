function RelicsPanel({ relics, resources, relicDefs, onBuyRelic }) {
  return (
    <section className="panel relics">
      <div className="panel-header">
        <h2>유물 제단</h2>
        <p>희귀 광물을 소모해 영구 효과를 얻습니다.</p>
      </div>
      <div className="relic-grid">
        {relicDefs.map((relic) => {
          const owned = !!relics[relic.id]
          const canBuy =
            !owned &&
            resources.stone >= relic.cost.stone &&
            resources.iron >= relic.cost.iron &&
            resources.gem >= relic.cost.gem &&
            resources.gold >= relic.cost.gold &&
            resources.crystal >= relic.cost.crystal
          return (
            <button
              key={relic.id}
              className={
                owned
                  ? 'relic-card owned'
                  : canBuy
                  ? 'relic-card'
                  : 'relic-card locked'
              }
              onClick={() => onBuyRelic(relic)}
              disabled={!canBuy}
            >
              <div>
                <p className="value">{relic.name}</p>
                <p className="muted">{relic.desc}</p>
              </div>
              <div className="cost-line">
                {owned
                  ? '보유'
                  : `${relic.cost.stone} 돌 · ${relic.cost.iron} 철${
                      relic.cost.gem ? ` · ${relic.cost.gem} 보석` : ''
                    }${relic.cost.gold ? ` · ${relic.cost.gold} 금` : ''}${
                      relic.cost.crystal ? ` · ${relic.cost.crystal} 결정` : ''
                    }`}
              </div>
            </button>
          )
        })}
      </div>
    </section>
  )
}

export default RelicsPanel
