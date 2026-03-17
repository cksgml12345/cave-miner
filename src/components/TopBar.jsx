function TopBar({
  depth,
  pickaxeLevel,
  soundOn,
  shakeOn,
  autoBoostBuyOn,
  onToggleSound,
  onToggleShake,
  onToggleAutoBoost,
}) {
  return (
    <header className="topbar">
      <div>
        <p className="eyebrow">방치형 어드벤처</p>
        <h1>동굴 채굴꾼</h1>
      </div>
      <div className="status">
        <button className="ghost toggle" onClick={onToggleSound}>
          {soundOn ? '사운드 켜짐' : '사운드 꺼짐'}
        </button>
        <button className="ghost toggle" onClick={onToggleShake}>
          {shakeOn ? '화면 흔들림 켜짐' : '화면 흔들림 꺼짐'}
        </button>
        <button className="ghost toggle" onClick={onToggleAutoBoost}>
          {autoBoostBuyOn ? '부스트 자동구매 켜짐' : '부스트 자동구매 꺼짐'}
        </button>
        <div>
          <p className="label">깊이</p>
          <p className="value">{depth}</p>
        </div>
        <div>
          <p className="label">곡괭이</p>
          <p className="value">Lv.{pickaxeLevel}</p>
        </div>
      </div>
    </header>
  )
}

export default TopBar
