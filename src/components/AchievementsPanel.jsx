function AchievementsPanel({ achievements, unlocked }) {
  return (
    <section className="panel achievements">
      <div className="panel-header">
        <h2>업적</h2>
        <p>깊이에서의 이정표.</p>
      </div>
      <ul className="achievement-list">
        {achievements.map((achievement) => (
          <li
            key={achievement.id}
            className={
              unlocked.includes(achievement.id)
                ? 'achievement unlocked'
                : 'achievement'
            }
          >
            <div>
              <p className="value">{achievement.name}</p>
              <p className="muted">{achievement.desc}</p>
            </div>
            <span>{unlocked.includes(achievement.id) ? '달성' : '잠김'}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default AchievementsPanel
