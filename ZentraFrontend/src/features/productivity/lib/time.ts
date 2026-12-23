export const formatMinutes = (m: number) => `${Math.floor(m / 60)}h ${String(m % 60).padStart(2, '0')}`
export const formatHours = (m: number) => (m % 60 === 0 ? `${m / 60}h` : formatMinutes(m))
/** Mock v2.2 label: "4h 10m", "3h", "45m". */
export const formatDuration = (m: number) => {
  const h = Math.floor(m / 60), r = m % 60
  return h === 0 ? `${r}m` : r === 0 ? `${h}h` : `${h}h ${r}m`
}
