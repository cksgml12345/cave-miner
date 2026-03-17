function InventoryPanel({
  resourceDefs,
  resources,
  autoBoostActive,
  gemBoostActive,
  manualBoostActive,
  fmt,
  oreChances,
}) {
  return (
    <section className="panel inventory">
      <div className="panel-header">
        <h2>인벤토리</h2>
        <p>바위에서 캔 모든 것.</p>
      </div>
      <div className="resource-grid">
        {Object.entries(resourceDefs).map(([key, ore]) => (
          <div className="resource-card" key={key}>
            <div className="resource-icon" style={{ background: ore.color }} />
            <div>
              <p className="label">{ore.label}</p>
              <p className="value">{fmt(resources[key])}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="boosts">
        <p className="label">활성 부스트</p>
        <div className="boost-grid">
          <div className={autoBoostActive ? 'boost active' : 'boost'}>
            자동 속도 {autoBoostActive ? '켜짐' : '꺼짐'}
          </div>
          <div className={gemBoostActive ? 'boost active' : 'boost'}>
            보석 행운 {gemBoostActive ? '켜짐' : '꺼짐'}
          </div>
          <div className={manualBoostActive ? 'boost active' : 'boost'}>
            수동 부스트 {manualBoostActive ? '켜짐' : '꺼짐'}
          </div>
        </div>
      </div>
      <div className="ore-chances">
        <p className="label">현재 광물 확률</p>
        <div className="ore-grid">
          {oreChances.map((item) => (
            <div key={item.key} className="ore-chip">
              {resourceDefs[item.key]?.label ?? item.key} {item.pct}%
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default InventoryPanel
