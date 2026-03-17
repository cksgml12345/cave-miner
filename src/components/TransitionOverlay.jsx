function TransitionOverlay({ text }) {
  return (
    <div className={`transition ${text ? 'show' : ''}`}>
      <div>{text}</div>
    </div>
  )
}

export default TransitionOverlay
