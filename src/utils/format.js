export const fmt = (value) => {
  const safe = Number.isFinite(value) ? value : 0
  return safe.toLocaleString('ko-KR')
}
