function LogPanel({ logs, onReset }) {
  return (
    <section className="panel log">
      <div className="panel-header">
        <h2>탐험 일지</h2>
        <p>최근 발견 기록.</p>
      </div>
      <ul className="log-list">
        {logs.map((line, idx) => (
          <li key={`${line}-${idx}`}>{line}</li>
        ))}
      </ul>
      <div className="reset-row">
        <button className="ghost" onClick={onReset}>
          진행 초기화
        </button>
        <span className="muted">모든 행동은 자동 저장됩니다.</span>
      </div>
    </section>
  )
}

export default LogPanel
